import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './ComplaintList.css';

function ComplaintList() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchComplaints = async () => {
      try {
        const params = { userId: user._id };
        if (filter !== 'all') params.type = filter;
        const res = await axios.get('/api/complaints', { params });
        setComplaints(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [user, filter]);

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
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="page-wrapper">
      <div className="cases-header">
        <h1>📋 MY CASES</h1>
        <div className="cases-filters">
          <button
            className={`cases-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
            id="filter-all"
          >
            All
          </button>
          <button
            className={`cases-filter-btn ${filter === 'complaint' ? 'active' : ''}`}
            onClick={() => setFilter('complaint')}
            id="filter-complaints"
          >
            Complaints
          </button>
          <button
            className={`cases-filter-btn ${filter === 'fir' ? 'active' : ''}`}
            onClick={() => setFilter('fir')}
            id="filter-firs"
          >
            FIRs
          </button>
        </div>
      </div>

      {loading ? (
        <div className="cases-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card skeleton" style={{ height: '200px' }}></div>
          ))}
        </div>
      ) : (
        <div className="cases-grid">
          {complaints.length === 0 ? (
            <div className="glass-card cases-empty">
              <span className="cases-empty-icon">📭</span>
              <h3>No Cases Found</h3>
              <p>You haven't filed any {filter !== 'all' ? filter + 's' : 'cases'} yet.</p>
              <Link to="/report" className="btn btn-primary">File a Report</Link>
            </div>
          ) : (
            complaints.map((c) => (
              <Link to={`/complaint/${c._id}`} key={c._id} className="glass-card case-card">
                <div className="case-card-top">
                  <span className="case-tracking">{c.trackingId}</span>
                  <span className={`badge ${c.type === 'fir' ? 'badge-fir' : 'badge-complaint'}`}>
                    {c.type === 'fir' ? 'FIR' : 'Complaint'}
                  </span>
                </div>

                <h3>{c.title}</h3>
                <p className="case-card-desc">{c.description}</p>

                <div className="case-card-footer">
                  <div className="case-card-meta">
                    <span className={getStatusBadge(c.status)}>{c.status}</span>
                  </div>
                  <span className="case-card-date">{formatDate(c.date)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ComplaintList;
