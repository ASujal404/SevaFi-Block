import express from 'express';
import NGO from '../models/NGO.js';
import { calculateTrustScore, getTrustScoreBreakdown, recalculateAllTrustScores } from '../services/trustScoreService.js';
import { verifyToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/trust-scores
 * @desc    Get trust scores for all NGOs
 * @access  Public
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const ngos = await NGO.find().sort({ trustScore: -1 });

    const trustScores = ngos.map(ngo => ({
      ngoId: ngo._id,
      ngoName: ngo.name,
      walletAddress: ngo.walletAddress,
      trustScore: ngo.trustScore,
      status: getTrustStatus(ngo.trustScore),
      color: getTrustColor(ngo.trustScore),
      totalMilestones: ngo.milestonesCount,
      approvedMilestones: ngo.approvedMilestones,
      rejectedMilestones: ngo.rejectedMilestones
    }));

    res.json({ trustScores, total: trustScores.length });
  } catch (error) {
    console.error('Error fetching trust scores:', error);
    res.status(500).json({ error: 'Failed to fetch trust scores', message: error.message });
  }
});

/**
 * @route   GET /api/trust-scores/:ngoId
 * @desc    Get detailed trust score breakdown for an NGO
 * @access  Public
 */
router.get('/:ngoId', optionalAuth, async (req, res) => {
  try {
    const { ngoId } = req.params;
    const breakdown = await getTrustScoreBreakdown(ngoId);

    if (!breakdown) {
      return res.status(404).json({ error: 'NGO not found' });
    }

    res.json(breakdown);
  } catch (error) {
    console.error('Error fetching trust score breakdown:', error);
    res.status(500).json({ error: 'Failed to fetch breakdown', message: error.message });
  }
});

/**
 * @route   POST /api/trust-scores/:ngoId/recalculate
 * @desc    Recalculate trust score for an NGO
 * @access  Private (Admin/Validator)
 */
router.post('/:ngoId/recalculate', verifyToken, async (req, res) => {
  try {
    const { ngoId } = req.params;
    const result = await calculateTrustScore(ngoId);

    res.json({
      message: 'Trust score recalculated successfully',
      ...result
    });
  } catch (error) {
    console.error('Error recalculating trust score:', error);
    res.status(500).json({ error: 'Failed to recalculate trust score', message: error.message });
  }
});

/**
 * @route   POST /api/trust-scores/recalculate-all
 * @desc    Recalculate trust scores for all NGOs
 * @access  Private (Admin)
 */
router.post('/recalculate-all', verifyToken, async (req, res) => {
  try {
    const results = await recalculateAllTrustScores();

    res.json({
      message: 'All trust scores recalculated successfully',
      results,
      total: results.length
    });
  } catch (error) {
    console.error('Error recalculating all trust scores:', error);
    res.status(500).json({ error: 'Failed to recalculate trust scores', message: error.message });
  }
});

/**
 * @route   GET /api/trust-scores/stats/distribution
 * @desc    Get distribution of trust scores
 * @access  Public
 */
router.get('/stats/distribution', optionalAuth, async (req, res) => {
  try {
    const ngos = await NGO.find();

    const distribution = {
      excellent: 0,
      good: 0,
      fair: 0,
      poor: 0,
      critical: 0
    };

    ngos.forEach(ngo => {
      const status = getTrustStatus(ngo.trustScore);
      distribution[status] += 1;
    });

    res.json(distribution);
  } catch (error) {
    console.error('Error fetching trust score distribution:', error);
    res.status(500).json({ error: 'Failed to fetch distribution', message: error.message });
  }
});

const getTrustStatus = (score) => {
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'good';
  if (score >= 60) return 'fair';
  if (score >= 40) return 'poor';
  return 'critical';
};

const getTrustColor = (score) => {
  if (score >= 90) return '#10b981';
  if (score >= 75) return '#3b82f6';
  if (score >= 60) return '#f59e0b';
  if (score >= 40) return '#ef4444';
  return '#7f1d1d';
};

export default router;
