import { useState, useEffect } from 'react';
import { Award, TrendingUp, CheckCircle2, BarChart3, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function EnhancedTrustScoreModule({ ngoAddress, ngoId }) {
  const [trustData, setTrustData] = useState(null);
  const [allScores, setAllScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNGO, setSelectedNGO] = useState(ngoAddress);

  useEffect(() => {
    if (selectedNGO) {
      fetchTrustData(selectedNGO);
    } else {
      fetchAllTrustScores();
    }
  }, [selectedNGO, ngoAddress]);

  const fetchTrustData = async (address) => {
    try {
      setLoading(true);
      const response = await api.get(`/trust-scores/analysis/${address}`);
      setTrustData(response.data);
    } catch (error) {
      console.error('Error fetching trust data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTrustScores = async () => {
    try {
      setLoading(true);
      const response = await api.get('/trust-scores');
      setAllScores(response.data.trustScores || []);
    } catch (error) {
      console.error('Error fetching trust scores:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrustColor = (score) => {
    if (score >= 90) return { bg: 'from-green-500 to-emerald-500', text: 'text-green-400', border: 'border-green-500/30' };
    if (score >= 75) return { bg: 'from-blue-500 to-cyan-500', text: 'text-blue-400', border: 'border-blue-500/30' };
    if (score >= 60) return { bg: 'from-yellow-500 to-orange-500', text: 'text-yellow-400', border: 'border-yellow-500/30' };
    if (score >= 40) return { bg: 'from-orange-500 to-red-500', text: 'text-orange-400', border: 'border-orange-500/30' };
    return { bg: 'from-red-600 to-red-700', text: 'text-red-400', border: 'border-red-500/30' };
  };

  const getTrustStatus = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Poor';
    return 'Critical';
  };

  const CircularMeter = ({ score, size = 240 }) => {
    const radius = size / 2 - 15;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    const colors = getTrustColor(score);

    return (
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90 drop-shadow-lg">
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(107, 114, 128, 0.2)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={`url(#gradient${score})`}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: 'easeInOut' }}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id={`gradient${score}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
            >
              {score}
            </motion.p>
            <p className="text-sm text-gray-400 mt-1">/ 100</p>
          </div>
        </div>
        
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`mt-6 text-2xl font-bold ${colors.text}`}
        >
          {getTrustStatus(score)}
        </motion.p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-purple-500/20 flex items-center justify-center min-h-96">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {trustData && !selectedNGO ? (
        <>
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
              <Award className="text-purple-400" size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Trust Score System
              </h2>
              <p className="text-gray-400 text-sm mt-1">Real-time NGO reliability metrics based on blockchain data</p>
            </div>
          </div>

          {/* Main Trust Score Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-8 border border-purple-500/20"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Circular Meter */}
              <div className="flex items-center justify-center">
                <CircularMeter score={trustData.score} />
              </div>

              {/* Score Breakdown */}
              <div className="flex flex-col justify-center space-y-4">
                <h3 className="text-xl font-semibold text-white mb-2">Score Breakdown</h3>
                
                {/* Completion Rate */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm font-semibold">Milestone Completion</span>
                    <span className="text-purple-400 font-mono text-sm">{trustData.breakdown.completionRate}%</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden border border-purple-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${trustData.breakdown.completionRate}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    />
                  </div>
                  <p className="text-xs text-gray-500">{trustData.metrics.approvedMilestones} approved, {trustData.metrics.rejectedMilestones} rejected</p>
                </div>

                {/* Approval Success Rate */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm font-semibold">Approval Success Rate</span>
                    <span className="text-blue-400 font-mono text-sm">{trustData.breakdown.approvalSuccessRate}%</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden border border-blue-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${trustData.breakdown.approvalSuccessRate}%` }}
                      transition={{ duration: 1, delay: 0.1 }}
                      className="h-full bg-blue-500"
                    />
                  </div>
                </div>

                {/* Verified Transactions */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm font-semibold">Transaction History</span>
                    <span className="text-green-400 font-mono text-sm">{trustData.breakdown.verifiedTransactionCount} verified</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden border border-green-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((trustData.breakdown.verifiedTransactionCount / 50) * 100, 100)}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className="h-full bg-green-500"
                    />
                  </div>
                </div>

                {/* Time on Platform */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm font-semibold">Platform Tenure</span>
                    <span className="text-yellow-400 font-mono text-sm">{trustData.breakdown.monthsActive} months</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden border border-yellow-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((trustData.breakdown.monthsActive / 12) * 100, 100)}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-yellow-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Score Components */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Completion', value: Math.round(trustData.breakdown.completionRate * 0.4), weight: 40, color: 'from-purple-500 to-pink-500' },
              { label: 'Approval Rate', value: Math.round(trustData.breakdown.approvalSuccessRate * 0.3), weight: 30, color: 'from-blue-500 to-cyan-500' },
              { label: 'Transactions', value: Math.round(Math.min((trustData.breakdown.verifiedTransactionCount / 50) * 100, 100) * 0.2), weight: 20, color: 'from-green-500 to-emerald-500' },
              { label: 'Tenure', value: Math.round(Math.min((trustData.breakdown.monthsActive / 12) * 100, 100) * 0.1), weight: 10, color: 'from-yellow-500 to-orange-500' }
            ].map((component, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-gray-700/30 hover:border-purple-500/30 transition"
              >
                <p className="text-gray-400 text-sm font-semibold mb-2">{component.label}</p>
                <p className={`text-3xl font-bold bg-gradient-to-r ${component.color} bg-clip-text text-transparent`}>
                  {component.value}
                </p>
                <p className="text-xs text-gray-500 mt-2">{component.weight}% weight</p>
              </motion.div>
            ))}
          </div>

          {/* Recent Milestones */}
          {trustData.recentMilestones && trustData.recentMilestones.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <CheckCircle2 size={20} className="text-purple-400" />
                Recent Milestones
              </h3>
              
              <div className="space-y-3">
                {trustData.recentMilestones.slice(0, 5).map((milestone, idx) => (
                  <div key={idx} className="p-4 bg-slate-800/30 rounded-lg border border-gray-700/30">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-gray-300 font-semibold">{milestone.description}</p>
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                        milestone.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                        milestone.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {milestone.status.charAt(0).toUpperCase() + milestone.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-purple-400 font-mono text-sm">{milestone.amount} ETH</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      ) : allScores.length > 0 ? (
        <>
          {/* All NGO Trust Scores */}
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            NGO Trust Rankings
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allScores.map((ngo, idx) => (
              <motion.div
                key={ngo.ngoId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20 hover:border-purple-500/50 cursor-pointer transition"
                onClick={() => setSelectedNGO(ngo.walletAddress)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <p className="text-white font-semibold text-lg">{ngo.ngoName}</p>
                    <p className="text-gray-500 text-xs font-mono mt-1">{ngo.walletAddress.slice(0, 12)}...</p>
                  </div>
                  <div className={`text-3xl font-bold bg-gradient-to-r ${getTrustColor(ngo.score).bg} bg-clip-text text-transparent`}>
                    {ngo.score}
                  </div>
                </div>
                
                <div className="h-1 bg-slate-700/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ngo.score}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full bg-gradient-to-r ${getTrustColor(ngo.score).bg}`}
                  />
                </div>
                
                <p className={`text-sm font-semibold mt-3 ${getTrustColor(ngo.score).text}`}>
                  {getTrustStatus(ngo.score)}
                </p>
              </motion.div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
