import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './routes/userRoutes.js';
import ngoRoutes from './routes/ngoRoutes.js';
import milestoneRoutes from './routes/milestoneRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import ipfsRoutes from './routes/ipfsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import immutableRecordsRoutes from './routes/immutableRecordsRoutes.js';
import trustScoreRoutes from './routes/trustScoreRoutes.js';
import validatorRoutes from './routes/validatorRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import fundTrackingRoutes from './routes/fundTrackingRoutes.js';
import fundControlRoutes from './routes/fundControlRoutes.js';
import { initializeBlockchainService, listenToBlockchainEvents } from './services/blockchainService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
const connectDB = async () => {
  try {
    // Try MongoDB Atlas first, fallback to local MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ngo-fund-tracker';
    const conn = await mongoose.connect(mongoURI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn('⚠️  MongoDB connection error:', error.message);
    console.warn('⚠️  Trying local MongoDB...');
    
    // Fallback to local MongoDB
    try {
      const conn = await mongoose.connect('mongodb://localhost:27017/ngo-fund-tracker');
      console.log(`✅ MongoDB Connected (Local): ${conn.connection.host}`);
    } catch (localError) {
      console.error('❌ Local MongoDB connection also failed:', localError.message);
      console.warn('⚠️  Database features will not be available');
      console.warn('💡 To fix this:');
      console.warn('   1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
      console.warn('   2. Or update MongoDB Atlas credentials in .env file');
    }
  }
};

connectDB();

// Initialize blockchain service
(async () => {
  const blockchainReady = await initializeBlockchainService();
  if (blockchainReady) {
    listenToBlockchainEvents();
  }
})();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ngos', ngoRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/ipfs', ipfsRoutes);
app.use('/api/immutable-records', immutableRecordsRoutes);
app.use('/api/trust-scores', trustScoreRoutes);
app.use('/api/validator', validatorRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/fund-tracking', fundTrackingRoutes);
app.use('/api/fund-control', fundControlRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'NGO Fund Tracker API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!', 
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

