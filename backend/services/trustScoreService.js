import NGO from '../models/NGO.js';
import Milestone from '../models/Milestone.js';
import Transaction from '../models/Transaction.js';

/**
 * Calculate trust score for an NGO based on:
 * - Milestone completion rate (40%)
 * - Expense approval success rate (40%)
 * - Verified transaction history (20%)
 */
export const calculateTrustScore = async (ngoId) => {
  try {
    const ngo = await NGO.findById(ngoId);
    if (!ngo) return 0;

    // Get all milestones for this NGO
    const milestones = await Milestone.find({ ngoId });
    const totalMilestones = milestones.length;

    if (totalMilestones === 0) {
      return 100; // New NGO gets full trust
    }

    // 1. Milestone Completion Rate (40%)
    const approvedMilestones = milestones.filter(m => m.status === 'approved').length;
    const completionRate = (approvedMilestones / totalMilestones) * 100;
    const completionScore = (completionRate / 100) * 40;

    // 2. Expense Approval Success Rate (40%)
    const rejectedMilestones = milestones.filter(m => m.status === 'rejected').length;
    const approvalSuccessRate = ((totalMilestones - rejectedMilestones) / totalMilestones) * 100;
    const approvalScore = (approvalSuccessRate / 100) * 40;

    // 3. Verified Transaction History (20%)
    const transactions = await Transaction.find({
      to: ngo.walletAddress.toLowerCase(),
      type: { $in: ['funds_released', 'donation'] },
      status: 'confirmed'
    });
    const verifiedTransactions = transactions.length;
    const transactionScore = Math.min((verifiedTransactions / 10) * 20, 20); // Max 20 points

    // Calculate final score
    const trustScore = Math.round(completionScore + approvalScore + transactionScore);

    // Update NGO with new trust score
    ngo.trustScore = Math.max(0, Math.min(100, trustScore));
    await ngo.save();

    return {
      trustScore: ngo.trustScore,
      breakdown: {
        completionRate: Math.round(completionRate),
        completionScore: Math.round(completionScore),
        approvalSuccessRate: Math.round(approvalSuccessRate),
        approvalScore: Math.round(approvalScore),
        verifiedTransactions,
        transactionScore: Math.round(transactionScore),
        totalMilestones,
        approvedMilestones,
        rejectedMilestones
      }
    };
  } catch (error) {
    console.error('Error calculating trust score:', error);
    return { trustScore: 0, breakdown: {} };
  }
};

export const getTrustScoreBreakdown = async (ngoId) => {
  try {
    const ngo = await NGO.findById(ngoId);
    if (!ngo) return null;

    const milestones = await Milestone.find({ ngoId });
    const totalMilestones = milestones.length;

    if (totalMilestones === 0) {
      return {
        ngoName: ngo.name,
        trustScore: 100,
        status: 'new',
        breakdown: {
          completionRate: 0,
          completionScore: 0,
          approvalSuccessRate: 0,
          approvalScore: 0,
          verifiedTransactions: 0,
          transactionScore: 0,
          totalMilestones: 0,
          approvedMilestones: 0,
          rejectedMilestones: 0
        }
      };
    }

    const approvedMilestones = milestones.filter(m => m.status === 'approved').length;
    const rejectedMilestones = milestones.filter(m => m.status === 'rejected').length;
    const completionRate = (approvedMilestones / totalMilestones) * 100;
    const approvalSuccessRate = ((totalMilestones - rejectedMilestones) / totalMilestones) * 100;

    const transactions = await Transaction.find({
      to: ngo.walletAddress.toLowerCase(),
      type: { $in: ['funds_released', 'donation'] },
      status: 'confirmed'
    });

    const completionScore = (completionRate / 100) * 40;
    const approvalScore = (approvalSuccessRate / 100) * 40;
    const transactionScore = Math.min((transactions.length / 10) * 20, 20);

    return {
      ngoName: ngo.name,
      trustScore: ngo.trustScore,
      status: getTrustStatus(ngo.trustScore),
      breakdown: {
        completionRate: Math.round(completionRate),
        completionScore: Math.round(completionScore),
        approvalSuccessRate: Math.round(approvalSuccessRate),
        approvalScore: Math.round(approvalScore),
        verifiedTransactions: transactions.length,
        transactionScore: Math.round(transactionScore),
        totalMilestones,
        approvedMilestones,
        rejectedMilestones
      }
    };
  } catch (error) {
    console.error('Error getting trust score breakdown:', error);
    return null;
  }
};

export const getTrustStatus = (score) => {
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'good';
  if (score >= 60) return 'fair';
  if (score >= 40) return 'poor';
  return 'critical';
};

export const getTrustColor = (score) => {
  if (score >= 90) return '#10b981'; // green
  if (score >= 75) return '#3b82f6'; // blue
  if (score >= 60) return '#f59e0b'; // amber
  if (score >= 40) return '#ef4444'; // red
  return '#7f1d1d'; // dark red
};

export const recalculateAllTrustScores = async () => {
  try {
    const ngos = await NGO.find();
    const results = [];

    for (const ngo of ngos) {
      const result = await calculateTrustScore(ngo._id);
      results.push({
        ngoName: ngo.name,
        trustScore: result.trustScore
      });
    }

    console.log('✅ All trust scores recalculated');
    return results;
  } catch (error) {
    console.error('Error recalculating trust scores:', error);
    return [];
  }
};
