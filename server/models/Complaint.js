// ============================================
// models/Complaint.js — Complaint / FIR Schema
// ============================================
// Defines the structure for complaints and FIRs
// stored in MongoDB. Also auto-generates a unique
// tracking ID (like "CL-2026-0001") before saving.
// ============================================

import mongoose from 'mongoose';

// --- All the crime categories a user can pick from ---
const CRIME_CATEGORIES = [
  'Theft',
  'Cybercrime',
  'Assault',
  'Fraud',
  'Vandalism',
  'Harassment',
  'Missing Person',
  'Other',
];

// --- All possible statuses a case can go through ---
const STATUS_OPTIONS = [
  'Pending',
  'Under Review',
  'Investigating',
  'Resolved',
  'Closed',
];

// --- Define the Complaint document shape ---
const ComplaintSchema = new mongoose.Schema({
  // Unique ID like "CL-2026-0001" or "FIR-2026-0001" (auto-generated)
  trackingId: {
    type: String,
    unique: true,
  },

  // Whether this is a regular complaint or an FIR
  type: {
    type: String,
    enum: ['complaint', 'fir'],
    default: 'complaint',
  },

  // Short title describing the incident
  title: {
    type: String,
    required: true,
  },

  // Detailed description of what happened
  description: {
    type: String,
    required: true,
  },

  // What kind of crime it is
  category: {
    type: String,
    enum: CRIME_CATEGORIES,
    default: 'Other',
  },

  // Where the incident happened
  location: {
    type: String,
  },

  // Text description of any evidence
  evidence: {
    type: String,
  },

  // File paths for uploaded evidence images (array of strings)
  evidenceImages: [{
    type: String,
  }],

  // Any info the user has about the suspect
  suspectInfo: {
    type: String,
  },

  // When the complaint was filed (defaults to now)
  date: {
    type: Date,
    default: Date.now,
  },

  // Current status of the case
  status: {
    type: String,
    enum: STATUS_OPTIONS,
    default: 'Pending',
  },

  // Notes added by the investigating officer
  officerNotes: {
    type: String,
  },

  // ID of the user who filed this complaint
  userId: {
    type: String,
    required: true,
  },

  // Name of the user who filed this complaint
  userName: {
    type: String,
  },
});

// --- Auto-generate a tracking ID before saving ---
// This runs every time a new complaint is saved.
// It creates IDs like "CL-2026-0001" for complaints
// and "FIR-2026-0001" for FIRs.
ComplaintSchema.pre('save', async function () {
  // Only generate if there's no tracking ID yet (i.e., it's a new complaint)
  if (!this.trackingId) {
    const year = new Date().getFullYear();

    // Count how many complaints exist to get the next sequence number
    const count = await mongoose.model('Complaint').countDocuments();
    const sequenceNumber = String(count + 1).padStart(4, '0'); // "0001", "0002", etc.

    // Use "FIR" prefix for FIRs, "CL" for regular complaints
    const prefix = this.type === 'fir' ? 'FIR' : 'CL';

    this.trackingId = `${prefix}-${year}-${sequenceNumber}`;
  }
});

// --- Create and export the Complaint model ---
const Complaint = mongoose.model('Complaint', ComplaintSchema);
export default Complaint;
