import React, { useState } from 'react';
import axios from 'axios';
import './TrackCase.css';

const STATUS_STEPS = ['Pending', 'Under Review', 'Investigating', 'Resolved', 'Closed'];

function TrackCase() {
  const [trackingId, setTrackingId] = useState('');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      const res = await axios.get(`/api/complaints/track/${trackingId.trim().toUpperCase()}`);
      setResult(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const getStepState = (stepStatus) => {
    if (!result) return '';
    const currentIdx = STATUS_STEPS.indexOf(result.status);
    const stepIdx = STATUS_STEPS.indexOf(stepStatus);
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return '';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const map = {
      'Pending': 'badge-pending',
      'Under Review': 'badge-review',
      'Investigating': 'badge-investigating',
      'Resolved': 'badge-resolved',
      'Closed': 'badge-closed',
    };
    return `badge ${map[status] || 'badge-pending'}`;
  };

  return (
    <div className="page-wrapper">
      <div className="track-section">
        <div className="track-header">
          <h1>🔍 TRACK YOUR CASE</h1>
          <p>Enter your tracking ID to check the current status of your case</p>
        </div>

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

        {/* Result */}
        {result && (
          <div className="glass-card track-result">
            <div className="track-result-header">
              <span className="track-result-id">{result.trackingId}</span>
              <span className={getStatusBadge(result.status)}>{result.status}</span>
            </div>

            <h3>{result.title}</h3>

            {/* Status Timeline */}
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

            {/* Details */}
            <div className="track-details">
              <div className="track-detail">
                <div className="track-detail-label">Type</div>
                <div className="track-detail-value">
                  <span className={`badge ${result.type === 'fir' ? 'badge-fir' : 'badge-complaint'}`}>
                    {result.type === 'fir' ? 'FIR' : 'Complaint'}
                  </span>
                </div>
              </div>
              <div className="track-detail">
                <div className="track-detail-label">Category</div>
                <div className="track-detail-value">{result.category}</div>
              </div>
              <div className="track-detail">
                <div className="track-detail-label">Filed On</div>
                <div className="track-detail-value">{formatDate(result.date)}</div>
              </div>
              <div className="track-detail" style={{ gridColumn: '1 / -1' }}>
                <div className="track-detail-label">Description</div>
                <div className="track-detail-value">{result.description}</div>
              </div>
              {result.location && (
                <div className="track-detail">
                  <div className="track-detail-label">Location</div>
                  <div className="track-detail-value">{result.location}</div>
                </div>
              )}
              {result.officerNotes && (
                <div className="track-detail">
                  <div className="track-detail-label">Officer Notes</div>
                  <div className="track-detail-value">{result.officerNotes}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Not Found */}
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
