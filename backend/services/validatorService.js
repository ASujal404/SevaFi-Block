import Milestone from '../models/Milestone.js';
import NGO from '../models/NGO.js';
import Transaction from '../models/Transaction.js';
import { ethers } from 'ethers';

/**
 * Get all pending expense verifications for validators
 */
export const getPendingVerifications = async (limit = 50, offset = 0) => {
  try {
    const pendingMilestones = await Milestone.find({ status: 'pending' })
      .populate('ngoId', 'name walletAddress')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);

    const total = await Milestone.countDocuments({ status: 'pending' });

    return {
      verifications: pendingMilestones.map(m => ({
        id: m._id,
        milestoneId: m.milestoneId,
        ngoName: m.ngoId?.name || 'Unknown NGO',
        ngoAddress: m.ngoId?.walletAddress || '',
        amount: m.amount,
        description: m.description,
        ipfsHash: m.ipfsHash,
        createdAt: m.createdAt,
        timeWaiting: getTimeWaiting(m.createdAt),
        status: m.status
      })),
      total,
      limit,
      offset,
      hasMore: offset + limit < total
    };
  } catch (error) {
    console.error('Error getting pending verifications:', error);
    return { error: error.message, verifications: [] };
  }
};

/**
 * Get IPFS proof for a milestone
 */
export const getIPFSProof = async (ipfsHash) => {
  try {
    // In a real implementation, this would fetch from IPFS
    // For now, return a placeholder structure
    return {
      ipfsHash,
      url: `https://ipfs.io/ipfs/${ipfsHash}`,
      previewUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      type: 'image/jpeg', // Could be determined from actual IPFS data
      size: 0 // Would be actual size from IPFS
    };
  } catch (error) {
    console.error('Error getting IPFS proof:', error);
    return { error: error.message };
  }
};

/**
 * Approve an expense milestone and trigger fund release
 */
export const approveMilestoneExpense = async (milestoneId, validatorAddress, transactionHash) => {
  try {
    const milestone = await Milestone.findById(milestoneId);
    
    if (!milestone) {
      return { error: 'Milestone not found' };
    }

    if (milestone.status !== 'pending') {
      return { error: 'Milestone is not in pending status' };
    }

    // Update milestone status
    milestone.status = 'approved';
    milestone.validatorAddress = validatorAddress.toLowerCase();
    milestone.verifiedAt = new Date();
    milestone.approvalTransactionHash = transactionHash;
    await milestone.save();

    // Create transaction record
    const transaction = new Transaction({
      transactionHash,
      blockNumber: 0,
      from: 'validator',
      to: milestone.ngoId.walletAddress?.toLowerCase() || '',
      value: ethers.parseEther(milestone.amount.toString()).toString(),
      valueInEth: milestone.amount,
      type: 'funds_released',
      timestamp: new Date(),
      status: 'confirmed',
      description: `Milestone ${milestone.milestoneId} approved and funds released`
    });

    await transaction.save();

    // Update NGO statistics
    const ngo = await NGO.findById(milestone.ngoId);
    if (ngo) {
      ngo.approvedMilestones = (ngo.approvedMilestones || 0) + 1;
      ngo.totalReleased = (ngo.totalReleased || 0) + milestone.amount;
      await ngo.save();
    }

    return {
      success: true,
      milestone: {
        id: milestone._id,
        status: milestone.status,
        approvedAt: milestone.verifiedAt,
        transactionHash
      },
      message: `Milestone approved. Funds released to ${milestone.ngoId.walletAddress}`
    };
  } catch (error) {
    console.error('Error approving milestone:', error);
    return { error: error.message };
  }
};

/**
 * Reject an expense milestone with reason
 */
export const rejectMilestoneExpense = async (milestoneId, validatorAddress, reason, transactionHash) => {
  try {
    const milestone = await Milestone.findById(milestoneId);
    
    if (!milestone) {
      return { error: 'Milestone not found' };
    }

    if (milestone.status !== 'pending') {
      return { error: 'Milestone is not in pending status' };
    }

    // Update milestone status
    milestone.status = 'rejected';
    milestone.validatorAddress = validatorAddress.toLowerCase();
    milestone.verifiedAt = new Date();
    milestone.rejectionReason = reason;
    milestone.rejectionTransactionHash = transactionHash;
    await milestone.save();

    // Create rejection transaction record
    const transaction = new Transaction({
      transactionHash,
      blockNumber: 0,
      from: 'validator',
      to: milestone.ngoId.walletAddress?.toLowerCase() || '',
      value: ethers.parseEther(milestone.amount.toString()).toString(),
      valueInEth: milestone.amount,
      type: 'milestone_rejected',
      timestamp: new Date(),
      status: 'confirmed',
      description: `Milestone ${milestone.milestoneId} rejected. Reason: ${reason}`
    });

    await transaction.save();

    // Update NGO statistics
    const ngo = await NGO.findById(milestone.ngoId);
    if (ngo) {
      ngo.rejectedMilestones = (ngo.rejectedMilestones || 0) + 1;
      ngo.totalFrozen = (ngo.totalFrozen || 0) + milestone.amount;
      await ngo.save();
    }

    return {
      success: true,
      milestone: {
        id: milestone._id,
        status: milestone.status,
        rejectedAt: milestone.verifiedAt,
        reason: milestone.rejectionReason,
        transactionHash
      },
      message: `Milestone rejected. Funds frozen: ${milestone.amount} ETH`
    };
  } catch (error) {
    console.error('Error rejecting milestone:', error);
    return { error: error.message };
  }
};

/**
 * Get validator statistics
 */
export const getValidatorStats = async (validatorAddress) => {
  try {
    const approveddMilestones = await Milestone.countDocuments({
      validatorAddress: validatorAddress.toLowerCase(),
      status: 'approved'
    });

    const rejectedMilestones = await Milestone.countDocuments({
      validatorAddress: validatorAddress.toLowerCase(),
      status: 'rejected'
    });

    const totalVerified = approveddMilestones + rejectedMilestones;
    const approvalRate = totalVerified > 0 
      ? Math.round((approveddMilestones / totalVerified) * 100) 
      : 0;

    const pendingCount = await Milestone.countDocuments({ status: 'pending' });

    // Get total funds managed
    const approvedMilestones = await Milestone.find({
      validatorAddress: validatorAddress.toLowerCase(),
      status: 'approved'
    });

    const totalFundsApproved = approvedMilestones.reduce((sum, m) => sum + (m.amount || 0), 0);

    return {
      pendingVerifications: pendingCount,
      totalApproved: approveddMilestones,
      totalRejected: rejectedMilestones,
      approvalRate,
      totalFundsManaged: totalFundsApproved,
      averageApprovalTime: calculateAverageApprovalTime(approvedMilestones),
      performance: {
        rating: getValidatorRating(approvalRate, approveddMilestones),
        trend: 'stable'
      }
    };
  } catch (error) {
    console.error('Error getting validator stats:', error);
    return { error: error.message };
  }
};

/**
 * Get validator performance rating
 */
const getValidatorRating = (approvalRate, approvedCount) => {
  // Rating based on approval rate and volume
  if (approvedCount >= 50 && approvalRate >= 80) return 'Excellent';
  if (approvedCount >= 30 && approvalRate >= 70) return 'Good';
  if (approvedCount >= 10 && approvalRate >= 60) return 'Fair';
  return 'New';
};

/**
 * Calculate average approval time
 */
const calculateAverageApprovalTime = (approvedMilestones) => {
  if (approvedMilestones.length === 0) return 0;

  const totalTime = approvedMilestones.reduce((sum, m) => {
    if (m.verifiedAt && m.createdAt) {
      const time = new Date(m.verifiedAt) - new Date(m.createdAt);
      return sum + time;
    }
    return sum;
  }, 0);

  const averageMs = totalTime / approvedMilestones.length;
  return Math.ceil(averageMs / (1000 * 60 * 60)); // Convert to hours
};

/**
 * Get time waiting for verification
 */
const getTimeWaiting = (createdAt) => {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMs = now - created;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (diffDays > 0) {
    return `${diffDays}d ${diffHours}h`;
  }
  return `${diffHours}h`;
};

/**
 * Search verifications with filters
 */
export const searchVerifications = async (filters) => {
  try {
    const query = { status: 'pending' };

    if (filters.ngoAddress) {
      query['ngoId.walletAddress'] = filters.ngoAddress.toLowerCase();
    }

    if (filters.minAmount) {
      query.amount = { $gte: filters.minAmount };
    }

    if (filters.maxAmount) {
      query.amount = query.amount || {};
      query.amount.$lte = filters.maxAmount;
    }

    if (filters.daysWaiting) {
      const daysAgo = new Date(Date.now() - filters.daysWaiting * 24 * 60 * 60 * 1000);
      query.createdAt = { $lte: daysAgo };
    }

    const results = await Milestone.find(query)
      .populate('ngoId', 'name walletAddress')
      .sort({ createdAt: -1 })
      .limit(filters.limit || 50);

    return results;
  } catch (error) {
    console.error('Error searching verifications:', error);
    return [];
  }
};
