// ============================================
// HomePage.jsx — User Dashboard
// ============================================
// The main page after logging in. Shows:
// - A welcome message with today's date
// - Summary stats (total, pending, resolved, FIRs)
// - Quick action cards (file complaint, register FIR, track case)
// - A table of the user's 5 most recent cases
// ============================================

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

function HomePage() {
  // --- Get the logged-in user ---
  const { user } = useAuth();

  // --- Local state for dashboard data ---
  const [complaints, setComplaints] = useState([]);    // Recent cases list
  const [stats, setStats] = useState({                 // Summary counts
    total: 0,
    pending: 0,
    resolved: 0,
    complaints: 0,
    firs: 0,
  });
  const [loading, setLoading] = useState(true);

  // --- Fetch dashboard data when the page loads ---
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch both complaints and stats at the same time for speed
        const [complaintsRes, statsRes] = await Promise.all([
          axios.get('/api/complaints', { params: { userId: user._id } }),
          axios.get('/api/complaints/stats'),
        ]);

        // Only show the 5 most recent complaints on the dashboard
        setComplaints(complaintsRes.data.slice(0, 5));
        setStats(statsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // --- Get the right CSS class for a status badge ---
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

  // --- Format a date string into a readable format (e.g., "05 Jul 2026") ---
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // --- Get today's date as a friendly string ---
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="page-wrapper">

      {/* ========== WELCOME BANNER ========== */}
      <div className="home-welcome">
        <h1>Welcome back, <span>{user?.name || 'User'}</span></h1>
        <p className="home-welcome-date">📅 {today}</p>
      </div>

      {/* ========== STATS CARDS ========== */}
      {/* Quick overview of case numbers */}
      <div className="home-stats">
        <div className="glass-card home-stat">
          <div className="home-stat-value" style={{ color: 'var(--text-white)' }}>{stats.total}</div>
          <div className="home-stat-label">Total Cases</div>
        </div>
        <div className="glass-card home-stat">
          <div className="home-stat-value" style={{ color: 'var(--amber)' }}>{stats.pending}</div>
          <div className="home-stat-label">Pending</div>
        </div>
        <div className="glass-card home-stat">
          <div className="home-stat-value" style={{ color: 'var(--green)' }}>{stats.resolved}</div>
          <div className="home-stat-label">Resolved</div>
        </div>
        <div className="glass-card home-stat">
          <div className="home-stat-value" style={{ color: 'var(--cyan)' }}>{stats.firs}</div>
          <div className="home-stat-label">FIRs Filed</div>
        </div>
      </div>

      {/* ========== QUICK ACTION CARDS ========== */}
      {/* Shortcuts to common tasks */}
      <div className="home-actions">
        <Link to="/report" className="glass-card home-action-card" id="action-complaint">
          <div className="home-action-icon red">📝</div>
          <h3>File Complaint</h3>
          <p>Report a criminal activity or incident</p>
        </Link>
        <Link to="/report" className="glass-card home-action-card" id="action-fir">
          <div className="home-action-icon cyan">📄</div>
          <h3>Register FIR</h3>
          <p>File a First Information Report officially</p>
        </Link>
        <Link to="/track" className="glass-card home-action-card" id="action-track">
          <div className="home-action-icon amber">🔎</div>
          <h3>Track Case</h3>
          <p>Check the status of your filed case</p>
        </Link>
      </div>

      {/* ========== RECENT CASES TABLE ========== */}
      <div className="home-recent section">
        <h2>RECENT CASES</h2>

        {/* Show loading state, empty state, or the cases table */}
        {loading ? (
          <div className="home-empty glass-card">
            <p>Loading your cases...</p>
          </div>
        ) : complaints.length === 0 ? (
          // No cases yet — show a prompt to file one
          <div className="home-empty glass-card">
            <p>You haven't filed any cases yet.</p>
            <Link to="/report" className="btn btn-primary">File Your First Report</Link>
          </div>
        ) : (
          // Cases exist — show them in a table
          <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="home-cases-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    {/* Tracking ID links to the detail page */}
                    <td>
                      <Link to={`/complaint/${c._id}`} className="home-tracking-id">
                        {c.trackingId}
                      </Link>
                    </td>
                    <td>
                      <Link to={`/complaint/${c._id}`}>{c.title}</Link>
                    </td>
                    {/* Type badge (FIR or Complaint) */}
                    <td>
                      <span className={`badge ${c.type === 'fir' ? 'badge-fir' : 'badge-complaint'}`}>
                        {c.type === 'fir' ? 'FIR' : 'Complaint'}
                      </span>
                    </td>
                    {/* Status badge with color coding */}
                    <td>
                      <span className={getStatusBadge(c.status)}>{c.status}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {formatDate(c.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* "View All" link if there are cases */}
        {complaints.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link to="/my-complaints" className="btn btn-secondary btn-sm">View All Cases →</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
