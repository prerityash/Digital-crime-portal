// ============================================
// ReportForm.jsx — File a Complaint or FIR
// ============================================
// A form where users can submit a new complaint
// or FIR. Supports:
// - Toggling between Complaint and FIR type
// - Text fields for title, description, evidence, suspect info
// - Image uploads with preview (max 5 images)
// - Success modal showing the tracking ID after submission
// ============================================

import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './ReportForm.css';

// --- Available crime categories for the dropdown ---
const CATEGORIES = ['Theft', 'Cybercrime', 'Assault', 'Fraud', 'Vandalism', 'Harassment', 'Missing Person', 'Other'];

function ReportForm() {
  // --- Get the logged-in user ---
  const { user } = useAuth();

  // --- Form field values ---
  const [formData, setFormData] = useState({
    type: 'complaint',  // "complaint" or "fir"
    title: '',
    description: '',
    category: 'Other',
    location: '',
    evidence: '',
    suspectInfo: '',
  });

  // --- Image upload state ---
  const [images, setImages] = useState([]);            // Actual File objects
  const [imagePreviews, setImagePreviews] = useState([]); // Preview URLs for display

  // --- UI state ---
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);  // Holds the saved complaint data on success
  const [error, setError] = useState('');

  // --- Ref to the hidden file input (so we can trigger it from a custom button) ---
  const fileInputRef = useRef(null);

  // --- Update form fields when the user types ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Handle image file selection ---
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    // Don't allow more than 5 images total
    if (images.length + files.length > 5) {
      setError('You can upload a maximum of 5 images.');
      return;
    }

    // Filter out non-image files
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const validFiles = files.filter(file => {
      const isValid = allowedTypes.includes(file.type);
      if (!isValid) setError(`"${file.name}" is not a supported image format.`);
      return isValid;
    });

    // Add valid files to the list
    setImages(prev => [...prev, ...validFiles]);

    // Generate preview URLs for each image using FileReader
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, { name: file.name, url: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });

    // Reset the file input so the same file can be selected again if removed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Remove an image by its index ---
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // --- Submit the form ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Build a FormData object (needed for file uploads)
      const payload = new FormData();
      payload.append('type', formData.type);
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('category', formData.category);
      payload.append('location', formData.location);
      payload.append('evidence', formData.evidence);
      payload.append('suspectInfo', formData.suspectInfo);
      payload.append('userId', user._id);
      payload.append('userName', user.name);

      // Attach each image file
      images.forEach(img => {
        payload.append('evidenceImages', img);
      });

      // Send to the API
      const res = await axios.post('/api/complaints', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // On success, show the success modal and reset the form
      setSuccess(res.data);
      setFormData({
        type: 'complaint',
        title: '',
        description: '',
        category: 'Other',
        location: '',
        evidence: '',
        suspectInfo: '',
      });
      setImages([]);
      setImagePreviews([]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="report-section">

        {/* Page header */}
        <div className="report-header">
          <h1>📝 FILE A REPORT</h1>
          <p>Submit a complaint or register an FIR with all relevant details</p>
        </div>

        <div className="glass-card">

          {/* ========== TYPE TOGGLE (Complaint vs FIR) ========== */}
          <div className="report-type-toggle">
            <button
              className={`report-type-btn complaint ${formData.type === 'complaint' ? 'active' : ''}`}
              onClick={() => setFormData(prev => ({ ...prev, type: 'complaint' }))}
              type="button"
              id="type-complaint"
            >
              📝 Complaint
            </button>
            <button
              className={`report-type-btn fir ${formData.type === 'fir' ? 'active' : ''}`}
              onClick={() => setFormData(prev => ({ ...prev, type: 'fir' }))}
              type="button"
              id="type-fir"
            >
              📄 FIR
            </button>
          </div>

          {/* ========== ERROR MESSAGE ========== */}
          {error && (
            <div style={{
              padding: '10px 14px',
              background: 'rgba(220,38,38,0.1)',
              border: '1px solid rgba(220,38,38,0.25)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--crimson)',
              fontSize: '0.85rem',
              marginBottom: '20px',
              textAlign: 'center',
            }}>
              {error}
            </div>
          )}

          {/* ========== THE FORM ========== */}
          <form onSubmit={handleSubmit}>
            <div className="report-form-grid">

              {/* Title field */}
              <div className="form-group full-width">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-input"
                  name="title"
                  placeholder={formData.type === 'fir' ? 'e.g., Theft at Connaught Place' : 'Brief title of your complaint'}
                  value={formData.title}
                  onChange={handleChange}
                  required
                  id="report-title"
                />
              </div>

              {/* Category dropdown */}
              <div className="form-group">
                <label className="form-label">Crime Category *</label>
                <select
                  className="form-select"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  id="report-category"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Location field */}
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  name="location"
                  placeholder="Where did this incident occur?"
                  value={formData.location}
                  onChange={handleChange}
                  id="report-location"
                />
              </div>

              {/* Description textarea */}
              <div className="form-group full-width">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-textarea"
                  name="description"
                  placeholder="Provide a detailed account of the incident..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  required
                  id="report-description"
                ></textarea>
              </div>

              {/* Evidence text details */}
              <div className="form-group full-width">
                <label className="form-label">Evidence Details</label>
                <textarea
                  className="form-textarea"
                  name="evidence"
                  placeholder="Describe any evidence (documents, witnesses, etc.)"
                  value={formData.evidence}
                  onChange={handleChange}
                  rows={3}
                  id="report-evidence"
                ></textarea>
              </div>

              {/* ========== IMAGE UPLOAD AREA ========== */}
              <div className="form-group full-width">
                <label className="form-label">Evidence Images (max 5)</label>

                {/* Clickable upload zone — triggers the hidden file input */}
                <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    multiple
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                    id="report-images"
                  />
                  <div className="image-upload-content">
                    <span className="image-upload-icon">📷</span>
                    <span className="image-upload-text">Click to upload images</span>
                    <span className="image-upload-hint">JPEG, PNG, GIF, WebP — Max 5MB each</span>
                  </div>
                </div>

                {/* Image previews — show thumbnails of selected images */}
                {imagePreviews.length > 0 && (
                  <div className="image-preview-grid">
                    {imagePreviews.map((img, idx) => (
                      <div key={idx} className="image-preview-item">
                        <img src={img.url} alt={img.name} />
                        <button
                          type="button"
                          className="image-preview-remove"
                          onClick={() => removeImage(idx)}
                          title="Remove image"
                        >
                          ✕
                        </button>
                        <span className="image-preview-name">{img.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Suspect information */}
              <div className="form-group full-width">
                <label className="form-label">Suspect Information</label>
                <textarea
                  className="form-textarea"
                  name="suspectInfo"
                  placeholder="Any information about the suspect (if known)"
                  value={formData.suspectInfo}
                  onChange={handleChange}
                  rows={3}
                  id="report-suspect"
                ></textarea>
              </div>
            </div>

            {/* Submit button — label changes based on type */}
            <div className="report-submit-section">
              <button
                type="submit"
                className={`btn btn-lg ${formData.type === 'fir' ? 'btn-cyan' : 'btn-primary'}`}
                disabled={loading}
                id="report-submit"
              >
                {loading
                  ? '⏳ Submitting...'
                  : formData.type === 'fir'
                    ? '📄 Submit FIR'
                    : '📝 Submit Complaint'
                }
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ========== SUCCESS MODAL ========== */}
      {/* Shows up after a successful submission with the tracking ID */}
      {success && (
        <div className="report-success-overlay" onClick={() => setSuccess(null)}>
          <div className="glass-card report-success-modal" onClick={(e) => e.stopPropagation()}>
            <span className="report-success-icon">✅</span>
            <h2>Report Submitted!</h2>
            <p>Your {success.type === 'fir' ? 'FIR' : 'complaint'} has been filed successfully.</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Your tracking ID:</p>
            <div className="report-success-tracking">{success.trackingId}</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Save this ID to track your case progress.
            </p>
            <div className="report-success-actions">
              <Link to="/track" className="btn btn-cyan btn-sm" onClick={() => setSuccess(null)}>
                🔍 Track Case
              </Link>
              <button className="btn btn-secondary btn-sm" onClick={() => setSuccess(null)}>
                File Another Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportForm;
