// ============================================
// Navbar.jsx — Top Navigation Bar
// ============================================
// Shows the app logo, navigation links, user info,
// and a logout button. Has a scroll effect and a
// hamburger menu for mobile screens.
// ============================================

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  // --- Get current user and auth functions ---
  const { user, logout } = useAuth();
  const location = useLocation();    // Current URL path
  const navigate = useNavigate();    // For redirecting after logout

  // --- Local state ---
  const [scrolled, setScrolled] = useState(false);   // Has the user scrolled down?
  const [menuOpen, setMenuOpen] = useState(false);    // Is the mobile menu open?

  // --- Add scroll listener to change navbar style on scroll ---
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    // Clean up the listener when the component unmounts
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- Auto-close the mobile menu when navigating to a new page ---
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // --- Handle logout ---
  const handleLogout = () => {
    logout();
    navigate('/');  // Go back to landing page
  };

  // --- Get user initials for the avatar (e.g., "John Doe" → "JD") ---
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);  // Max 2 characters
  };

  // --- Check if a nav link is the current active page ---
  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="main-navbar">

      {/* Logo — links to dashboard or landing page */}
      <Link to={user ? '/home' : '/'} className="nav-brand">
        CRIME<span>LENS</span>
      </Link>

      {/* Hamburger menu button (mobile only) */}
      <button
        className="nav-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        id="nav-toggle-btn"
        aria-label="Toggle menu"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      {/* Navigation links (only visible when logged in) */}
      {user && (
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/home" className={`nav-link ${isActive('/home') ? 'active' : ''}`} id="nav-dashboard">
            📊 Dashboard
          </Link>
          <Link to="/report" className={`nav-link ${isActive('/report') ? 'active' : ''}`} id="nav-report">
            📝 File Report
          </Link>
          <Link to="/my-complaints" className={`nav-link ${isActive('/my-complaints') ? 'active' : ''}`} id="nav-cases">
            📋 My Cases
          </Link>
          <Link to="/track" className={`nav-link ${isActive('/track') ? 'active' : ''}`} id="nav-track">
            🔍 Track Case
          </Link>
        </div>
      )}

      {/* User info + logout button (only visible when logged in) */}
      {user && (
        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">{getInitials(user.name)}</div>
            <span className="nav-username">{user.name}</span>
          </div>
          <button className="nav-logout" onClick={handleLogout} id="nav-logout-btn">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
