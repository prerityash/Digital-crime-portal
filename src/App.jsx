import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import HomePage from './components/HomePage';
import ReportForm from './components/ReportForm';
import ComplaintList from './components/ComplaintList';
import ComplaintDetail from './components/ComplaintDetail';
import TrackCase from './components/TrackCase';

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

// Layout wrapper for authenticated pages (with navbar)
function AuthLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Landing (redirect to home if logged in) */}
      <Route path="/" element={user ? <Navigate to="/home" replace /> : <LandingPage />} />

      {/* Protected Routes */}
      <Route path="/home" element={
        <ProtectedRoute>
          <AuthLayout><HomePage /></AuthLayout>
        </ProtectedRoute>
      } />
      <Route path="/report" element={
        <ProtectedRoute>
          <AuthLayout><ReportForm /></AuthLayout>
        </ProtectedRoute>
      } />
      <Route path="/my-complaints" element={
        <ProtectedRoute>
          <AuthLayout><ComplaintList /></AuthLayout>
        </ProtectedRoute>
      } />
      <Route path="/complaint/:id" element={
        <ProtectedRoute>
          <AuthLayout><ComplaintDetail /></AuthLayout>
        </ProtectedRoute>
      } />
      <Route path="/track" element={
        <ProtectedRoute>
          <AuthLayout><TrackCase /></AuthLayout>
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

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
