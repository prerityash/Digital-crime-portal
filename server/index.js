// ============================================
// server/index.js — Main Entry Point
// ============================================
// This is where our Express server starts.
// It sets up middleware, connects to MongoDB,
// and registers all the API routes.
// ============================================

// --- Import packages ---
import express from 'express';       // Web framework for handling HTTP requests
import cors from 'cors';             // Allows frontend (different port) to talk to backend
import mongoose from 'mongoose';     // MongoDB library for Node.js
import path from 'path';             // Helps build file/folder paths
import fs from 'fs';                 // File system — to check/create folders
import { fileURLToPath } from 'url'; // Needed to get __dirname in ES modules
import 'dotenv/config';              // Loads variables from .env file into process.env

// --- Import our route files ---
import authRouter from './routes/auth.js';
import complaintsRouter from './routes/complaints.js';

// --- Fix for __dirname (doesn't exist in ES modules) ---
// In CommonJS we had __dirname for free. In ES modules, we build it ourselves.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Create the Express app ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());          // Allow cross-origin requests from the React frontend
app.use(express.json());  // Parse incoming JSON request bodies

// --- Make sure the "uploads" folder exists ---
// If someone uploads evidence images, they go here.
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- Serve uploaded files as static assets ---
// So the frontend can display them via URLs like /uploads/evidence-123.jpg
app.use('/uploads', express.static(uploadsDir));

// --- Connect to MongoDB ---
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected to crimelens database'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- Register API routes ---
// All auth-related endpoints live under /api/auth
app.use('/api/auth', authRouter);
// All complaint/FIR endpoints live under /api/complaints
app.use('/api/complaints', complaintsRouter);

// --- Start the server ---
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
