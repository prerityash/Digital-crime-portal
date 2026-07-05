// ============================================
// main.jsx — Application Entry Point
// ============================================
// This is the very first file that runs.
// It grabs the root div from index.html and
// renders our entire React app inside it.
// ============================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';   // Global styles for the whole app
import App from './App.jsx';  // The main App component

// Find the <div id="root"> in index.html and render our app inside it.
// StrictMode helps catch common bugs during development.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
