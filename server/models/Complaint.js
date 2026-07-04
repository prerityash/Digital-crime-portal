const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  trackingId: { type: String, unique: true },
  type: { type: String, enum: ['complaint', 'fir'], default: 'complaint' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Theft', 'Cybercrime', 'Assault', 'Fraud', 'Vandalism', 'Harassment', 'Missing Person', 'Other'],
    default: 'Other',
  },
  location: { type: String },
  evidence: { type: String },
  evidenceImages: [{ type: String }], // file paths for uploaded images
  suspectInfo: { type: String },
  date: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'Investigating', 'Resolved', 'Closed'],
    default: 'Pending',
  },
  officerNotes: { type: String },
  userId: { type: String, required: true },
  userName: { type: String },
});

// Auto-generate tracking ID before save
ComplaintSchema.pre('save', async function () {
  if (!this.trackingId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Complaint').countDocuments();
    const seq = String(count + 1).padStart(4, '0');
    const prefix = this.type === 'fir' ? 'FIR' : 'CL';
    this.trackingId = `${prefix}-${year}-${seq}`;
  }
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
