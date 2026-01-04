import Milestone from '../models/Milestone.js';
import NGO from '../models/NGO.js';
import Transaction from '../models/Transaction.js';
import { ethers } from 'ethers';

/**
 * Get real-time fund tracking data for an NGO
 */
export const getFundTrackingData = async (ngoAddress) => {
  try {
    const ngo = await NGO.findOne({ walletAddress: ngoAddress.toLowerCase() });
    if (!ngo) {
      return { error: 'NGO not found' };
    }

    // Get all transactions for this NGO
    const donationTransactions = await Transaction.find({
      to: ngoAddress.toLowerCase(),
      type: 'donation',
      status: 'confirmed'
    });

    const fundReleasedTransactions = await Transaction.find({
      to: ngoAddress.toLowerCase(),
      type: 'funds_released',
      status: 'confirmed'
    });

    // Calculate fund metrics
    const totalRaised = donationTransactions.reduce((sum, t) => sum + parseFloat(t.valueInEth || 0), 0);
    const totalSpent = ngo.totalReleased || 0;
    const totalFrozen = ngo.totalFrozen || 0;
    const remainingBalance = totalRaised - totalSpent - totalFrozen;

    // Get milestones with progress
    const milestones = await Milestone.find({ ngoId: ngo._id })
      .select('id amount status description createdAt verifiedAt ipfsHash')
      .sort({ createdAt: -1 });

    const pendingMilestones = milestones.filter(m => m.status === 'pending');
    const approvedMilestones = milestones.filter(m => m.status === 'approved');
    const completedMilestones = milestones.filter(m => m.status === 'completed');

    // Calculate progress percentage
    const totalMilestoneAmount = milestones.reduce((sum, m) => sum + (m.amount || 0), 0);
    const completedAmount = completedMilestones.reduce((sum, m) => sum + (m.amount || 0), 0);
    const completionPercentage = totalMilestoneAmount > 0 
      ? Math.round((completedAmount / totalMilestoneAmount) * 100) 
      : 0;

    // Get recent transactions
    const recentTransactions = await Transaction.find({
      $or: [
        { to: ngoAddress.toLowerCase() },
        { from: ngoAddress.toLowerCase() }
      ]
    })
      .sort({ timestamp: -1 })
      .limit(20);

    return {
      ngoName: ngo.name,
      walletAddress: ngo.walletAddress,
      funds: {
        totalRaised,
        totalSpent,
        totalFrozen,
        remainingBalance: Math.max(0, remainingBalance)
      },
      milestones: {
        total: milestones.length,
        pending: pendingMilestones.length,
        approved: approvedMilestones.length,
        completed: completedMilestones.length,
        completionPercentage,
        pendingAmount: pendingMilestones.reduce((sum, m) => sum + (m.amount || 0), 0),
        approvedAmount: approvedMilestones.reduce((sum, m) => sum + (m.amount || 0), 0),
        completedAmount
      },
      timeline: {
        oldest: milestones.length > 0 ? milestones[milestones.length - 1].createdAt : null,
        latest: milestones.length > 0 ? milestones[0].createdAt : null,
        monthlyBreakdown: await getMonthlyBreakdown(ngo._id)
      },
      recentTransactions: recentTransactions.map(t => ({
        id: t._id,
        type: t.type,
        amount: t.valueInEth,
        from: t.from,
        to: t.to,
        timestamp: t.timestamp,
        transactionHash: t.transactionHash
      }))
    };
  } catch (error) {
    console.error('Error getting fund tracking data:', error);
    return { error: error.message };
  }
};

/**
 * Get monthly breakdown of funds
 */
export const getMonthlyBreakdown = async (ngoId) => {
  try {
    const milestones = await Milestone.find({ ngoId }).sort({ createdAt: 1 });
    
    const breakdown = {};
    milestones.forEach(m => {
      const monthKey = new Date(m.createdAt).toISOString().slice(0, 7); // YYYY-MM
      if (!breakdown[monthKey]) {
        breakdown[monthKey] = { created: 0, completed: 0, rejected: 0 };
      }
      
      breakdown[monthKey].created += m.amount || 0;
      if (m.status === 'approved' || m.status === 'completed') breakdown[monthKey].completed += m.amount || 0;
      if (m.status === 'rejected') breakdown[monthKey].rejected += m.amount || 0;
    });

    return breakdown;
  } catch (error) {
    console.error('Error calculating monthly breakdown:', error);
    return {};
  }
};

/**
 * Get fund status (locked/released/frozen) from contract
 */
export const getFundStatus = async (contractStats) => {
  if (!contractStats) {
    return {
      totalInContract: 0,
      locked: 0,
      released: 0,
      frozen: 0,
      status: 'unknown'
    };
  }

  const released = parseFloat(contractStats.totalReleased || 0);
  const frozen = parseFloat(contractStats.totalFrozen || 0);
  const total = parseFloat(contractStats.contractBalance || 0);
  const locked = total - released - frozen;

  return {
    totalInContract: total,
    locked: Math.max(0, locked),
    released,
    frozen,
    status: frozen > 0 ? 'frozen' : (released > 0 ? 'released' : 'locked')
  };
};

/**
 * Get analytics for a specific NGO
 */
export const getAnalytics = async (ngoAddress) => {
  try {
    const trackingData = await getFundTrackingData(ngoAddress);
    if (trackingData.error) {
      return trackingData;
    }

    const milestones = await Milestone.find({
      ngoId: trackingData.ngoName ? (await NGO.findOne({ walletAddress: ngoAddress.toLowerCase() }))._id : null
    });

    // Calculate metrics over time
    const monthlyData = [];
    const months = new Map();

    milestones.forEach(m => {
      const monthKey = new Date(m.createdAt).toISOString().slice(0, 7);
      if (!months.has(monthKey)) {
        months.set(monthKey, {
          month: monthKey,
          created: 0,
          completed: 0,
          rejected: 0,
          pending: 0
        });
      }
      
      const month = months.get(monthKey);
      month.created += m.amount || 0;
      
      if (m.status === 'approved') month.completed += m.amount || 0;
      else if (m.status === 'rejected') month.rejected += m.amount || 0;
      else if (m.status === 'pending') month.pending += m.amount || 0;
    });

    monthlyData.push(...months.values());

    return {
      ...trackingData,
      analyticsData: {
        monthlyMilestones: monthlyData,
        expenseDistribution: getExpenseDistribution(milestones),
        performanceMetrics: calculatePerformanceMetrics(milestones)
      }
    };
  } catch (error) {
    console.error('Error getting analytics:', error);
    return { error: error.message };
  }
};

/**
 * Get expense distribution breakdown
 */
const getExpenseDistribution = (milestones) => {
  const distribution = {};
  
  milestones.forEach(m => {
    const status = m.status || 'unknown';
    if (!distribution[status]) {
      distribution[status] = 0;
    }
    distribution[status] += m.amount || 0;
  });

  return distribution;
};

/**
 * Calculate performance metrics
 */
const calculatePerformanceMetrics = (milestones) => {
  const total = milestones.length || 1;
  const approved = milestones.filter(m => m.status === 'approved').length;
  const rejected = milestones.filter(m => m.status === 'rejected').length;
  const pending = milestones.filter(m => m.status === 'pending').length;

  return {
    approvalRate: Math.round((approved / total) * 100),
    rejectionRate: Math.round((rejected / total) * 100),
    pendingRate: Math.round((pending / total) * 100),
    averageTimeToApproval: calculateAverageApprovalTime(milestones)
  };
};

/**
 * Calculate average time from creation to approval
 */
const calculateAverageApprovalTime = (milestones) => {
  const approvedMilestones = milestones.filter(m => m.status === 'approved' && m.verifiedAt);
  
  if (approvedMilestones.length === 0) return 0;

  const totalTime = approvedMilestones.reduce((sum, m) => {
    const time = new Date(m.verifiedAt) - new Date(m.createdAt);
    return sum + time;
  }, 0);

  const averageMs = totalTime / approvedMilestones.length;
  return Math.ceil(averageMs / (1000 * 60 * 60 * 24)); // Convert to days
};
