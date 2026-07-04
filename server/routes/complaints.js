const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'evidence-' + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
});

// Create a new complaint or FIR (with optional image uploads)
router.post('/', upload.array('evidenceImages', 5), async (req, res) => {
  try {
    const data = { ...req.body };
    // Attach uploaded file paths
    if (req.files && req.files.length > 0) {
      data.evidenceImages = req.files.map(f => '/uploads/' + f.filename);
    }
    const complaint = new Complaint(data);
    await complaint.save();
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all complaints (optionally filter by userId, type)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.userId) filter.userId = req.query.userId;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    const complaints = await Complaint.find(filter).sort({ date: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats for a user
router.get('/stats', async (req, res) => {
  try {
    const filter = {};
    if (req.query.userId) filter.userId = req.query.userId;

    const total = await Complaint.countDocuments(filter);
    const pending = await Complaint.countDocuments({ ...filter, status: 'Pending' });
    const underReview = await Complaint.countDocuments({ ...filter, status: 'Under Review' });
    const investigating = await Complaint.countDocuments({ ...filter, status: 'Investigating' });
    const resolved = await Complaint.countDocuments({ ...filter, status: 'Resolved' });
    const closed = await Complaint.countDocuments({ ...filter, status: 'Closed' });
    const complaints = await Complaint.countDocuments({ ...filter, type: 'complaint' });
    const firs = await Complaint.countDocuments({ ...filter, type: 'fir' });

    res.json({ total, pending, underReview, investigating, resolved, closed, complaints, firs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track complaint by tracking ID (public)
router.get('/track/:trackingId', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ trackingId: req.params.trackingId });
    if (!complaint) return res.status(404).json({ error: 'No case found with this tracking ID.' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single complaint by id
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Not found' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update complaint (status or officerNotes)
router.put('/:id', async (req, res) => {
  try {
    const updates = {};
    if (req.body.status) updates.status = req.body.status;
    if (req.body.officerNotes) updates.officerNotes = req.body.officerNotes;
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!complaint) return res.status(404).json({ error: 'Not found' });
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
