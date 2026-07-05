// ============================================
// AuthContext.jsx — Authentication State Manager
// ============================================
// This context provides login/register/logout
// functionality to the entire app. Any component
// can call useAuth() to get the current user or
// trigger authentication actions.
// ============================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// --- Create a context to hold auth state ---
// This is like a "global store" that any component can read from.
const AuthContext = createContext(null);

// -----------------------------------------------
// AuthProvider — Wraps the app and manages auth state
// -----------------------------------------------
export function AuthProvider({ children }) {

  // --- User state ---
  // On first load, check localStorage for a saved user session.
  // If they were logged in before, they stay logged in.
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('crimelens_user');
    return saved ? JSON.parse(saved) : null;
  });

  // --- Loading and error states for the UI ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // --- Keep localStorage in sync with user state ---
  // Whenever `user` changes, save or remove from localStorage.
  useEffect(() => {
    if (user) {
      localStorage.setItem('crimelens_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('crimelens_user');
    }
  }, [user]);

  // -----------------------------------------------
  // Login — Send email/password to the server
  // -----------------------------------------------
  const login = async (email, password) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', { email, password });
      setUser(response.data);  // Save the user data
      return true;             // Login was successful
    } catch (err) {
      // Show the error message from the server, or a default
      setError(err.response?.data?.error || 'Login failed.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------
  // Register — Create a new account
  // -----------------------------------------------
  const register = async (name, email, password, phone) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/register', { name, email, password, phone });
      setUser(response.data);  // Auto-login after registration
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------
  // Logout — Clear user data
  // -----------------------------------------------
  const logout = () => {
    setUser(null);  // This also triggers localStorage removal via the useEffect above
  };

  // --- Clear any displayed error messages ---
  const clearError = () => setError('');

  // --- Provide everything to child components ---
  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

// -----------------------------------------------
// useAuth — Custom hook to access auth context
// -----------------------------------------------
// Usage: const { user, login, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);

  // Safety check — make sure we're inside an AuthProvider
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export default AuthContext;
