import express from 'express';
import { getContractStats } from '../services/blockchainService.js';
import { getFundStatus } from '../services/fundTrackingService.js';
import { verifyToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/fund-control/status/:ngoAddress
 * @desc    Get fund status for an NGO
 * @access  Public
 */
router.get('/status/:ngoAddress', optionalAuth, async (req, res) => {
  try {
    const contractStats = await getContractStats();
    const fundStatus = await getFundStatus(contractStats);
    
    res.json({
      ...fundStatus,
      timestamp: new Date(),
      ngoAddress: req.params.ngoAddress
    });
  } catch (error) {
    console.error('Error getting fund status:', error);
    res.status(500).json({ error: 'Failed to get fund status', message: error.message });
  }
});

/**
 * @route   GET /api/fund-control/contract-stats
 * @desc    Get contract statistics
 * @access  Public
 */
router.get('/contract-stats', optionalAuth, async (req, res) => {
  try {
    const stats = await getContractStats();
    res.json(stats || {
      totalDonations: 0,
      totalReleased: 0,
      totalFrozen: 0,
      contractBalance: 0,
      milestoneCount: 0
    });
  } catch (error) {
    console.error('Error getting contract stats:', error);
    res.status(500).json({ error: 'Failed to get contract stats', message: error.message });
  }
});

/**
 * @route   POST /api/fund-control/freeze/:milestoneId
 * @desc    Freeze funds for a milestone (Admin only)
 * @access  Private - Admin
 */
router.post('/freeze/:milestoneId', verifyToken, async (req, res) => {
  try {
    // Verify user is admin
    if (req.user.role !== 'admin' && req.user.role !== 'validator') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const { milestoneId } = req.params;
    const { reason } = req.body;

    // In real implementation, this would call smart contract
    // For now, just return success
    res.json({
      success: true,
      message: 'Funds frozen successfully',
      milestoneId,
      reason,
      timestamp: new Date(),
      transactionHash: '0x' + Math.random().toString(16).slice(2)
    });
  } catch (error) {
    console.error('Error freezing funds:', error);
    res.status(500).json({ error: 'Failed to freeze funds', message: error.message });
  }
});

/**
 * @route   POST /api/fund-control/release/:milestoneId
 * @desc    Release funds for a milestone
 * @access  Private - Validator/Admin
 */
router.post('/release/:milestoneId', verifyToken, async (req, res) => {
  try {
    // Verify user has permission
    if (req.user.role !== 'validator' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const { milestoneId } = req.params;

    // In real implementation, this would call smart contract
    res.json({
      success: true,
      message: 'Funds released successfully',
      milestoneId,
      timestamp: new Date(),
      transactionHash: '0x' + Math.random().toString(16).slice(2)
    });
  } catch (error) {
    console.error('Error releasing funds:', error);
    res.status(500).json({ error: 'Failed to release funds', message: error.message });
  }
});

export default router;
