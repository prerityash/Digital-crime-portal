// ============================================
// App.jsx — Root Application Component
// ============================================
// Sets up React Router for page navigation and
// wraps everything in AuthProvider so all pages
// can access the logged-in user's data.
// ============================================

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// --- Page Components ---
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import HomePage from './components/HomePage';
import ReportForm from './components/ReportForm';
import ComplaintList from './components/ComplaintList';
import ComplaintDetail from './components/ComplaintDetail';
import TrackCase from './components/TrackCase';

// -----------------------------------------------
// ProtectedRoute — Blocks access if not logged in
// -----------------------------------------------
// If the user isn't logged in, redirect them to
// the landing page instead of showing the content.
function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// -----------------------------------------------
// AuthLayout — Adds navbar to authenticated pages
// -----------------------------------------------
// Every logged-in page gets the navbar on top.
function AuthLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

// -----------------------------------------------
// AppRoutes — All the page routes in one place
// -----------------------------------------------
function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Landing page — if already logged in, go straight to dashboard */}
      <Route path="/" element={user ? <Navigate to="/home" replace /> : <LandingPage />} />

      {/* Dashboard — shows stats and recent cases */}
      <Route path="/home" element={
        <ProtectedRoute>
          <AuthLayout><HomePage /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* File a new complaint or FIR */}
      <Route path="/report" element={
        <ProtectedRoute>
          <AuthLayout><ReportForm /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* View all your filed cases */}
      <Route path="/my-complaints" element={
        <ProtectedRoute>
          <AuthLayout><ComplaintList /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* View details of a single case */}
      <Route path="/complaint/:id" element={
        <ProtectedRoute>
          <AuthLayout><ComplaintDetail /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* Track a case by its tracking ID */}
      <Route path="/track" element={
        <ProtectedRoute>
          <AuthLayout><TrackCase /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* Any unknown URL → go back to landing/dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// -----------------------------------------------
// App — The main component that ties it all together
// -----------------------------------------------
function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
