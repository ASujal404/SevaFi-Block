import express from 'express';
import { optionalAuth } from '../middleware/authMiddleware.js';
import {
  getFundsOverTime,
  getExpenseDistribution,
  getNGOPerformance,
  getTransactionStats,
  generateAnalyticsReport,
  getChartData
} from '../services/analyticsService.js';

const router = express.Router();

/**
 * @route   GET /api/analytics/funds-over-time
 * @desc    Get funds over time chart data
 * @access  Public
 */
router.get('/funds-over-time', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const data = await getFundsOverTime(
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    res.json({ data });
  } catch (error) {
    console.error('Error fetching funds over time:', error);
    res.status(500).json({ error: 'Failed to fetch data', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/expense-distribution
 * @desc    Get expense distribution chart data
 * @access  Public
 */
router.get('/expense-distribution', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const data = await getExpenseDistribution(
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    res.json({ data });
  } catch (error) {
    console.error('Error fetching expense distribution:', error);
    res.status(500).json({ error: 'Failed to fetch data', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/ngo-performance
 * @desc    Get NGO performance data
 * @access  Public
 */
router.get('/ngo-performance', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const data = await getNGOPerformance(
      new Date(startDate),
      new Date(endDate)
    );

    res.json({ data });
  } catch (error) {
    console.error('Error fetching NGO performance:', error);
    res.status(500).json({ error: 'Failed to fetch data', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/transaction-stats
 * @desc    Get transaction statistics
 * @access  Public
 */
router.get('/transaction-stats', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const data = await getTransactionStats(
      new Date(startDate),
      new Date(endDate)
    );

    res.json({ data });
  } catch (error) {
    console.error('Error fetching transaction stats:', error);
    res.status(500).json({ error: 'Failed to fetch data', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/report
 * @desc    Generate comprehensive analytics report
 * @access  Public
 */
router.get('/report', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const report = await generateAnalyticsReport(
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    res.json(report);
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/chart/:chartType
 * @desc    Get specific chart data
 * @access  Public
 */
router.get('/chart/:chartType', optionalAuth, async (req, res) => {
  try {
    const { chartType } = req.params;
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const data = await getChartData(
      chartType,
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    if (!data) {
      return res.status(400).json({ error: 'Invalid chart type' });
    }

    res.json({ data });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ error: 'Failed to fetch data', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/export/pdf
 * @desc    Export analytics report as PDF
 * @access  Public
 */
router.get('/export/pdf', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const report = await generateAnalyticsReport(
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    // Note: PDF generation requires additional library (e.g., pdfkit)
    // For now, return JSON that can be converted to PDF on frontend
    res.json({
      message: 'PDF export requires frontend PDF library',
      report,
      format: 'json'
    });
  } catch (error) {
    console.error('Error exporting PDF:', error);
    res.status(500).json({ error: 'Failed to export PDF', message: error.message });
  }
});

/**
 * @route   GET /api/analytics/export/csv
 * @desc    Export analytics report as CSV
 * @access  Public
 */
router.get('/export/csv', optionalAuth, async (req, res) => {
  try {
    const { startDate, endDate, ngoAddress } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const report = await generateAnalyticsReport(
      new Date(startDate),
      new Date(endDate),
      ngoAddress
    );

    // Convert to CSV format
    const csv = convertReportToCSV(report);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=analytics-report.csv');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting CSV:', error);
    res.status(500).json({ error: 'Failed to export CSV', message: error.message });
  }
});

const convertReportToCSV = (report) => {
  let csv = 'SevaFi Analytics Report\n';
  csv += `Generated: ${report.generatedAt}\n`;
  csv += `Period: ${report.period.startDate} to ${report.period.endDate}\n\n`;

  // Transaction Stats
  csv += 'Transaction Statistics\n';
  csv += `Total Transactions,${report.transactionStats.totalTransactions}\n`;
  csv += `Total Amount,${report.transactionStats.totalAmount}\n\n`;

  // Expense Distribution
  csv += 'Expense Distribution\n';
  csv += 'Status,Count,Amount\n';
  Object.entries(report.expenseDistribution).forEach(([status, data]) => {
    csv += `${status},${data.count},${data.amount}\n`;
  });

  csv += '\n';

  // NGO Performance
  if (report.ngoPerformance) {
    csv += 'NGO Performance\n';
    csv += 'NGO Name,Trust Score,Total Milestones,Approved,Rejected,Approval Rate\n';
    report.ngoPerformance.forEach(ngo => {
      csv += `${ngo.ngoName},${ngo.trustScore},${ngo.totalMilestones},${ngo.approved},${ngo.rejected},${ngo.approvalRate}%\n`;
    });
  }

  return csv;
};

export default router;
