// ============================================
// AuthModal.jsx — Login / Register Popup
// ============================================
// A modal dialog with two tabs:
// - Sign In: email + password login
// - Register: create a new account
// Also has a "Quick Demo Login" button for testing.
// ============================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthModal.css';

function AuthModal({ mode = 'login', onClose, onSwitchMode }) {
  // --- Which tab is active (login or register) ---
  const [activeTab, setActiveTab] = useState(mode);

  // --- Form data for each tab ---
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', phone: '' });

  // --- Auth functions from context ---
  const { login, register, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();

  // --- Sync the active tab when the parent changes the mode prop ---
  useEffect(() => {
    setActiveTab(mode);
  }, [mode]);

  // --- Clear error messages when switching tabs ---
  useEffect(() => {
    clearError();
  }, [activeTab]);

  // --- After successful login/register, close modal and go to dashboard ---
  useEffect(() => {
    if (user) {
      onClose();
      navigate('/home');
    }
  }, [user]);

  // --- Handle login form submission ---
  const handleLogin = async (e) => {
    e.preventDefault();
    await login(loginData.email, loginData.password);
  };

  // --- Handle register form submission ---
  const handleRegister = async (e) => {
    e.preventDefault();
    await register(registerData.name, registerData.email, registerData.password, registerData.phone);
  };

  // --- Demo login: create a test account and log in with it ---
  const handleDemoLogin = async () => {
    // Try to register the demo user (will fail silently if already exists)
    await register('Demo User', 'demo@crimelens.com', 'demo123', '9876543210');

    // If registration failed because user already exists, just log in
    if (!user) {
      await login('demo@crimelens.com', 'demo123');
    }
  };

  // --- Switch between login and register tabs ---
  const switchTab = (tab) => {
    setActiveTab(tab);
    if (onSwitchMode) onSwitchMode(tab);
  };

  // --- Close modal when clicking the dark overlay (not the modal itself) ---
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="auth-overlay" onClick={handleOverlayClick}>
      <div className="auth-modal">

        {/* Close button (X) */}
        <button className="auth-close" onClick={onClose} id="auth-close-btn">✕</button>

        {/* App logo */}
        <div className="auth-brand">
          <h2>CRIME<span>LENS</span></h2>
        </div>

        {/* Tab buttons to switch between Login and Register */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => switchTab('login')}
            id="auth-tab-login"
          >
            Sign In
          </button>
          <button
            className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => switchTab('register')}
            id="auth-tab-register"
          >
            Register
          </button>
        </div>

        {/* Error message (if any) */}
        {error && <div className="auth-error">{error}</div>}

        {/* ========== LOGIN FORM ========== */}
        {activeTab === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
            {/* Email field */}
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="Enter your email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                required
                id="login-email"
              />
            </div>

            {/* Password field */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
                id="login-password"
              />
            </div>

            {/* Submit button */}
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading} id="login-submit">
              {loading ? '⏳ Signing In...' : '🔐 Sign In'}
            </button>

            {/* Divider */}
            <div className="auth-divider">or</div>

            {/* Demo login button — for quick testing */}
            <button type="button" className="auth-demo-btn" onClick={handleDemoLogin} id="demo-login-btn">
              ⚡ Quick Demo Login
            </button>

            {/* Link to switch to register tab */}
            <p className="auth-switch">
              Don't have an account?{' '}
              <button type="button" onClick={() => switchTab('register')}>Create one</button>
            </p>
          </form>
        ) : (
          /* ========== REGISTER FORM ========== */
          <form className="auth-form" onSubmit={handleRegister}>
            {/* Full name */}
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter your full name"
                value={registerData.name}
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                required
                id="register-name"
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="Enter your email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                required
                id="register-email"
              />
            </div>

            {/* Phone (optional) */}
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="Enter your phone number"
                value={registerData.phone}
                onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                id="register-phone"
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Create a password"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                required
                id="register-password"
              />
            </div>

            {/* Submit button */}
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading} id="register-submit">
              {loading ? '⏳ Creating Account...' : '🚀 Create Account'}
            </button>

            {/* Link to switch to login tab */}
            <p className="auth-switch">
              Already have an account?{' '}
              <button type="button" onClick={() => switchTab('login')}>Sign in</button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
