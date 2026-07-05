// ============================================
// routes/auth.js — Authentication Routes
// ============================================
// Handles user registration and login.
// POST /api/auth/register — Create a new account
// POST /api/auth/login    — Sign in to existing account
// ============================================

import express from 'express';
import User from '../models/User.js';

// --- Create a new router ---
const router = express.Router();

// -----------------------------------------------
// POST /api/auth/register — Create a new account
// -----------------------------------------------
router.post('/register', async (req, res) => {
  try {
    // Pull the user details from the request body
    const { name, email, password, phone } = req.body;

    // Check if someone already registered with this email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // Create and save the new user
    const user = new User({ name, email, password, phone });
    await user.save();

    // Send back the user data (no token needed for this demo)
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    });
  } catch (err) {
    // Something went wrong — send back the error
    res.status(400).json({ error: err.message });
  }
});

// -----------------------------------------------
// POST /api/auth/login — Sign in
// -----------------------------------------------
router.post('/login', async (req, res) => {
  try {
    // Get email and password from the request
    const { email, password } = req.body;

    // Try to find a user with this email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Compare passwords (plain text comparison — demo only!)
    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Login successful — send back user data
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Export the router ---
export default router;
