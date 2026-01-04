import express from 'express';
import {
  getFundTrackingData,
  getFundStatus,
  getAnalytics,
  getMonthlyBreakdown
} from '../services/fundTrackingService.js';
import { verifyToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/fund-tracking/:ngoAddress
 * @desc    Get real-time fund tracking data for an NGO
 * @access  Public
 */
router.get('/:ngoAddress', optionalAuth, async (req, res) => {
  try {
    const { ngoAddress } = req.params;
    const data = await getFundTrackingData(ngoAddress);
    
    if (data.error) {
      return res.status(404).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching fund tracking:', error);
    res.status(500).json({ error: 'Failed to fetch fund tracking data', message: error.message });
  }
});

/**
 * @route   GET /api/fund-tracking/status/:ngoAddress
 * @desc    Get fund status (locked/released/frozen)
 * @access  Public
 */
router.get('/status/:ngoAddress', optionalAuth, async (req, res) => {
  try {
    const { ngoAddress } = req.params;
    // This would call the blockchain to get latest contract stats
    const fundStatus = await getFundStatus(null); // You'd fetch actual contract stats here
    
    res.json(fundStatus);
  } catch (error) {
    console.error('Error fetching fund status:', error);
    res.status(500).json({ error: 'Failed to fetch fund status', message: error.message });
  }
});

/**
 * @route   GET /api/analytics
 * @desc    Get analytics data for funds and performance
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { ngoAddress, startDate, endDate } = req.query;
    const analytics = await getAnalytics(ngoAddress);
    
    if (analytics.error) {
      return res.status(404).json(analytics);
    }

    // Filter by date range if provided
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      if (analytics.analyticsData?.monthlyMilestones) {
        analytics.analyticsData.monthlyMilestones = analytics.analyticsData.monthlyMilestones.filter(m => {
          const monthDate = new Date(m.month);
          if (start && monthDate < start) return false;
          if (end && monthDate > end) return false;
          return true;
        });
      }
    }

    res.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics', message: error.message });
  }
});

export default router;
