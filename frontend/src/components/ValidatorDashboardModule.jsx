import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, FileText } from 'lucide-react';
import api from '../services/api';

export default function ValidatorDashboardModule() {
  const [pendingMilestones, setPendingMilestones] = useState([]);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pendingVerifications: 0,
    totalApproved: 0,
    totalRejected: 0,
    approvalRate: 0
  });
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingMilestones();
    fetchValidatorStats();
  }, []);

  const fetchPendingMilestones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/validator/pending-verifications?limit=20');
      setPendingMilestones(response.data.milestones);
    } catch (error) {
      console.error('Error fetching pending milestones:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchValidatorStats = async () => {
    try {
      const response = await api.get('/validator/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching validator stats:', error);
    }
  };

  const approveMilestone = async (milestoneId) => {
    try {
      setProcessing(true);
      await api.post(`/validator/approve-milestone/${milestoneId}`, {
        transactionHash: `0x${Math.random().toString(16).slice(2)}`,
        blockNumber: Math.floor(Math.random() * 1000000)
      });
      
      setPendingMilestones(pendingMilestones.filter(m => m._id !== milestoneId));
      setSelectedMilestone(null);
      fetchValidatorStats();
    } catch (error) {
      console.error('Error approving milestone:', error);
      alert('Failed to approve milestone');
    } finally {
      setProcessing(false);
    }
  };

  const rejectMilestone = async (milestoneId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setProcessing(true);
      await api.post(`/validator/reject-milestone/${milestoneId}`, {
        reason: rejectionReason,
        transactionHash: `0x${Math.random().toString(16).slice(2)}`,
        blockNumber: Math.floor(Math.random() * 1000000)
      });
      
      setPendingMilestones(pendingMilestones.filter(m => m._id !== milestoneId));
      setSelectedMilestone(null);
      setRejectionReason('');
      fetchValidatorStats();
    } catch (error) {
      console.error('Error rejecting milestone:', error);
      alert('Failed to reject milestone');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-semibold">Pending</p>
              <p className="text-3xl font-bold mt-2">{stats.pendingVerifications}</p>
            </div>
            <Clock size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-semibold">Approved</p>
              <p className="text-3xl font-bold mt-2">{stats.totalApproved}</p>
            </div>
            <CheckCircle size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-semibold">Rejected</p>
              <p className="text-3xl font-bold mt-2">{stats.totalRejected}</p>
            </div>
            <XCircle size={32} className="opacity-50" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-semibold">Approval Rate</p>
              <p className="text-3xl font-bold mt-2">{stats.approvalRate}%</p>
            </div>
            <FileText size={32} className="opacity-50" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Milestones List */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Pending Verifications</h3>
          
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : pendingMilestones.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No pending milestones</div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {pendingMilestones.map((milestone) => (
                <button
                  key={milestone._id}
                  onClick={() => setSelectedMilestone(milestone)}
                  className={`w-full text-left p-3 rounded-lg transition ${
                    selectedMilestone?._id === milestone._id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-gray-100 hover:bg-gray-200 border-2 border-transparent'
                  }`}
                >
                  <p className="font-semibold text-gray-800 text-sm">{milestone.description}</p>
                  <p className="text-xs text-gray-600 mt-1">{milestone.amount} ETH</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(milestone.createdAt).toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Milestone Details & Actions */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
          {selectedMilestone ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">{selectedMilestone.description}</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="text-2xl font-bold text-gray-800">{selectedMilestone.amount} ETH</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Status</p>
                    <p className="text-lg font-bold text-yellow-600">Pending</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <p className="text-sm text-gray-600 mb-2">NGO</p>
                  <p className="font-semibold text-gray-800">{selectedMilestone.ngoId?.name}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Trust Score: <span className="font-bold">{selectedMilestone.ngoId?.trustScore}</span>
                  </p>
                </div>

                {/* IPFS Proof */}
                {selectedMilestone.ipfsHash && (
                  <div className="bg-blue-50 p-4 rounded-lg mb-6 border-2 border-blue-200">
                    <p className="text-sm text-gray-600 mb-2">Expense Proof (IPFS)</p>
                    <a
                      href={`https://gateway.pinata.cloud/ipfs/${selectedMilestone.ipfsHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-semibold break-all"
                    >
                      View on IPFS
                    </a>
                  </div>
                )}
              </div>

              {/* Rejection Reason Input */}
              <div className="bg-red-50 p-4 rounded-lg border-2 border-red-200">
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Rejection Reason (if rejecting)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this milestone should be rejected..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows="3"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => approveMilestone(selectedMilestone._id)}
                  disabled={processing}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  <CheckCircle size={20} />
                  Approve & Release Funds
                </button>
                <button
                  onClick={() => rejectMilestone(selectedMilestone._id)}
                  disabled={processing || !rejectionReason.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                >
                  <XCircle size={20} />
                  Reject & Freeze Funds
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>Select a milestone to review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
