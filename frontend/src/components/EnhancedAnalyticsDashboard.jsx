import { useState, useEffect } from 'react';
import { Download, TrendingUp, PieChart, BarChart3, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function EnhancedAnalyticsDashboard({ ngoAddress }) {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [selectedMetric, setSelectedMetric] = useState('funds');

  useEffect(() => {
    fetchAnalytics();
  }, [ngoAddress, dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (ngoAddress) params.append('ngoAddress', ngoAddress);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);

      const response = await api.get(`/analytics?${params}`);
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!analyticsData) return;

    const csvContent = generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const exportToPDF = () => {
    // This would integrate with a PDF library like pdfkit or jspdf
    console.log('PDF export - requires integration with PDF library');
    alert('PDF export feature coming soon. Using CSV export for now.');
    exportToCSV();
  };

  const generateCSV = () => {
    if (!analyticsData) return '';

    let csv = 'Analytics Report\n';
    csv += `Generated: ${new Date().toISOString()}\n\n`;

    if (analyticsData.monthlyMilestones) {
      csv += 'Monthly Milestone Data\n';
      csv += 'Month,Created,Completed,Rejected,Pending\n';
      analyticsData.monthlyMilestones.forEach(m => {
        csv += `${m.month},${m.created},${m.completed},${m.rejected},${m.pending}\n`;
      });
    }

    csv += '\n\nFund Summary\n';
    csv += `Total Raised,${analyticsData.funds?.totalRaised || 0}\n`;
    csv += `Total Spent,${analyticsData.funds?.totalSpent || 0}\n`;
    csv += `Remaining Balance,${analyticsData.funds?.remainingBalance || 0}\n`;

    return csv;
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-purple-500/20 flex items-center justify-center min-h-96">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full"></div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-red-500/20">
        <p className="text-red-400">Failed to load analytics data</p>
      </div>
    );
  }

  const { funds, milestones, analyticsData: insights } = analyticsData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Analytics & Transparency
          </h2>
          <p className="text-gray-400 text-sm mt-1">Comprehensive fund and performance analytics</p>
        </div>
        
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={exportToCSV}
            className="px-4 py-2 bg-blue-500/20 border border-blue-500/50 text-blue-300 rounded-lg hover:bg-blue-500/30 transition flex items-center gap-2"
          >
            <Download size={18} />
            CSV
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={exportToPDF}
            className="px-4 py-2 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg hover:bg-red-500/30 transition flex items-center gap-2"
          >
            <Download size={18} />
            PDF
          </motion.button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-4 border border-gray-700/30 flex gap-4 items-end">
        <div>
          <label className="text-gray-400 text-sm font-semibold block mb-2">Start Date</label>
          <input
            type="date"
            value={dateRange.start || ''}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="px-3 py-2 bg-slate-800/50 border border-gray-700/30 rounded-lg text-gray-300 focus:border-purple-500/50 outline-none transition"
          />
        </div>
        <div>
          <label className="text-gray-400 text-sm font-semibold block mb-2">End Date</label>
          <input
            type="date"
            value={dateRange.end || ''}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="px-3 py-2 bg-slate-800/50 border border-gray-700/30 rounded-lg text-gray-300 focus:border-purple-500/50 outline-none transition"
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setDateRange({ start: null, end: null })}
          className="px-4 py-2 bg-gray-500/20 border border-gray-500/50 text-gray-300 rounded-lg hover:bg-gray-500/30 transition"
        >
          Clear
        </motion.button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30"
        >
          <p className="text-green-300 text-sm font-semibold">Total Raised</p>
          <p className="text-3xl font-bold text-green-400 mt-2">{funds.totalRaised.toFixed(2)} ETH</p>
          <p className="text-xs text-green-300/60 mt-2">All-time total</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-blue-500/30"
        >
          <p className="text-blue-300 text-sm font-semibold">Spending Rate</p>
          <p className="text-3xl font-bold text-blue-400 mt-2">{insights.performanceMetrics?.approvalRate || 0}%</p>
          <p className="text-xs text-blue-300/60 mt-2">Approval rate</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-6 border border-purple-500/30"
        >
          <p className="text-purple-300 text-sm font-semibold">Avg Approval Time</p>
          <p className="text-3xl font-bold text-purple-400 mt-2">{insights.performanceMetrics?.averageTimeToApproval || 0} days</p>
          <p className="text-xs text-purple-300/60 mt-2">Per milestone</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl p-6 border border-yellow-500/30"
        >
          <p className="text-yellow-300 text-sm font-semibold">Rejection Rate</p>
          <p className="text-3xl font-bold text-yellow-400 mt-2">{insights.performanceMetrics?.rejectionRate || 0}%</p>
          <p className="text-xs text-yellow-300/60 mt-2">Failed milestones</p>
        </motion.div>
      </div>

      {/* Charts & Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funds Over Time */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-blue-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-400" />
            Monthly Fund Flow
          </h3>
          
          {insights.monthlyMilestones && insights.monthlyMilestones.length > 0 ? (
            <div className="space-y-4">
              {insights.monthlyMilestones.slice(-6).map((month, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300 text-sm">{month.month}</span>
                    <span className="text-gray-400 font-mono text-xs">{month.created.toFixed(2)} ETH</span>
                  </div>
                  <div className="h-6 bg-slate-700/50 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${Math.min((month.completed / Math.max(...insights.monthlyMilestones.map(m => m.created))) * 100, 100)}%` }}
                    />
                    <div
                      className="h-full bg-red-500"
                      style={{
                        width: `${month.rejected > 0 ? Math.min((month.rejected / Math.max(...insights.monthlyMilestones.map(m => m.created))) * 100, 100) : 0}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No monthly data available</p>
          )}
        </motion.div>

        {/* Expense Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <PieChart size={20} className="text-purple-400" />
            Milestone Status Distribution
          </h3>
          
          <div className="space-y-3">
            {[
              { label: 'Completed', value: milestones.completed, color: 'bg-green-500', percentage: Math.round((milestones.completed / milestones.total) * 100) || 0 },
              { label: 'Approved', value: milestones.approved, color: 'bg-blue-500', percentage: Math.round((milestones.approved / milestones.total) * 100) || 0 },
              { label: 'Pending', value: milestones.pending, color: 'bg-yellow-500', percentage: Math.round((milestones.pending / milestones.total) * 100) || 0 }
            ].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-300 text-sm">{item.label}</span>
                  <span className="text-gray-400 font-mono text-xs">{item.value} ({item.percentage}%)</span>
                </div>
                <div className="h-8 bg-slate-700/50 rounded-lg overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full ${item.color} flex items-center justify-end pr-2`}
                  >
                    {item.percentage > 10 && (
                      <span className="text-white text-xs font-semibold">{item.percentage}%</span>
                    )}
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-green-500/20"
      >
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart3 size={20} className="text-green-400" />
          Performance Metrics
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="bg-slate-800/30 rounded-lg p-4 border border-green-500/20">
              <p className="text-green-300 text-sm font-semibold mb-2">Approval Rate</p>
              <div className="text-center">
                <p className="text-4xl font-bold text-green-400">{insights.performanceMetrics?.approvalRate || 0}%</p>
                <p className="text-xs text-gray-500 mt-2">{milestones.completed} of {milestones.total} milestones</p>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-slate-800/30 rounded-lg p-4 border border-yellow-500/20">
              <p className="text-yellow-300 text-sm font-semibold mb-2">Rejection Rate</p>
              <div className="text-center">
                <p className="text-4xl font-bold text-yellow-400">{insights.performanceMetrics?.rejectionRate || 0}%</p>
                <p className="text-xs text-gray-500 mt-2">Requires improvement</p>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-slate-800/30 rounded-lg p-4 border border-blue-500/20">
              <p className="text-blue-300 text-sm font-semibold mb-2">Pending Rate</p>
              <div className="text-center">
                <p className="text-4xl font-bold text-blue-400">{insights.performanceMetrics?.pendingRate || 0}%</p>
                <p className="text-xs text-gray-500 mt-2">Awaiting approval</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Fund Summary Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Fund Summary</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Raised', value: funds.totalRaised.toFixed(2), unit: 'ETH', color: 'text-green-400' },
            { label: 'Total Spent', value: funds.totalSpent.toFixed(2), unit: 'ETH', color: 'text-blue-400' },
            { label: 'Total Frozen', value: funds.totalFrozen.toFixed(2), unit: 'ETH', color: 'text-red-400' },
            { label: 'Remaining', value: funds.remainingBalance.toFixed(2), unit: 'ETH', color: 'text-purple-400' }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-800/30 rounded-lg p-4 border border-gray-700/30">
              <p className="text-gray-400 text-xs font-semibold mb-2">{item.label}</p>
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-gray-600">{item.unit}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
