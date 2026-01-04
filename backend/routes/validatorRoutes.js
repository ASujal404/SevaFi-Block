import express from 'express';
import Milestone from '../models/Milestone.js';
import NGO from '../models/NGO.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/validator/pending-verifications
 * @desc    Get all pending milestone verifications
 * @access  Private (Validator)
 */
router.get('/pending-verifications', verifyToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const query = { status: 'pending' };
    const total = await Milestone.countDocuments(query);

    const milestones = await Milestone.find(query)
      .populate('ngoId', 'name walletAddress trustScore')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    res.json({
      milestones,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: parseInt(offset) + parseInt(limit) < total
    });
  } catch (error) {
    console.error('Error fetching pending verifications:', error);
    res.status(500).json({ error: 'Failed to fetch verifications', message: error.message });
  }
});

/**
 * @route   GET /api/validator/pending-verifications/:milestoneId
 * @desc    Get specific pending milestone with full details
 * @access  Private (Validator)
 */
router.get('/pending-verifications/:milestoneId', verifyToken, async (req, res) => {
  try {
    const { milestoneId } = req.params;

    const milestone = await Milestone.findById(milestoneId)
      .populate('ngoId', 'name walletAddress trustScore totalDonations totalReleased');

    if (!milestone) {
      return res.status(404).json({ error: 'Milestone not found' });
    }

    if (milestone.status !== 'pending') {
      return res.status(400).json({ error: 'Milestone is not pending verification' });
    }

    // Get IPFS file info if available
    let ipfsInfo = null;
    if (milestone.ipfsHash) {
      ipfsInfo = {
        hash: milestone.ipfsHash,
        gateway: `https://gateway.pinata.cloud/ipfs/${milestone.ipfsHash}`,
        pinataGateway: `https://coffee-necessary-lungfish-620.mypinata.cloud/ipfs/${milestone.ipfsHash}`
      };
    }

    res.json({
      ...milestone.toObject(),
      ipfsInfo
    });
  } catch (error) {
    console.error('Error fetching milestone details:', error);
    res.status(500).json({ error: 'Failed to fetch milestone', message: error.message });
  }
});

/**
 * @route   POST /api/validator/approve-milestone/:milestoneId
 * @desc    Approve a milestone and release funds
 * @access  Private (Validator)
 */
router.post('/approve-milestone/:milestoneId', verifyToken, async (req, res) => {
  try {
    const { milestoneId } = req.params;
    const { transactionHash, blockNumber } = req.body;

    const milestone = await Milestone.findById(milestoneId);
    if (!milestone) {
      return res.status(404).json({ error: 'Milestone not found' });
    }

    if (milestone.status !== 'pending') {
      return res.status(400).json({ error: 'Milestone is not pending' });
    }

    // Update milestone
    milestone.status = 'approved';
    milestone.validatorAddress = req.user.email || req.user.uid;
    milestone.verifiedAt = new Date();
    milestone.transactionHash = transactionHash || '';
    milestone.blockNumber = blockNumber || null;
    await milestone.save();

    // Update NGO stats
    const ngo = await NGO.findById(milestone.ngoId);
    if (ngo) {
      ngo.approvedMilestones += 1;
      ngo.totalReleased += milestone.amount;
      await ngo.save();
    }

    res.json({
      message: 'Milestone approved successfully',
      milestone
    });
  } catch (error) {
    console.error('Error approving milestone:', error);
    res.status(500).json({ error: 'Failed to approve milestone', message: error.message });
  }
});

/**
 * @route   POST /api/validator/reject-milestone/:milestoneId
 * @desc    Reject a milestone and freeze funds
 * @access  Private (Validator)
 */
router.post('/reject-milestone/:milestoneId', verifyToken, async (req, res) => {
  try {
    const { milestoneId } = req.params;
    const { reason, transactionHash, blockNumber } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const milestone = await Milestone.findById(milestoneId);
    if (!milestone) {
      return res.status(404).json({ error: 'Milestone not found' });
    }

    if (milestone.status !== 'pending') {
      return res.status(400).json({ error: 'Milestone is not pending' });
    }

    // Update milestone
    milestone.status = 'rejected';
    milestone.validatorAddress = req.user.email || req.user.uid;
    milestone.rejectionReason = reason;
    milestone.verifiedAt = new Date();
    milestone.transactionHash = transactionHash || '';
    milestone.blockNumber = blockNumber || null;
    await milestone.save();

    // Update NGO stats
    const ngo = await NGO.findById(milestone.ngoId);
    if (ngo) {
      ngo.rejectedMilestones += 1;
      ngo.totalFrozen += milestone.amount;
      await ngo.save();
    }

    res.json({
      message: 'Milestone rejected successfully',
      milestone
    });
  } catch (error) {
    console.error('Error rejecting milestone:', error);
    res.status(500).json({ error: 'Failed to reject milestone', message: error.message });
  }
});

/**
 * @route   GET /api/validator/verification-history
 * @desc    Get validator's verification history
 * @access  Private (Validator)
 */
router.get('/verification-history', verifyToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    const validatorId = req.user.email || req.user.uid;

    const query = {
      validatorAddress: validatorId,
      status: { $in: ['approved', 'rejected'] }
    };

    const total = await Milestone.countDocuments(query);
    const milestones = await Milestone.find(query)
      .populate('ngoId', 'name walletAddress')
      .sort({ verifiedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    res.json({
      milestones,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: parseInt(offset) + parseInt(limit) < total
    });
  } catch (error) {
    console.error('Error fetching verification history:', error);
    res.status(500).json({ error: 'Failed to fetch history', message: error.message });
  }
});

/**
 * @route   GET /api/validator/stats
 * @desc    Get validator statistics
 * @access  Private (Validator)
 */
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const validatorId = req.user.email || req.user.uid;

    const pending = await Milestone.countDocuments({ status: 'pending' });
    const approved = await Milestone.countDocuments({
      validatorAddress: validatorId,
      status: 'approved'
    });
    const rejected = await Milestone.countDocuments({
      validatorAddress: validatorId,
      status: 'rejected'
    });

    const approvedMilestones = await Milestone.find({
      validatorAddress: validatorId,
      status: 'approved'
    });
    const totalApprovedAmount = approvedMilestones.reduce((sum, m) => sum + m.amount, 0);

    res.json({
      pendingVerifications: pending,
      totalApproved: approved,
      totalRejected: rejected,
      totalApprovedAmount,
      approvalRate: approved + rejected > 0 ? Math.round((approved / (approved + rejected)) * 100) : 0
    });
  } catch (error) {
    console.error('Error fetching validator stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats', message: error.message });
  }
});

export default router;
