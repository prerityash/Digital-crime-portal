import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './ComplaintDetail.css';

const STATUS_STEPS = ['Pending', 'Under Review', 'Investigating', 'Resolved', 'Closed'];

function ComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const getStepState = (stepStatus) => {
    if (!complaint) return '';
    const currentIdx = STATUS_STEPS.indexOf(complaint.status);
    const stepIdx = STATUS_STEPS.indexOf(stepStatus);
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return '';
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="detail-loading">Loading case details...</div>
      </div>
    );
  }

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
      <div className="detail-header">
        <Link to="/my-complaints" className="detail-back">← Back</Link>
      </div>

      <div className="glass-card">
        {/* Title Section */}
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

        {/* Status Timeline */}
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

        {/* Info Grid */}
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

        {/* Description */}
        <div className="detail-content-section">
          <h3>Description</h3>
          <p>{complaint.description}</p>
        </div>

        {/* Evidence */}
        {complaint.evidence && (
          <div className="detail-content-section">
            <h3>Evidence Details</h3>
            <p>{complaint.evidence}</p>
          </div>
        )}

        {/* Evidence Images */}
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

        {/* Suspect Info */}
        {complaint.suspectInfo && (
          <div className="detail-content-section">
            <h3>Suspect Information</h3>
            <p>{complaint.suspectInfo}</p>
          </div>
        )}

        {/* Officer Notes */}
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
