import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Clock, FileText, AlertCircle, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function EnhancedValidatorDashboard() {
  const [pendingMilestones, setPendingMilestones] = useState([]);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [ipfsPreview, setIPFSPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pendingVerifications: 0,
    totalApproved: 0,
    totalRejected: 0,
    approvalRate: 0,
    totalFundsManaged: 0,
    averageApprovalTime: 0
  });
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [milestonesRes, statsRes] = await Promise.all([
        api.get('/validator/pending-verifications?limit=50'),
        api.get('/validator/stats')
      ]);
      
      setPendingMilestones(milestonesRes.data.milestones || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching validator data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMilestone = async (milestone) => {
    setSelectedMilestone(milestone);
    if (milestone.ipfsHash) {
      try {
        const previewRes = await api.get(`/ipfs/preview/${milestone.ipfsHash}`);
        setIPFSPreview(previewRes.data);
      } catch (error) {
        console.error('Error fetching IPFS preview:', error);
      }
    }
  };

  const handleApprove = async () => {
    if (!selectedMilestone) return;

    try {
      setProcessing(true);
      const response = await api.post(`/validator/approve-milestone/${selectedMilestone._id}`, {
        transactionHash: `0x${Math.random().toString(16).slice(2)}`,
        blockNumber: Math.floor(Math.random() * 1000000)
      });

      if (response.data.success) {
        setPendingMilestones(pendingMilestones.filter(m => m._id !== selectedMilestone._id));
        setSelectedMilestone(null);
        fetchData();
      }
    } catch (error) {
      console.error('Error approving milestone:', error);
      alert('Failed to approve milestone');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedMilestone || !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setProcessing(true);
      const response = await api.post(`/validator/reject-milestone/${selectedMilestone._id}`, {
        reason: rejectionReason,
        transactionHash: `0x${Math.random().toString(16).slice(2)}`,
        blockNumber: Math.floor(Math.random() * 1000000)
      });

      if (response.data.success) {
        setPendingMilestones(pendingMilestones.filter(m => m._id !== selectedMilestone._id));
        setSelectedMilestone(null);
        setRejectionReason('');
        fetchData();
      }
    } catch (error) {
      console.error('Error rejecting milestone:', error);
      alert('Failed to reject milestone');
    } finally {
      setProcessing(false);
    }
  };

  const sortedMilestones = [...pendingMilestones]
    .filter(m => !searchFilter || 
      m.ngoName?.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.description?.toLowerCase().includes(searchFilter.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'highest') return b.amount - a.amount;
      return a.amount - b.amount;
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Validator Dashboard
          </h2>
          <p className="text-gray-400 text-sm mt-1">Review and approve/reject NGO expense requests</p>
        </div>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-purple-500/20 border border-purple-500/50 text-purple-300 rounded-lg hover:bg-purple-500/30 transition"
        >
          Refresh Data
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl p-4 border border-yellow-500/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-300 text-xs font-semibold">Pending</p>
              <p className="text-2xl font-bold text-yellow-400 mt-1">{stats.pendingVerifications}</p>
            </div>
            <Clock size={24} className="text-yellow-400/50" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30"
        >
          <div>
            <p className="text-green-300 text-xs font-semibold">Approved</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{stats.totalApproved}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-4 border border-red-500/30"
        >
          <div>
            <p className="text-red-300 text-xs font-semibold">Rejected</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{stats.totalRejected}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30"
        >
          <div>
            <p className="text-blue-300 text-xs font-semibold">Approval Rate</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">{stats.approvalRate}%</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30"
        >
          <div>
            <p className="text-purple-300 text-xs font-semibold">Funds Managed</p>
            <p className="text-2xl font-bold text-purple-400 mt-1">{stats.totalFundsManaged?.toFixed(2) || 0} ETH</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-gradient-to-br from-indigo-500/20 to-blue-500/20 rounded-xl p-4 border border-indigo-500/30"
        >
          <div>
            <p className="text-indigo-300 text-xs font-semibold">Avg Approval</p>
            <p className="text-2xl font-bold text-indigo-400 mt-1">{stats.averageApprovalTime || 0}h</p>
          </div>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Milestones List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-6 border border-purple-500/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FileText size={20} className="text-purple-400" />
            Pending Verifications
          </h3>

          {/* Filters */}
          <div className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="Search by NGO or description..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800/50 border border-gray-700/30 rounded-lg text-gray-300 placeholder-gray-600 focus:border-purple-500/50 outline-none transition"
            />
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800/50 border border-gray-700/30 rounded-lg text-gray-300 focus:border-purple-500/50 outline-none transition"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          {/* List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : sortedMilestones.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No pending verifications</div>
            ) : (
              sortedMilestones.map((milestone) => (
                <motion.button
                  key={milestone._id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleSelectMilestone(milestone)}
                  className={`w-full text-left p-3 rounded-lg transition border ${
                    selectedMilestone?._id === milestone._id
                      ? 'bg-purple-500/30 border-purple-500/50'
                      : 'bg-slate-800/30 border-gray-700/30 hover:border-purple-500/30'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-gray-200 font-semibold text-sm">{milestone.ngoName}</p>
                    <span className="text-purple-400 font-mono text-xs">{milestone.amount} ETH</span>
                  </div>
                  <p className="text-gray-400 text-xs truncate">{milestone.description}</p>
                  <p className="text-gray-600 text-xs mt-1">{milestone.timeWaiting} waiting</p>
                </motion.button>
              ))
            )}
          </div>
        </motion.div>

        {/* Details Panel */}
        {selectedMilestone ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-4"
          >
            {/* Milestone Details */}
            <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-6 border border-blue-500/20">
              <h3 className="text-xl font-semibold text-white mb-4">Expense Details</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">NGO Name</p>
                    <p className="text-white font-semibold mt-1">{selectedMilestone.ngoName}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Amount</p>
                    <p className="text-purple-400 font-bold text-lg mt-1">{selectedMilestone.amount} ETH</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-400 text-sm">Address</p>
                    <p className="text-gray-300 font-mono text-xs mt-1 break-all">{selectedMilestone.ngoAddress}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-400 text-sm">Description</p>
                    <p className="text-gray-300 text-sm mt-1">{selectedMilestone.description}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Created</p>
                    <p className="text-gray-300 text-sm mt-1">
                      {new Date(selectedMilestone.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Waiting</p>
                    <p className="text-yellow-400 font-semibold mt-1">{selectedMilestone.timeWaiting}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* IPFS Preview */}
            {selectedMilestone.ipfsHash && (
              <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-6 border border-green-500/20">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <ImageIcon size={20} className="text-green-400" />
                  Expense Proof (IPFS)
                </h3>
                
                <div className="bg-slate-800/50 rounded-lg p-4 border border-green-500/20 mb-4">
                  {ipfsPreview ? (
                    <div className="max-h-64 overflow-auto">
                      <img
                        src={ipfsPreview.previewUrl}
                        alt="Expense proof"
                        className="w-full h-auto rounded"
                      />
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm mb-2">IPFS File</p>
                      <p className="font-mono text-xs break-all text-gray-400 mb-3">{selectedMilestone.ipfsHash}</p>
                      <a
                        href={`https://ipfs.io/ipfs/${selectedMilestone.ipfsHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition"
                      >
                        <ExternalLink size={16} />
                        View on IPFS
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-6 border border-purple-500/20">
              <h3 className="text-lg font-semibold text-white mb-4">Decision</h3>
              
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleApprove}
                  disabled={processing}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={20} />
                  {processing ? 'Approving...' : 'Approve & Release Funds'}
                </motion.button>

                <div>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter rejection reason (required to reject)..."
                    className="w-full px-4 py-3 bg-slate-800/50 border border-gray-700/30 rounded-lg text-gray-300 placeholder-gray-600 focus:border-red-500/50 outline-none transition resize-none"
                    rows="3"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReject}
                  disabled={processing || !rejectionReason.trim()}
                  className="w-full py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  <XCircle size={20} />
                  {processing ? 'Rejecting...' : 'Reject & Freeze Funds'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="lg:col-span-2 bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-2xl p-12 border border-gray-700/30 flex items-center justify-center min-h-96"
          >
            <div className="text-center">
              <AlertCircle className="text-gray-600 mx-auto mb-4" size={48} />
              <p className="text-gray-400 text-lg">Select a pending verification to review</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
