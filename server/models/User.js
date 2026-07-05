// ============================================
// models/User.js — User Schema
// ============================================
// Defines what a "User" looks like in our database.
// Each user has a name, email, password, and phone.
// ============================================

import mongoose from 'mongoose';

// --- Define the shape of a User document ---
const UserSchema = new mongoose.Schema({
  // User's full name (required, extra spaces trimmed)
  name: {
    type: String,
    required: true,
    trim: true,
  },

  // Email address (required, must be unique, stored in lowercase)
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  // Password (stored as plain text — only for demo purposes!)
  password: {
    type: String,
    required: true,
  },

  // Phone number (optional)
  phone: {
    type: String,
    trim: true,
  },

  // When the account was created (defaults to right now)
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// --- Create and export the User model ---
// "User" is the model name, MongoDB will create a "users" collection
const User = mongoose.model('User', UserSchema);
export default User;
