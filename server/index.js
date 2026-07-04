// server/index.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected to crimelens database'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
const authRouter = require('./routes/auth');
const complaintsRouter = require('./routes/complaints');

app.use('/api/auth', authRouter);
app.use('/api/complaints', complaintsRouter);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
