import { useState, useEffect } from 'react';
import { TrendingUp, Lock, Unlock, Zap } from 'lucide-react';
import api from '../services/api';

export default function RealTimeFundTracking() {
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalReleased: 0,
    totalFrozen: 0,
    contractBalance: 0
  });
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFundStats();
    fetchMilestones();
    
    // Refresh every 10 seconds for real-time updates
    const interval = setInterval(() => {
      fetchFundStats();
      fetchMilestones();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchFundStats = async () => {
    try {
      const response = await api.get('/immutable-records/stats/summary');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching fund stats:', error);
    }
  };

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/milestones?limit=10');
      setMilestones(response.data.milestones || []);
    } catch (error) {
      console.error('Error fetching milestones:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      frozen: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <Unlock size={16} />;
      case 'frozen':
        return <Lock size={16} />;
      default:
        return <Zap size={16} />;
    }
  };

  const totalRaised = stats.totalDonations;
  const totalSpent = stats.totalReleased;
  const remaining = totalRaised - totalSpent;
  const spentPercentage = totalRaised > 0 ? (totalSpent / totalRaised) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Fund Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-semibold">Total Raised</p>
              <p className="text-3xl font-bold mt-2">{totalRaised.toFixed(2)} ETH</p>
            </div>
            <TrendingUp size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-semibold">Released</p>
              <p className="text-3xl font-bold mt-2">{totalSpent.toFixed(2)} ETH</p>
            </div>
            <Unlock size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-semibold">Remaining</p>
              <p className="text-3xl font-bold mt-2">{remaining.toFixed(2)} ETH</p>
            </div>
            <Zap size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-semibold">Frozen</p>
              <p className="text-3xl font-bold mt-2">{stats.totalFrozen.toFixed(2)} ETH</p>
            </div>
            <Lock size={32} className="opacity-50" />
          </div>
        </div>
      </div>

      {/* Fund Utilization Progress */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Fund Utilization</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Released vs Total</span>
              <span className="text-sm font-semibold text-gray-700">{spentPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-full transition-all duration-500"
                style={{ width: `${spentPercentage}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <p className="text-gray-600">Released</p>
              <p className="text-lg font-bold text-green-600">{totalSpent.toFixed(2)} ETH</p>
            </div>
            <div>
              <p className="text-gray-600">Remaining</p>
              <p className="text-lg font-bold text-orange-600">{remaining.toFixed(2)} ETH</p>
            </div>
            <div>
              <p className="text-gray-600">Frozen</p>
              <p className="text-lg font-bold text-red-600">{stats.totalFrozen.toFixed(2)} ETH</p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestone Progress Timeline */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Milestones</h3>
        
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading milestones...</div>
        ) : milestones.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No milestones yet</div>
        ) : (
          <div className="space-y-4">
            {milestones.map((milestone, index) => (
              <div key={milestone._id} className="flex gap-4 pb-4 border-b last:border-b-0">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                    milestone.status === 'approved' ? 'bg-green-500' :
                    milestone.status === 'rejected' ? 'bg-red-500' :
                    milestone.status === 'frozen' ? 'bg-blue-500' :
                    'bg-yellow-500'
                  }`}>
                    {getStatusIcon(milestone.status)}
                  </div>
                  {index < milestones.length - 1 && (
                    <div className="w-1 h-12 bg-gray-300 mt-2" />
                  )}
                </div>

                <div className="flex-1 pt-1">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-gray-800">{milestone.description}</h4>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(milestone.status)}`}>
                      {milestone.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Amount: <span className="font-semibold">{milestone.amount} ETH</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(milestone.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
