// ============================================
// routes/complaints.js — Complaint & FIR Routes
// ============================================
// Handles all CRUD operations for complaints/FIRs:
// POST   /api/complaints              — Create a new complaint (with image upload)
// GET    /api/complaints              — Get all complaints (with optional filters)
// GET    /api/complaints/stats        — Get summary stats for the dashboard
// GET    /api/complaints/track/:id    — Look up a case by its tracking ID
// GET    /api/complaints/:id          — Get a single complaint by MongoDB ID
// PUT    /api/complaints/:id          — Update status or officer notes
// ============================================

import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Complaint from '../models/Complaint.js';

// --- Create a new router ---
const router = express.Router();

// --- Fix for __dirname (doesn't exist in ES modules) ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================
// MULTER SETUP — Handles image file uploads
// ============================================

// Tell multer WHERE to save files and WHAT to name them
const storage = multer.diskStorage({
  // Save files in the "uploads" folder (one level up from routes/)
  destination(req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },

  // Give each file a unique name like "evidence-1672531200000-123456789.jpg"
  filename(req, file, cb) {
    const uniquePart = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    cb(null, 'evidence-' + uniquePart + extension);
  },
});

// Only allow image files (reject PDFs, videos, etc.)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);  // Accept the file
  } else {
    cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed.'), false);
  }
};

// Create the multer upload handler with our settings
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB per file
});

// ============================================
// ROUTES
// ============================================

// -----------------------------------------------
// POST / — Create a new complaint or FIR
// Accepts up to 5 evidence images
// -----------------------------------------------
router.post('/', upload.array('evidenceImages', 5), async (req, res) => {
  try {
    // Copy all the text fields from the request body
    const data = { ...req.body };

    // If images were uploaded, save their paths so the frontend can display them
    if (req.files && req.files.length > 0) {
      data.evidenceImages = req.files.map(file => '/uploads/' + file.filename);
    }

    // Create and save the complaint
    const complaint = new Complaint(data);
    await complaint.save();

    // Send back the saved complaint (includes the auto-generated tracking ID)
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// -----------------------------------------------
// GET / — Get all complaints
// Optional query params: userId, type, status
// -----------------------------------------------
router.get('/', async (req, res) => {
  try {
    // Build a filter object from query parameters
    const filter = {};
    if (req.query.userId) filter.userId = req.query.userId;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;

    // Fetch complaints, newest first
    const complaints = await Complaint.find(filter).sort({ date: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------
// GET /stats — Get summary statistics
// Used by the dashboard to show counts
// -----------------------------------------------
router.get('/stats', async (req, res) => {
  try {
    // Optionally filter by a specific user
    const filter = {};
    if (req.query.userId) filter.userId = req.query.userId;

    // Count documents for each status
    const total = await Complaint.countDocuments(filter);
    const pending = await Complaint.countDocuments({ ...filter, status: 'Pending' });
    const underReview = await Complaint.countDocuments({ ...filter, status: 'Under Review' });
    const investigating = await Complaint.countDocuments({ ...filter, status: 'Investigating' });
    const resolved = await Complaint.countDocuments({ ...filter, status: 'Resolved' });
    const closed = await Complaint.countDocuments({ ...filter, status: 'Closed' });

    // Count by type (complaint vs FIR)
    const complaints = await Complaint.countDocuments({ ...filter, type: 'complaint' });
    const firs = await Complaint.countDocuments({ ...filter, type: 'fir' });

    // Send all the stats back
    res.json({ total, pending, underReview, investigating, resolved, closed, complaints, firs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------
// GET /track/:trackingId — Look up a case by tracking ID
// This is a public endpoint (no auth needed)
// -----------------------------------------------
router.get('/track/:trackingId', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ trackingId: req.params.trackingId });

    if (!complaint) {
      return res.status(404).json({ error: 'No case found with this tracking ID.' });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------
// GET /:id — Get a single complaint by its MongoDB ID
// -----------------------------------------------
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------
// PUT /:id — Update a complaint's status or officer notes
// -----------------------------------------------
router.put('/:id', async (req, res) => {
  try {
    // Only allow updating specific fields
    const updates = {};
    if (req.body.status) updates.status = req.body.status;
    if (req.body.officerNotes) updates.officerNotes = req.body.officerNotes;

    // Find and update the complaint, return the updated version
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!complaint) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json(complaint);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Export the router ---
export default router;
