const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { initStore } = require('./config/inMemoryStore');

// Load env vars from root
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Routes
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movie');
const showRoutes = require('./routes/show');
const bookingRoutes = require('./routes/booking');
const paymentRoutes = require('./routes/payment');

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/movie-booking';

  try {
    console.log(`🔌 Checking MongoDB connection at: ${primaryUri}`);
    await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 2000 });
    console.log('✅ Connected to MongoDB Database');
  } catch (err) {
    console.log('⚠️  No local/external MongoDB connection detected (ECONNREFUSED).');
    console.log('⚡ Running in Ultra-Fast In-Memory Database Mode with pre-seeded data.');
  }

  // Initialize data store (in-memory fallback)
  await initStore();

  app.listen(PORT, () => {
    console.log(`\n=============================================================`);
    console.log(`🎬 MOVIE BOOKING APPLICATION BACKEND IS READY & RUNNING!`);
    console.log(`📡 Backend API: http://localhost:${PORT}/api`);
    console.log(`👤 Demo User Account:  user@test.com / test1234`);
    console.log(`👑 Demo Admin Account: admin@movietickets.com / admin123`);
    console.log(`=============================================================\n`);
  });
};

startServer();
