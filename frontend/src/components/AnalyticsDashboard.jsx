import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Download, Calendar } from 'lucide-react';
import api from '../services/api';

export default function AnalyticsDashboard() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [ngoAddress, setNgoAddress] = useState('');
  
  const [fundsData, setFundsData] = useState([]);
  const [expenseData, setExpenseData] = useState({});
  const [ngoPerformance, setNgoPerformance] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        startDate,
        endDate,
        ...(ngoAddress && { ngoAddress })
      });

      const [fundsRes, expenseRes, performanceRes] = await Promise.all([
        api.get(`/analytics/funds-over-time?${params}`),
        api.get(`/analytics/expense-distribution?${params}`),
        api.get(`/analytics/ngo-performance?${params}`)
      ]);

      setFundsData(fundsRes.data.data);
      setExpenseData(expenseRes.data.data);
      setNgoPerformance(performanceRes.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async () => {
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
        ...(ngoAddress && { ngoAddress })
      });

      const response = await api.get(`/analytics/export/csv?${params}`);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'analytics-report.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV');
    }
  };

  const totalFunds = fundsData.reduce((sum, d) => sum + d.amount, 0);
  const totalExpenses = Object.values(expenseData).reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Analytics Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">NGO Address (Optional)</label>
            <input
              type="text"
              value={ngoAddress}
              onChange={(e) => setNgoAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Apply Filters'}
            </button>
            <button
              onClick={exportCSV}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <Download size={18} />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-semibold">Total Funds Raised</p>
              <p className="text-3xl font-bold mt-2">{totalFunds.toFixed(2)} ETH</p>
            </div>
            <TrendingUp size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-semibold">Total Expenses</p>
              <p className="text-3xl font-bold mt-2">{totalExpenses.toFixed(2)} ETH</p>
            </div>
            <BarChart3 size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-semibold">Remaining Balance</p>
              <p className="text-3xl font-bold mt-2">{(totalFunds - totalExpenses).toFixed(2)} ETH</p>
            </div>
            <Calendar size={32} className="opacity-50" />
          </div>
        </div>
      </div>

      {/* Expense Distribution */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Expense Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(expenseData).map(([status, data]) => (
            <div key={status} className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 capitalize">{status}</p>
              <p className="text-2xl font-bold text-gray-800 mt-2">{data.count}</p>
              <p className="text-xs text-gray-500 mt-1">{data.amount.toFixed(2)} ETH</p>
            </div>
          ))}
        </div>
      </div>

      {/* NGO Performance Table */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">NGO Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b-2 border-gray-300">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">NGO Name</th>
                <th className="px-4 py-3 text-center font-semibold">Trust Score</th>
                <th className="px-4 py-3 text-center font-semibold">Milestones</th>
                <th className="px-4 py-3 text-center font-semibold">Approved</th>
                <th className="px-4 py-3 text-center font-semibold">Rejected</th>
                <th className="px-4 py-3 text-right font-semibold">Total Amount</th>
                <th className="px-4 py-3 text-center font-semibold">Approval Rate</th>
              </tr>
            </thead>
            <tbody>
              {ngoPerformance.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                    No data available
                  </td>
                </tr>
              ) : (
                ngoPerformance.map((ngo) => (
                  <tr key={ngo.walletAddress} className="border-b hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-semibold text-gray-800">{ngo.ngoName}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        ngo.trustScore >= 90 ? 'bg-green-100 text-green-800' :
                        ngo.trustScore >= 75 ? 'bg-blue-100 text-blue-800' :
                        ngo.trustScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {ngo.trustScore}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold">{ngo.totalMilestones}</td>
                    <td className="px-4 py-3 text-center text-green-600 font-semibold">{ngo.approved}</td>
                    <td className="px-4 py-3 text-center text-red-600 font-semibold">{ngo.rejected}</td>
                    <td className="px-4 py-3 text-right font-semibold">{ngo.totalAmount.toFixed(2)} ETH</td>
                    <td className="px-4 py-3 text-center font-semibold">{ngo.approvalRate}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Funds Over Time Chart */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Funds Over Time</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b-2 border-gray-300">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Date</th>
                <th className="px-4 py-3 text-right font-semibold">Daily Amount (ETH)</th>
                <th className="px-4 py-3 text-right font-semibold">Cumulative (ETH)</th>
              </tr>
            </thead>
            <tbody>
              {fundsData.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-4 py-8 text-center text-gray-500">
                    No data available
                  </td>
                </tr>
              ) : (
                fundsData.map((data, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-semibold text-gray-800">{data.date}</td>
                    <td className="px-4 py-3 text-right">{data.amount.toFixed(4)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-blue-600">{data.cumulative.toFixed(4)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
