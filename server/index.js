require('dotenv').config();

process.env.JWT_SECRET = process.env.JWT_SECRET || 'ats123checker456secret789';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ats-checker';
process.env.CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const analysisRoutes = require('./routes/analysis');
const userRoutes = require('./routes/user');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting - prevent abuse
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});

const analysisLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 analyses per hour per IP (free tier limit)
  message: { error: 'Analysis limit reached. Try again in 1 hour.' }
});

app.use('/api/', generalLimiter);
app.use('/api/analysis/check', analysisLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'ATS Checker API is running' });
});

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/ats-checker')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
