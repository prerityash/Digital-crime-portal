// ============================================
// LandingPage.jsx — Public Landing Page
// ============================================
// The first page visitors see before logging in.
// Shows a hero section, stats, features, how-it-works
// steps, and a call-to-action. Also opens the
// login/register modal.
// ============================================

import React, { useState } from 'react';
import AuthModal from './AuthModal';
import './LandingPage.css';

function LandingPage() {
  // --- State for the auth modal (login/register popup) ---
  const [showAuth, setShowAuth] = useState(false);     // Is the modal visible?
  const [authMode, setAuthMode] = useState('login');   // Which tab to show first

  // --- Open the auth modal in login mode ---
  const openLogin = () => {
    setAuthMode('login');
    setShowAuth(true);
  };

  // --- Open the auth modal in register mode ---
  const openRegister = () => {
    setAuthMode('register');
    setShowAuth(true);
  };

  return (
    <div className="landing">

      {/* ========== HERO SECTION ========== */}
      {/* The big intro area with the app name and main buttons */}
      <section className="hero" id="hero">
        <div className="hero-badge">
          <span className="hero-badge-dot"></span>
          Secure &bull; Confidential &bull; Reliable
        </div>

        <h1 className="hero-title">CRIMELENS</h1>
        <p className="hero-subtitle-line">Digital Crime Reporting Portal</p>

        <p className="hero-desc">
          Report crimes, file FIRs, and track your cases in real-time.
          Our secure platform ensures your voice is heard and justice is served.
        </p>

        {/* Main action buttons */}
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={openRegister} id="hero-report-btn">
            ⚡ Report a Crime
          </button>
          <button className="btn btn-secondary btn-lg" onClick={openLogin} id="hero-login-btn">
            🔐 Sign In
          </button>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll">
          <span>Scroll</span>
          <div className="hero-scroll-line"></div>
        </div>
      </section>

      {/* ========== STATS SECTION ========== */}
      {/* Shows impressive numbers to build trust */}
      <section className="stats-section" id="stats">
        <div className="stats-grid">
          <div className="stat-card glass-card">
            <span className="stat-icon">📋</span>
            <div className="stat-number crimson">12,847</div>
            <div className="stat-label">Cases Filed</div>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-icon">✅</span>
            <div className="stat-number green">9,234</div>
            <div className="stat-label">Cases Resolved</div>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-icon">🔍</span>
            <div className="stat-number cyan">2,156</div>
            <div className="stat-label">Under Investigation</div>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-icon">🛡️</span>
            <div className="stat-number amber">458</div>
            <div className="stat-label">Active Officers</div>
          </div>
        </div>
      </section>

      {/* ========== FEATURES SECTION ========== */}
      {/* Explains what the platform offers */}
      <section className="features-section" id="features">
        <div className="features-header">
          <h2>WHAT WE OFFER</h2>
          <p>Comprehensive tools for digital crime reporting and management</p>
        </div>

        <div className="features-grid">
          <div className="feature-card glass-card">
            <div className="feature-icon crimson-bg">📝</div>
            <h3>File Complaints</h3>
            <p>Submit detailed complaints about any criminal activity with evidence and location data.</p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon cyan-bg">📄</div>
            <h3>Register FIR</h3>
            <p>File First Information Reports online. Your FIR is officially recorded and tracked.</p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon amber-bg">🔎</div>
            <h3>Track Cases</h3>
            <p>Monitor your case progress in real-time with a unique tracking ID and status timeline.</p>
          </div>
          <div className="feature-card glass-card">
            <div className="feature-icon green-bg">🔒</div>
            <h3>Secure & Private</h3>
            <p>Your identity and reports are kept confidential with end-to-end security protocols.</p>
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS SECTION ========== */}
      {/* Three simple steps explained */}
      <section className="how-section" id="how">
        <div className="how-header">
          <h2>HOW IT WORKS</h2>
          <p>Three simple steps to report and track crimes</p>
        </div>

        <div className="how-steps">
          <div className="how-step">
            <div className="how-step-number">1</div>
            <h3>REPORT</h3>
            <p>Create an account and file your complaint or FIR with all relevant details.</p>
          </div>
          <div className="how-step">
            <div className="how-step-number">2</div>
            <h3>INVESTIGATE</h3>
            <p>Our officers review and investigate your case with full transparency.</p>
          </div>
          <div className="how-step">
            <div className="how-step-number">3</div>
            <h3>RESOLVE</h3>
            <p>Track updates and receive notifications as your case reaches resolution.</p>
          </div>
        </div>
      </section>

      {/* ========== CALL TO ACTION SECTION ========== */}
      <section className="cta-section" id="cta">
        <h2>READY TO REPORT?</h2>
        <p>Your safety matters. Take the first step towards justice by reporting now.</p>
        <button className="btn btn-primary btn-lg" onClick={openRegister} id="cta-report-btn">
          🚨 Get Started Now
        </button>
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="landing-footer">
        <div className="footer-brand">CRIME<span>LENS</span></div>
        <p>© 2026 CrimeLens. All rights reserved. Digital Crime Reporting Portal.</p>
      </footer>

      {/* ========== AUTH MODAL (Login/Register Popup) ========== */}
      {/* Only renders when showAuth is true */}
      {showAuth && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}
    </div>
  );
}

export default LandingPage;
