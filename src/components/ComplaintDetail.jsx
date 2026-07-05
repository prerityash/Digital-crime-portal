// ============================================
// ComplaintDetail.jsx — Single Case Detail Page
// ============================================
// Shows full details of a single complaint/FIR:
// - Tracking ID, type badge, status badge
// - Visual status timeline (Pending → ... → Closed)
// - Info grid (category, date, location)
// - Description, evidence, suspect info, officer notes
// - Evidence images gallery
// ============================================

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './ComplaintDetail.css';

// --- The 5 status steps a case can go through (in order) ---
const STATUS_STEPS = ['Pending', 'Under Review', 'Investigating', 'Resolved', 'Closed'];

function ComplaintDetail() {
  // --- Get the complaint ID from the URL (e.g., /complaint/abc123) ---
  const { id } = useParams();

  // --- Local state ---
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Fetch the complaint details when the page loads ---
  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await axios.get(`/api/complaints/${id}`);
        setComplaint(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  // --- Determine if a timeline step is completed, active, or upcoming ---
  // Used to style the status timeline visually
  const getStepState = (stepStatus) => {
    if (!complaint) return '';

    const currentIndex = STATUS_STEPS.indexOf(complaint.status);
    const stepIndex = STATUS_STEPS.indexOf(stepStatus);

    if (stepIndex < currentIndex) return 'completed';  // Already passed this step
    if (stepIndex === currentIndex) return 'active';    // Currently at this step
    return '';                                           // Not reached yet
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

  // --- Loading state ---
  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="detail-loading">Loading case details...</div>
      </div>
    );
  }

  // --- Case not found ---
  if (!complaint) {
    return (
      <div className="page-wrapper">
        <div className="detail-loading">
          <h2>Case Not Found</h2>
          <p>This case doesn't exist or has been removed.</p>
          <Link to="/my-complaints" className="btn btn-secondary" style={{ marginTop: '20px', display: 'inline-flex' }}>
            ← Back to My Cases
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">

      {/* Back button */}
      <div className="detail-header">
        <Link to="/my-complaints" className="detail-back">← Back</Link>
      </div>

      <div className="glass-card">

        {/* ========== TITLE SECTION ========== */}
        {/* Shows tracking ID, type badge, status badge, and title */}
        <div className="detail-title-section">
          <div className="detail-title-meta">
            <span className="detail-tracking">{complaint.trackingId}</span>
            <span className={`badge ${complaint.type === 'fir' ? 'badge-fir' : 'badge-complaint'}`}>
              {complaint.type === 'fir' ? 'FIR' : 'Complaint'}
            </span>
            <span className={getStatusBadge(complaint.status)}>{complaint.status}</span>
          </div>
          <h1>{complaint.title}</h1>
        </div>

        {/* ========== STATUS TIMELINE ========== */}
        {/* Visual progress bar showing case status */}
        <div className="detail-timeline">
          {STATUS_STEPS.map((step) => (
            <div key={step} className={`detail-timeline-step ${getStepState(step)}`}>
              <div className="detail-timeline-dot">
                {getStepState(step) === 'completed' ? '✓' : getStepState(step) === 'active' ? '●' : '○'}
              </div>
              <span className="detail-timeline-label">{step}</span>
            </div>
          ))}
        </div>

        {/* ========== INFO GRID ========== */}
        {/* Quick facts about the case */}
        <div className="detail-info-grid">
          <div className="detail-info-item">
            <div className="detail-info-label">Category</div>
            <div className="detail-info-value">{complaint.category}</div>
          </div>
          <div className="detail-info-item">
            <div className="detail-info-label">Filed On</div>
            <div className="detail-info-value">{formatDate(complaint.date)}</div>
          </div>
          {complaint.location && (
            <div className="detail-info-item">
              <div className="detail-info-label">Location</div>
              <div className="detail-info-value">{complaint.location}</div>
            </div>
          )}
        </div>

        {/* ========== DESCRIPTION ========== */}
        <div className="detail-content-section">
          <h3>Description</h3>
          <p>{complaint.description}</p>
        </div>

        {/* ========== EVIDENCE DETAILS (text) ========== */}
        {complaint.evidence && (
          <div className="detail-content-section">
            <h3>Evidence Details</h3>
            <p>{complaint.evidence}</p>
          </div>
        )}

        {/* ========== EVIDENCE IMAGES ========== */}
        {/* Shows uploaded images in a grid — click to open full size */}
        {complaint.evidenceImages && complaint.evidenceImages.length > 0 && (
          <div className="detail-content-section">
            <h3>Evidence Images</h3>
            <div className="detail-images-grid">
              {complaint.evidenceImages.map((img, idx) => (
                <a key={idx} href={img} target="_blank" rel="noopener noreferrer" className="detail-image-item">
                  <img src={img} alt={`Evidence ${idx + 1}`} />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ========== SUSPECT INFORMATION ========== */}
        {complaint.suspectInfo && (
          <div className="detail-content-section">
            <h3>Suspect Information</h3>
            <p>{complaint.suspectInfo}</p>
          </div>
        )}

        {/* ========== OFFICER NOTES ========== */}
        {complaint.officerNotes && (
          <div className="detail-content-section">
            <h3>Officer Notes</h3>
            <p>{complaint.officerNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ComplaintDetail;
