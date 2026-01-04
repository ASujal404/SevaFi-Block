import { useState, useEffect } from 'react';
import { Lock, Unlock, AlertCircle, CheckCircle2, Shield, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function FundControlAndPermissions({ ngoAddress, userRole }) {
  const [fundStatus, setFundStatus] = useState(null);
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionProcessing, setActionProcessing] = useState(false);
  const [contractStats, setContractStats] = useState(null);

  useEffect(() => {
    fetchFundStatus();
  }, [ngoAddress]);

  const fetchFundStatus = async () => {
    try {
      setLoading(true);
      const [statusRes, statsRes] = await Promise.all([
        api.get(`/fund-control/status/${ngoAddress}`),
        api.get('/fund-control/contract-stats')
      ]);
      
      setFundStatus(statusRes.data);
      setContractStats(statsRes.data);
      setPermissions(getPermissions(userRole));
    } catch (error) {
      console.error('Error fetching fund status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPermissions = (role) => {
    const rolePermissions = {
      admin: {
        canFreeze: true,
        canRelease: true,
        canModifyValidator: true,
        canRegisterNGO: true,
        canViewAllFunds: true
      },
      validator: {
        canFreeze: false,
        canRelease: true, // Through milestone approval
        canModifyValidator: false,
        canRegisterNGO: false,
        canViewAllFunds: true
      },
      ngo: {
        canFreeze: false,
        canRelease: false,
        canModifyValidator: false,
        canRegisterNGO: false,
        canViewAllFunds: false // Only their own
      },
      donor: {
        canFreeze: false,
        canRelease: false,
        canModifyValidator: false,
        canRegisterNGO: false,
        canViewAllFunds: false
      }
    };
    
    return rolePermissions[role] || rolePermissions.donor;
  };

  const handleFreezeFunds = async (milestoneId, reason) => {
    try {
      setActionProcessing(true);
      const response = await api.post(`/fund-control/freeze/${milestoneId}`, {
        reason,
        adminAddress: '0x...' // Current user address
      });
      
      if (response.data.success) {
        fetchFundStatus();
        alert('Funds frozen successfully');
      }
    } catch (error) {
      console.error('Error freezing funds:', error);
      alert('Failed to freeze funds');
    } finally {
      setActionProcessing(false);
    }
  };

  const handleReleaseFunds = async (milestoneId) => {
    try {
      setActionProcessing(true);
      const response = await api.post(`/fund-control/release/${milestoneId}`, {
        validatorAddress: '0x...' // Current user address
      });
      
      if (response.data.success) {
        fetchFundStatus();
        alert('Funds released successfully');
      }
    } catch (error) {
      console.error('Error releasing funds:', error);
      alert('Failed to release funds');
    } finally {
      setActionProcessing(false);
    }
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
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
          <Shield className="text-purple-400" size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Secure Fund Control
          </h2>
          <p className="text-gray-400 text-sm mt-1">Role-based fund management and permissions</p>
        </div>
      </div>

      {/* Your Role */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-blue-500/30"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-300 text-sm font-semibold">Your Role</p>
            <p className="text-blue-400 font-bold text-2xl mt-2 capitalize">{userRole}</p>
          </div>
          <Users className="text-blue-400" size={40} />
        </div>
      </motion.div>

      {/* Fund Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Fund Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-6">Current Fund Status</h3>
          
          <div className="space-y-4">
            {/* Locked Funds */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-yellow-500/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Lock className="text-yellow-400" size={20} />
                  <span className="text-gray-300 font-semibold">Locked</span>
                </div>
                <span className="text-yellow-400 font-mono font-bold">{fundStatus?.locked?.toFixed(2) || 0} ETH</span>
              </div>
              <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((fundStatus?.locked / (contractStats?.contractBalance || 1)) * 100, 100)}%` }}
                  className="h-full bg-yellow-500"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Awaiting milestone completion</p>
            </div>

            {/* Released Funds */}
            <div className="p-4 bg-slate-800/30 rounded-lg border border-green-500/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Unlock className="text-green-400" size={20} />
                  <span className="text-gray-300 font-semibold">Released</span>
                </div>
                <span className="text-green-400 font-mono font-bold">{fundStatus?.released?.toFixed(2) || 0} ETH</span>
              </div>
              <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((fundStatus?.released / (contractStats?.contractBalance || 1)) * 100, 100)}%` }}
                  className="h-full bg-green-500"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Successfully utilized</p>
            </div>

            {/* Frozen Funds */}
            {fundStatus?.frozen > 0 && (
              <div className="p-4 bg-slate-800/30 rounded-lg border border-red-500/20">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="text-red-400" size={20} />
                    <span className="text-gray-300 font-semibold">Frozen</span>
                  </div>
                  <span className="text-red-400 font-mono font-bold">{fundStatus.frozen.toFixed(2)} ETH</span>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((fundStatus.frozen / (contractStats?.contractBalance || 1)) * 100, 100)}%` }}
                    className="h-full bg-red-500"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Awaiting resolution</p>
              </div>
            )}

            {/* Total in Contract */}
            <div className="p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/20">
              <div className="flex items-center justify-between">
                <span className="text-gray-300 font-semibold">Total in Contract</span>
                <span className="text-purple-400 font-mono font-bold">{contractStats?.contractBalance?.toFixed(2) || 0} ETH</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Role Permissions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-blue-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-6">Your Permissions</h3>
          
          <div className="space-y-3">
            {[
              { label: 'View All Funds', allowed: permissions?.canViewAllFunds },
              { label: 'Freeze Funds', allowed: permissions?.canFreeze },
              { label: 'Release Funds', allowed: permissions?.canRelease },
              { label: 'Approve Milestones', allowed: permissions?.canRelease },
              { label: 'Register NGOs', allowed: permissions?.canRegisterNGO },
              { label: 'Manage Validators', allowed: permissions?.canModifyValidator }
            ].map((perm, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg border border-gray-700/30">
                {perm.allowed ? (
                  <>
                    <CheckCircle2 className="text-green-400 flex-shrink-0" size={20} />
                    <span className="text-gray-300 text-sm">{perm.label}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="text-gray-600 flex-shrink-0" size={20} />
                    <span className="text-gray-500 text-sm">{perm.label}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Admin Actions (if applicable) */}
      {permissions?.canFreeze || permissions?.canRelease ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-red-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <AlertCircle className="text-red-400" size={20} />
            Admin Controls
          </h3>
          
          <div className="space-y-4">
            {permissions.canFreeze && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={actionProcessing}
                className="w-full py-3 px-6 bg-gradient-to-r from-red-600 to-orange-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                <Lock size={20} />
                Freeze All Funds (Admin Only)
              </motion.button>
            )}
            
            {permissions.canRelease && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={actionProcessing}
                className="w-full py-3 px-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                <Unlock size={20} />
                Release Pending Funds (Validator)
              </motion.button>
            )}
          </div>
        </motion.div>
      ) : null}

      {/* Contract State Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-xl p-6 border border-gray-700/30"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Contract Statistics</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Total Donations', value: contractStats?.totalDonations?.toFixed(2) || 0, unit: 'ETH' },
            { label: 'Total Released', value: contractStats?.totalReleased?.toFixed(2) || 0, unit: 'ETH' },
            { label: 'Total Frozen', value: contractStats?.totalFrozen?.toFixed(2) || 0, unit: 'ETH' },
            { label: 'Contract Balance', value: contractStats?.contractBalance?.toFixed(2) || 0, unit: 'ETH' },
            { label: 'Total Milestones', value: contractStats?.milestoneCount || 0, unit: 'count' }
          ].map((stat, idx) => (
            <div key={idx} className="p-4 bg-slate-800/30 rounded-lg border border-gray-700/30">
              <p className="text-gray-400 text-xs font-semibold mb-2">{stat.label}</p>
              <p className="text-gray-200 font-mono font-bold">{stat.value}</p>
              <p className="text-xs text-gray-600">{stat.unit}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
