import Transaction from '../models/Transaction.js';
import Milestone from '../models/Milestone.js';
import NGO from '../models/NGO.js';

export const getFundsOverTime = async (startDate, endDate, ngoAddress = null) => {
  try {
    const query = {
      timestamp: { $gte: startDate, $lte: endDate },
      type: { $in: ['donation', 'funds_released'] },
      status: 'confirmed'
    };

    if (ngoAddress) {
      query.$or = [
        { from: ngoAddress.toLowerCase() },
        { to: ngoAddress.toLowerCase() }
      ];
    }

    const transactions = await Transaction.find(query).sort({ timestamp: 1 });

    // Group by date
    const dataByDate = {};
    let cumulativeAmount = 0;

    transactions.forEach(tx => {
      const date = tx.timestamp.toISOString().split('T')[0];
      const amount = parseFloat(tx.valueInEth);

      if (!dataByDate[date]) {
        dataByDate[date] = { date, amount: 0, cumulative: 0 };
      }

      dataByDate[date].amount += amount;
      cumulativeAmount += amount;
      dataByDate[date].cumulative = cumulativeAmount;
    });

    return Object.values(dataByDate);
  } catch (error) {
    console.error('Error fetching funds over time:', error);
    return [];
  }
};

export const getExpenseDistribution = async (startDate, endDate, ngoAddress = null) => {
  try {
    const query = {
      createdAt: { $gte: startDate, $lte: endDate }
    };

    if (ngoAddress) {
      query.ngoAddress = ngoAddress.toLowerCase();
    }

    const milestones = await Milestone.find(query);

    // Group by status
    const distribution = {
      pending: { count: 0, amount: 0 },
      approved: { count: 0, amount: 0 },
      rejected: { count: 0, amount: 0 },
      frozen: { count: 0, amount: 0 }
    };

    milestones.forEach(milestone => {
      const status = milestone.status;
      distribution[status].count += 1;
      distribution[status].amount += milestone.amount;
    });

    return distribution;
  } catch (error) {
    console.error('Error fetching expense distribution:', error);
    return {};
  }
};

export const getNGOPerformance = async (startDate, endDate) => {
  try {
    const ngos = await NGO.find();
    const performance = [];

    for (const ngo of ngos) {
      const milestones = await Milestone.find({
        ngoId: ngo._id,
        createdAt: { $gte: startDate, $lte: endDate }
      });

      const approved = milestones.filter(m => m.status === 'approved').length;
      const rejected = milestones.filter(m => m.status === 'rejected').length;
      const pending = milestones.filter(m => m.status === 'pending').length;
      const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0);

      const approvalRate = milestones.length > 0 ? (approved / milestones.length) * 100 : 0;

      performance.push({
        ngoName: ngo.name,
        walletAddress: ngo.walletAddress,
        trustScore: ngo.trustScore,
        totalMilestones: milestones.length,
        approved,
        rejected,
        pending,
        totalAmount,
        approvalRate: Math.round(approvalRate),
        totalDonations: ngo.totalDonations,
        totalReleased: ngo.totalReleased,
        totalFrozen: ngo.totalFrozen
      });
    }

    return performance.sort((a, b) => b.trustScore - a.trustScore);
  } catch (error) {
    console.error('Error fetching NGO performance:', error);
    return [];
  }
};

export const getTransactionStats = async (startDate, endDate) => {
  try {
    const transactions = await Transaction.find({
      timestamp: { $gte: startDate, $lte: endDate },
      status: 'confirmed'
    });

    const stats = {
      totalTransactions: transactions.length,
      totalAmount: 0,
      byType: {},
      topDonors: {},
      topReceivers: {}
    };

    transactions.forEach(tx => {
      stats.totalAmount += tx.valueInEth;

      // Count by type
      if (!stats.byType[tx.type]) {
        stats.byType[tx.type] = { count: 0, amount: 0 };
      }
      stats.byType[tx.type].count += 1;
      stats.byType[tx.type].amount += tx.valueInEth;

      // Top donors
      if (tx.type === 'donation') {
        if (!stats.topDonors[tx.from]) {
          stats.topDonors[tx.from] = { count: 0, amount: 0 };
        }
        stats.topDonors[tx.from].count += 1;
        stats.topDonors[tx.from].amount += tx.valueInEth;
      }

      // Top receivers
      if (!stats.topReceivers[tx.to]) {
        stats.topReceivers[tx.to] = { count: 0, amount: 0 };
      }
      stats.topReceivers[tx.to].count += 1;
      stats.topReceivers[tx.to].amount += tx.valueInEth;
    });

    // Sort and limit top 10
    stats.topDonors = Object.entries(stats.topDonors)
      .sort((a, b) => b[1].amount - a[1].amount)
      .slice(0, 10)
      .reduce((obj, [key, val]) => ({ ...obj, [key]: val }), {});

    stats.topReceivers = Object.entries(stats.topReceivers)
      .sort((a, b) => b[1].amount - a[1].amount)
      .slice(0, 10)
      .reduce((obj, [key, val]) => ({ ...obj, [key]: val }), {});

    return stats;
  } catch (error) {
    console.error('Error fetching transaction stats:', error);
    return {};
  }
};

export const generateAnalyticsReport = async (startDate, endDate, ngoAddress = null) => {
  try {
    const [fundsOverTime, expenseDistribution, transactionStats] = await Promise.all([
      getFundsOverTime(startDate, endDate, ngoAddress),
      getExpenseDistribution(startDate, endDate, ngoAddress),
      getTransactionStats(startDate, endDate)
    ]);

    const ngoPerformance = ngoAddress ? null : await getNGOPerformance(startDate, endDate);

    return {
      period: {
        startDate,
        endDate
      },
      fundsOverTime,
      expenseDistribution,
      transactionStats,
      ngoPerformance,
      generatedAt: new Date()
    };
  } catch (error) {
    console.error('Error generating analytics report:', error);
    return null;
  }
};

export const getChartData = async (chartType, startDate, endDate, ngoAddress = null) => {
  try {
    switch (chartType) {
      case 'funds-over-time':
        return await getFundsOverTime(startDate, endDate, ngoAddress);
      case 'expense-distribution':
        return await getExpenseDistribution(startDate, endDate, ngoAddress);
      case 'ngo-performance':
        return await getNGOPerformance(startDate, endDate);
      case 'transaction-stats':
        return await getTransactionStats(startDate, endDate);
      default:
        return null;
    }
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return null;
  }
};
