import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="main-navbar">
      <Link to={user ? '/home' : '/'} className="nav-brand">
        CRIME<span>LENS</span>
      </Link>

      <button
        className="nav-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        id="nav-toggle-btn"
        aria-label="Toggle menu"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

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
