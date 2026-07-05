// ============================================
// TrackCase.jsx — Track a Case by Tracking ID
// ============================================
// Lets users search for a case using its tracking
// ID (e.g., "CL-2026-0001"). Shows the case details,
// a visual status timeline, and key info if found.
// Shows a "not found" message if the ID doesn't match.
// ============================================

import React, { useState } from 'react';
import axios from 'axios';
import './TrackCase.css';

// --- The 5 status steps a case goes through (in order) ---
const STATUS_STEPS = ['Pending', 'Under Review', 'Investigating', 'Resolved', 'Closed'];

function TrackCase() {
  // --- Local state ---
  const [trackingId, setTrackingId] = useState('');     // What the user typed
  const [result, setResult] = useState(null);           // The found case (or null)
  const [notFound, setNotFound] = useState(false);      // Was the ID not found?
  const [loading, setLoading] = useState(false);

  // --- Handle search form submission ---
  const handleSearch = async (e) => {
    e.preventDefault();

    // Don't search if the input is empty
    if (!trackingId.trim()) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      // Search by tracking ID (convert to uppercase to match format)
      const res = await axios.get(`/api/complaints/track/${trackingId.trim().toUpperCase()}`);
      setResult(res.data);
    } catch (err) {
      // If the server returned 404, the case wasn't found
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Determine if a timeline step is completed, active, or upcoming ---
  const getStepState = (stepStatus) => {
    if (!result) return '';

    const currentIndex = STATUS_STEPS.indexOf(result.status);
    const stepIndex = STATUS_STEPS.indexOf(stepStatus);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return '';
  };

  // --- Format a date into a readable string with time ---
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // --- Get the CSS class for a status badge ---
  const getStatusBadge = (status) => {
    const statusClasses = {
      'Pending': 'badge-pending',
      'Under Review': 'badge-review',
      'Investigating': 'badge-investigating',
      'Resolved': 'badge-resolved',
      'Closed': 'badge-closed',
    };
    return `badge ${statusClasses[status] || 'badge-pending'}`;
  };

  return (
    <div className="page-wrapper">
      <div className="track-section">

        {/* ========== PAGE HEADER ========== */}
        <div className="track-header">
          <h1>🔍 TRACK YOUR CASE</h1>
          <p>Enter your tracking ID to check the current status of your case</p>
        </div>

        {/* ========== SEARCH BAR ========== */}
        <form className="track-search" onSubmit={handleSearch}>
          <input
            type="text"
            className="form-input"
            placeholder="Enter tracking ID (e.g., CL-2026-0001)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            id="track-input"
          />
          <button type="submit" className="btn btn-primary" disabled={loading} id="track-submit">
            {loading ? '⏳' : '🔍'} Search
          </button>
        </form>

        {/* ========== SEARCH RESULT ========== */}
        {result && (
          <div className="glass-card track-result">

            {/* Header: tracking ID + status badge */}
            <div className="track-result-header">
              <span className="track-result-id">{result.trackingId}</span>
              <span className={getStatusBadge(result.status)}>{result.status}</span>
            </div>

            <h3>{result.title}</h3>

            {/* Visual status timeline */}
            <div className="track-timeline">
              {STATUS_STEPS.map((step) => (
                <div key={step} className={`track-timeline-step ${getStepState(step)}`}>
                  <div className="track-timeline-dot">
                    {getStepState(step) === 'completed' ? '✓' : getStepState(step) === 'active' ? '●' : '○'}
                  </div>
                  <span className="track-timeline-label">{step}</span>
                </div>
              ))}
            </div>

            {/* Case details grid */}
            <div className="track-details">
              {/* Type */}
              <div className="track-detail">
                <div className="track-detail-label">Type</div>
                <div className="track-detail-value">
                  <span className={`badge ${result.type === 'fir' ? 'badge-fir' : 'badge-complaint'}`}>
                    {result.type === 'fir' ? 'FIR' : 'Complaint'}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div className="track-detail">
                <div className="track-detail-label">Category</div>
                <div className="track-detail-value">{result.category}</div>
              </div>

              {/* Filed date */}
              <div className="track-detail">
                <div className="track-detail-label">Filed On</div>
                <div className="track-detail-value">{formatDate(result.date)}</div>
              </div>

              {/* Description (spans full width) */}
              <div className="track-detail" style={{ gridColumn: '1 / -1' }}>
                <div className="track-detail-label">Description</div>
                <div className="track-detail-value">{result.description}</div>
              </div>

              {/* Location (only shown if provided) */}
              {result.location && (
                <div className="track-detail">
                  <div className="track-detail-label">Location</div>
                  <div className="track-detail-value">{result.location}</div>
                </div>
              )}

              {/* Officer notes (only shown if present) */}
              {result.officerNotes && (
                <div className="track-detail">
                  <div className="track-detail-label">Officer Notes</div>
                  <div className="track-detail-value">{result.officerNotes}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========== NOT FOUND STATE ========== */}
        {notFound && (
          <div className="glass-card track-not-found">
            <span className="track-not-found-icon">🚫</span>
            <h3>Case Not Found</h3>
            <p>No case was found with tracking ID "<strong>{trackingId}</strong>". Please verify your ID and try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrackCase;
