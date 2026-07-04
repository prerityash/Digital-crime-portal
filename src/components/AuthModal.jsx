import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthModal.css';

function AuthModal({ mode = 'login', onClose, onSwitchMode }) {
  const [activeTab, setActiveTab] = useState(mode);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', phone: '' });
  const { login, register, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab(mode);
  }, [mode]);

  useEffect(() => {
    clearError();
  }, [activeTab]);

  // Redirect after successful auth
  useEffect(() => {
    if (user) {
      onClose();
      navigate('/home');
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    await login(loginData.email, loginData.password);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    await register(registerData.name, registerData.email, registerData.password, registerData.phone);
  };

  const handleDemoLogin = async () => {
    // First register the demo user (ignore if already exists), then login
    await register('Demo User', 'demo@crimelens.com', 'demo123', '9876543210');
    if (!user) {
      // If registration failed (user exists), try login
      await login('demo@crimelens.com', 'demo123');
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (onSwitchMode) onSwitchMode(tab);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="auth-overlay" onClick={handleOverlayClick}>
      <div className="auth-modal">
        <button className="auth-close" onClick={onClose} id="auth-close-btn">✕</button>

        <div className="auth-brand">
          <h2>CRIME<span>LENS</span></h2>
        </div>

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

        {error && <div className="auth-error">{error}</div>}

        {activeTab === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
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
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading} id="login-submit">
              {loading ? '⏳ Signing In...' : '🔐 Sign In'}
            </button>

            <div className="auth-divider">or</div>
            <button type="button" className="auth-demo-btn" onClick={handleDemoLogin} id="demo-login-btn">
              ⚡ Quick Demo Login
            </button>

            <p className="auth-switch">
              Don't have an account?{' '}
              <button type="button" onClick={() => switchTab('register')}>Create one</button>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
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
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading} id="register-submit">
              {loading ? '⏳ Creating Account...' : '🚀 Create Account'}
            </button>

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
