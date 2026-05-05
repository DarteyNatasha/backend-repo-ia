const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const cryptoRoutes = require('./routes/cryptoRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

// Initialize express app
const app = express();

/* ========================
   CORS CONFIGURATION
======================== */

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://coinbase-replica-natasha-dartey.netlify.app',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);

    if (
      allowedOrigins.includes(origin) ||
      process.env.NODE_ENV !== 'production'
    ) {
      callback(null, true);
    } else {
      console.log('Blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// ✅ FIX: DO NOT use app.options('/*')
// Express 5 + path-to-regexp breaks on it
// CORS already handles preflight automatically

/* ========================
   MIDDLEWARE
======================== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ========================
   DATABASE CONNECTION
======================== */

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/coinbase_clone')
  .then(() => {
    console.log('✅ MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

/* ========================
   ROUTES
======================== */

app.use('/api/auth', authRoutes);
app.use('/api', cryptoRoutes);

/* ========================
   HEALTH CHECK
======================== */

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

/* ========================
   404 HANDLER
======================== */

app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);

  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

/* ========================
   ERROR HANDLER
======================== */

app.use(errorHandler);

/* ========================
   START SERVER
======================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Allowed origins:`, allowedOrigins);
});