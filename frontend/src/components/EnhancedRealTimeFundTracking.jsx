import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Lock, Unlock, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function EnhancedRealTimeFundTracking({ ngoAddress }) {
  const [fundData, setFundData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveUpdates, setLiveUpdates] = useState(true);
  const [timelineView, setTimelineView] = useState('monthly');

  useEffect(() => {
    fetchFundData();
    const interval = setInterval(() => {
      if (liveUpdates) fetchFundData();
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [ngoAddress, liveUpdates]);

  const fetchFundData = async () => {
    try {
      const response = await api.get(`/fund-tracking/${ngoAddress}`);
      setFundData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching fund data:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-purple-500/20 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading fund data...</p>
        </div>
      </div>
    );
  }

  if (!fundData) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-red-500/20">
        <p className="text-red-400">Failed to load fund tracking data</p>
      </div>
    );
  }

  const { funds, milestones, timeline, recentTransactions } = fundData;
  const totalRaised = funds.totalRaised || 0;
  const totalSpent = funds.totalSpent || 0;
  const remainingBalance = funds.remainingBalance || 0;

  const raisePercentage = totalRaised > 0 ? (totalSpent / totalRaised) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Real-Time Fund Tracking
        </h2>
        <button
          onClick={() => setLiveUpdates(!liveUpdates)}
          className={`px-4 py-2 rounded-lg transition ${
            liveUpdates
              ? 'bg-green-500/20 text-green-400 border border-green-500/50'
              : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
          }`}
        >
          {liveUpdates ? '🔴 Live' : '⚫ Offline'}
        </button>
      </div>

      {/* Main Fund Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Raised */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-300 text-sm font-semibold">Total Raised</p>
              <p className="text-3xl font-bold text-green-400 mt-2">{totalRaised.toFixed(2)} ETH</p>
              <p className="text-xs text-green-300/60 mt-1">
                {(totalRaised * 100).toFixed(0)} USD*
              </p>
            </div>
            <TrendingUp className="text-green-400" size={32} />
          </div>
        </motion.div>

        {/* Total Spent */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-blue-500/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-300 text-sm font-semibold">Total Spent</p>
              <p className="text-3xl font-bold text-blue-400 mt-2">{totalSpent.toFixed(2)} ETH</p>
              <p className="text-xs text-blue-300/60 mt-1">
                {raisePercentage.toFixed(1)}% utilized
              </p>
            </div>
            <Unlock className="text-blue-400" size={32} />
          </div>
        </motion.div>

        {/* Remaining Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-6 border border-purple-500/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-300 text-sm font-semibold">Remaining Balance</p>
              <p className="text-3xl font-bold text-purple-400 mt-2">{remainingBalance.toFixed(2)} ETH</p>
              <p className="text-xs text-purple-300/60 mt-1">
                {((remainingBalance / totalRaised) * 100).toFixed(1)}% left
              </p>
            </div>
            <Lock className="text-purple-400" size={32} />
          </div>
        </motion.div>

        {/* Frozen Funds */}
        {funds.totalFrozen > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-red-500/20 to-orange-500/20 rounded-xl p-6 border border-red-500/30"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm font-semibold">Frozen Funds</p>
                <p className="text-3xl font-bold text-red-400 mt-2">{funds.totalFrozen.toFixed(2)} ETH</p>
                <p className="text-xs text-red-300/60 mt-1">
                  {((funds.totalFrozen / totalRaised) * 100).toFixed(1)}% frozen
                </p>
              </div>
              <AlertTriangle className="text-red-400" size={32} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Fund Utilization Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">Fund Utilization</h3>
          <span className="text-purple-400 font-mono">{raisePercentage.toFixed(1)}%</span>
        </div>
        
        <div className="relative h-8 bg-slate-700/50 rounded-full overflow-hidden border border-purple-500/20">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${raisePercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-gray-400">Spent</p>
            <p className="text-green-400 font-semibold">{totalSpent.toFixed(2)} ETH</p>
          </div>
          <div>
            <p className="text-gray-400">Frozen</p>
            <p className="text-red-400 font-semibold">{funds.totalFrozen.toFixed(2)} ETH</p>
          </div>
          <div>
            <p className="text-gray-400">Available</p>
            <p className="text-purple-400 font-semibold">{remainingBalance.toFixed(2)} ETH</p>
          </div>
        </div>
      </motion.div>

      {/* Milestone Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-blue-500/20"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">Milestone Progress</h3>
          <span className="text-blue-400 font-mono">{milestones.completionPercentage}%</span>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <p className="text-yellow-400 text-2xl font-bold">{milestones.pending}</p>
            <p className="text-gray-400 text-sm">Pending</p>
            <p className="text-xs text-gray-500 mt-1">{milestones.pendingAmount.toFixed(2)} ETH</p>
          </div>
          <div className="text-center">
            <p className="text-blue-400 text-2xl font-bold">{milestones.approved}</p>
            <p className="text-gray-400 text-sm">Approved</p>
            <p className="text-xs text-gray-500 mt-1">{milestones.approvedAmount.toFixed(2)} ETH</p>
          </div>
          <div className="text-center">
            <p className="text-green-400 text-2xl font-bold">{milestones.completed}</p>
            <p className="text-gray-400 text-sm">Completed</p>
            <p className="text-xs text-gray-500 mt-1">{milestones.completedAmount.toFixed(2)} ETH</p>
          </div>
        </div>

        <div className="relative h-6 bg-slate-700/50 rounded-full overflow-hidden border border-blue-500/20 flex">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(milestones.completed / milestones.total) * 100}%` }}
            className="h-full bg-green-500"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(milestones.approved / milestones.total) * 100}%` }}
            className="h-full bg-blue-500"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(milestones.pending / milestones.total) * 100}%` }}
            className="h-full bg-yellow-500"
          />
        </div>
      </motion.div>

      {/* Recent Transactions */}
      {recentTransactions && recentTransactions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Recent Transactions</h3>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {recentTransactions.slice(0, 10).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-gray-700/30 hover:border-purple-500/30 transition"
              >
                <div className="flex-1">
                  <p className="text-gray-300 text-sm font-mono">{tx.transactionHash}</p>
                  <p className="text-xs text-gray-500">{new Date(tx.timestamp).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-purple-400 font-semibold">{tx.amount.toFixed(4)} ETH</p>
                  <span className={`text-xs px-2 py-1 rounded ${
                    tx.type === 'donation' ? 'bg-green-500/20 text-green-400' :
                    tx.type === 'funds_released' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {tx.type.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
