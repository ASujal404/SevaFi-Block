import { useState, useEffect } from 'react';
import { Award, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';

export default function TrustScoreModule({ ngoId }) {
  const [trustData, setTrustData] = useState(null);
  const [allNGOs, setAllNGOs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ngoId) {
      fetchTrustScore(ngoId);
    } else {
      fetchAllTrustScores();
    }
  }, [ngoId]);

  const fetchTrustScore = async (id) => {
    try {
      setLoading(true);
      const response = await api.get(`/trust-scores/${id}`);
      setTrustData(response.data);
    } catch (error) {
      console.error('Error fetching trust score:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTrustScores = async () => {
    try {
      setLoading(true);
      const response = await api.get('/trust-scores');
      setAllNGOs(response.data.trustScores);
    } catch (error) {
      console.error('Error fetching trust scores:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrustColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 75) return '#3b82f6';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#ef4444';
    return '#7f1d1d';
  };

  const getTrustStatus = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Poor';
    return 'Critical';
  };

  const CircularMeter = ({ score, size = 200 }) => {
    const radius = size / 2 - 10;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getTrustColor(score)}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          <text
            x={size / 2}
            y={size / 2}
            textAnchor="middle"
            dy="0.3em"
            className="text-3xl font-bold"
            fill={getTrustColor(score)}
          >
            {score}
          </text>
        </svg>
        <p className="mt-4 text-lg font-semibold text-gray-800">{getTrustStatus(score)}</p>
      </div>
    );
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading trust scores...</div>;
  }

  // Single NGO view
  if (ngoId && trustData) {
    const { breakdown } = trustData;
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">{trustData.ngoName} - Trust Score</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Circular Meter */}
          <div className="flex justify-center">
            <CircularMeter score={trustData.trustScore} />
          </div>

          {/* Breakdown Details */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={20} className="text-blue-600" />
                <h3 className="font-semibold text-gray-800">Completion Rate</h3>
              </div>
              <p className="text-3xl font-bold text-blue-600">{breakdown.completionRate}%</p>
              <p className="text-sm text-gray-600 mt-1">
                {breakdown.approvedMilestones} of {breakdown.totalMilestones} milestones approved
              </p>
              <div className="mt-3 bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${breakdown.completionRate}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={20} className="text-green-600" />
                <h3 className="font-semibold text-gray-800">Approval Success Rate</h3>
              </div>
              <p className="text-3xl font-bold text-green-600">{breakdown.approvalSuccessRate}%</p>
              <p className="text-sm text-gray-600 mt-1">
                {breakdown.rejectedMilestones} rejections out of {breakdown.totalMilestones}
              </p>
              <div className="mt-3 bg-green-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: `${breakdown.approvalSuccessRate}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Award size={20} className="text-purple-600" />
                <h3 className="font-semibold text-gray-800">Verified Transactions</h3>
              </div>
              <p className="text-3xl font-bold text-purple-600">{breakdown.verifiedTransactions}</p>
              <p className="text-sm text-gray-600 mt-1">Confirmed on-chain transactions</p>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="font-bold text-gray-800 mb-4">Score Calculation Breakdown</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Completion Rate (40%)</span>
              <span className="font-semibold text-blue-600">{breakdown.completionScore} pts</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Approval Success (40%)</span>
              <span className="font-semibold text-green-600">{breakdown.approvalScore} pts</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Transaction History (20%)</span>
              <span className="font-semibold text-purple-600">{breakdown.transactionScore} pts</span>
            </div>
            <div className="border-t-2 border-gray-300 pt-3 flex justify-between items-center">
              <span className="font-bold text-gray-800">Total Score</span>
              <span className="text-2xl font-bold" style={{ color: getTrustColor(trustData.trustScore) }}>
                {trustData.trustScore}/100
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // All NGOs view
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">NGO Trust Scores</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b-2 border-gray-300">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">NGO Name</th>
              <th className="px-4 py-3 text-center font-semibold">Trust Score</th>
              <th className="px-4 py-3 text-center font-semibold">Status</th>
              <th className="px-4 py-3 text-center font-semibold">Milestones</th>
              <th className="px-4 py-3 text-center font-semibold">Approved</th>
              <th className="px-4 py-3 text-center font-semibold">Rejected</th>
            </tr>
          </thead>
          <tbody>
            {allNGOs.map((ngo) => (
              <tr key={ngo.ngoId} className="border-b hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-semibold text-gray-800">{ngo.ngoName}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: ngo.color }}
                    >
                      {ngo.trustScore}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    ngo.status === 'excellent' ? 'bg-green-100 text-green-800' :
                    ngo.status === 'good' ? 'bg-blue-100 text-blue-800' :
                    ngo.status === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                    ngo.status === 'poor' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {ngo.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center font-semibold">{ngo.totalMilestones}</td>
                <td className="px-4 py-3 text-center text-green-600 font-semibold">{ngo.approvedMilestones}</td>
                <td className="px-4 py-3 text-center text-red-600 font-semibold">{ngo.rejectedMilestones}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
