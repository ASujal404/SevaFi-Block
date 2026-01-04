import express from 'express';
import Transaction from '../models/Transaction.js';
import { verifyToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/immutable-records
 * @desc    Get all immutable blockchain records (transactions)
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { type, status, limit = 50, offset = 0, ngoAddress, donorAddress } = req.query;

    const query = { status: 'confirmed' };

    if (type) query.type = type;
    if (status) query.status = status;
    if (ngoAddress) query.to = ngoAddress.toLowerCase();
    if (donorAddress) query.from = donorAddress.toLowerCase();

    const total = await Transaction.countDocuments(query);
    const records = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    res.json({
      records,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: parseInt(offset) + parseInt(limit) < total
    });
  } catch (error) {
    console.error('Error fetching immutable records:', error);
    res.status(500).json({ error: 'Failed to fetch records', message: error.message });
  }
});

/**
 * @route   GET /api/immutable-records/:transactionHash
 * @desc    Get specific transaction record
 * @access  Public
 */
router.get('/:transactionHash', optionalAuth, async (req, res) => {
  try {
    const { transactionHash } = req.params;
    const record = await Transaction.findOne({ transactionHash });

    if (!record) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Generate blockchain explorer link
    const network = process.env.BLOCKCHAIN_NETWORK || 'polygon';
    const explorerUrl = getExplorerUrl(network, transactionHash);

    res.json({
      ...record.toObject(),
      explorerUrl,
      verifyUrl: explorerUrl
    });
  } catch (error) {
    console.error('Error fetching transaction record:', error);
    res.status(500).json({ error: 'Failed to fetch record', message: error.message });
  }
});

/**
 * @route   GET /api/immutable-records/user/:walletAddress
 * @desc    Get all transactions for a specific wallet
 * @access  Public
 */
router.get('/user/:walletAddress', optionalAuth, async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const query = {
      $or: [
        { from: walletAddress.toLowerCase() },
        { to: walletAddress.toLowerCase() }
      ],
      status: 'confirmed'
    };

    const total = await Transaction.countDocuments(query);
    const records = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    res.json({
      records,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: parseInt(offset) + parseInt(limit) < total
    });
  } catch (error) {
    console.error('Error fetching user transactions:', error);
    res.status(500).json({ error: 'Failed to fetch records', message: error.message });
  }
});

/**
 * @route   POST /api/immutable-records
 * @desc    Record a new blockchain transaction (internal use)
 * @access  Private
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const { transactionHash, blockNumber, from, to, value, valueInEth, type, milestoneId, timestamp, gasUsed, gasPrice } = req.body;

    if (!transactionHash || !from || !to || !value || !type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if transaction already exists
    const existing = await Transaction.findOne({ transactionHash });
    if (existing) {
      return res.status(409).json({ error: 'Transaction already recorded' });
    }

    const transaction = new Transaction({
      transactionHash,
      blockNumber: blockNumber || 0,
      from: from.toLowerCase(),
      to: to.toLowerCase(),
      value,
      valueInEth: valueInEth || parseFloat(value),
      type,
      milestoneId: milestoneId || null,
      timestamp: timestamp || new Date(),
      gasUsed: gasUsed || null,
      gasPrice: gasPrice || null,
      status: 'confirmed'
    });

    await transaction.save();

    res.status(201).json({
      message: 'Transaction recorded successfully',
      transaction
    });
  } catch (error) {
    console.error('Error recording transaction:', error);
    res.status(500).json({ error: 'Failed to record transaction', message: error.message });
  }
});

/**
 * @route   GET /api/immutable-records/stats/summary
 * @desc    Get summary statistics of all transactions
 * @access  Public
 */
router.get('/stats/summary', optionalAuth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: 'confirmed' });

    const stats = {
      totalTransactions: transactions.length,
      totalAmount: 0,
      byType: {},
      byStatus: {}
    };

    transactions.forEach(tx => {
      stats.totalAmount += tx.valueInEth;

      if (!stats.byType[tx.type]) {
        stats.byType[tx.type] = 0;
      }
      stats.byType[tx.type] += 1;

      if (!stats.byStatus[tx.status]) {
        stats.byStatus[tx.status] = 0;
      }
      stats.byStatus[tx.status] += 1;
    });

    res.json(stats);
  } catch (error) {
    console.error('Error fetching transaction stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats', message: error.message });
  }
});

const getExplorerUrl = (network, transactionHash) => {
  const explorers = {
    ethereum: `https://etherscan.io/tx/${transactionHash}`,
    polygon: `https://polygonscan.com/tx/${transactionHash}`,
    sepolia: `https://sepolia.etherscan.io/tx/${transactionHash}`,
    mumbai: `https://mumbai.polygonscan.com/tx/${transactionHash}`
  };

  return explorers[network] || `https://etherscan.io/tx/${transactionHash}`;
};

export default router;
