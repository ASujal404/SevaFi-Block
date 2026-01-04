import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import { useAlert } from '../contexts/AlertContext';
import { Plus, Upload, Send, CheckCircle, XCircle, Lock, TrendingUp, FileText, Loader } from 'lucide-react';
import api from '../services/api';
import { Web3Button, Web3Input, Web3StatCard, Web3Card, Web3Modal, GradientText, Web3Badge } from '../components/Web3Components';

const NGODashboard = () => {
  const { account, user, provider } = useWallet();
  const { showSuccess, showError } = useAlert();
  const [ngo, setNgo] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(null);
  const [newMilestone, setNewMilestone] = useState({ amount: '', description: '' });
  const [proofFile, setProofFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (account) {
      loadData();
    }
  }, [account]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load NGO data
      const ngoResponse = await api.get(`/ngos/${account}`);
      setNgo(ngoResponse.data.ngo);
      setMilestones(ngoResponse.data.milestones || []);
    } catch (error) {
      console.error('Error loading NGO data:', error);
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMilestone = async () => {
    const amount = String(newMilestone.amount).trim();
    const description = String(newMilestone.description).trim();

    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      showError('Please enter a valid amount greater than 0');
      return;
    }

    if (!description) {
      showError('Please enter a description');
      return;
    }

    if (description.length < 5) {
      showError('Description must be at least 5 characters');
      return;
    }

    setIsCreating(true);
    try {
      // First, ensure NGO exists in database
      if (!ngo) {
        try {
          await api.post('/ngos', {
            walletAddress: account,
            name: 'NGO',
            description: 'NGO Organization'
          });
        } catch (ngoError) {
          // NGO might already exist, continue anyway
          console.log('NGO creation info:', ngoError.message);
        }
      }

      // In production, this would call the contract first, then store in backend
      const milestoneId = milestones.length;
      
      await api.post('/milestones', {
        milestoneId,
        ngoAddress: account,
        amount: parseFloat(amount),
        description: description
      });

      showSuccess('Milestone created successfully!');
      setNewMilestone({ amount: '', description: '' });
      setShowCreateModal(false);
      loadData();
    } catch (error) {
      showError(error.message || 'Failed to create milestone');
    } finally {
      setIsCreating(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB');
        return;
      }
      setProofFile(file);
    }
  };

  const handleUploadProof = async (milestoneId) => {
    if (!proofFile) {
      showError('Please select a file');
      return;
    }

    setIsUploading(true);
    try {
      // Upload to IPFS
      const formData = new FormData();
      formData.append('file', proofFile);
      formData.append('uploadedBy', account);
      formData.append('type', 'expense-proof');

      const uploadResponse = await api.post('/ipfs/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const ipfsHash = uploadResponse.data.ipfsHash;

      // Submit proof to milestone
      await api.put(`/milestones/${milestoneId}/submit-proof`, {
        ipfsHash
      });

      showSuccess('Expense proof uploaded successfully!');
      setProofFile(null);
      setShowProofModal(null);
      loadData();
    } catch (error) {
      showError(error.message || 'Failed to upload proof');
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5" />;
      case 'rejected':
      case 'frozen':
        return <XCircle className="w-5 h-5" />;
      case 'pending':
        return <Lock className="w-5 h-5" />;
      default:
        return <Lock className="w-5 h-5" />;
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
      case 'frozen':
        return 'danger';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 relative">
      <div className="absolute inset-0 -z-10 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-transparent to-pink-500" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-bold mb-3">
            <GradientText>NGO Dashboard</GradientText>
          </h1>
          <p className="text-gray-400 text-lg">Manage milestones and track fund utilization</p>
        </motion.div>

        {/* Stats Cards */}
        {ngo && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ staggerChildren: 0.1 }}
          >
            <Web3StatCard
              label="Trust Score"
              value={ngo.trustScore}
              icon={TrendingUp}
              color="purple"
            />

            <Web3StatCard
              label="Total Released"
              value={`${ngo.totalReleased.toFixed(2)} ETH`}
              icon={CheckCircle}
              color="green"
            />

            <Web3StatCard
              label="Total Frozen"
              value={`${ngo.totalFrozen.toFixed(2)} ETH`}
              icon={XCircle}
              color="red"
            />

            <Web3StatCard
              label="Milestones"
              value={ngo.milestonesCount}
              icon={FileText}
              color="blue"
            />
          </motion.div>
        )}

        {/* Create Milestone Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <Web3Button
            onClick={() => setShowCreateModal(true)}
            variant="primary"
            className="flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Milestone
          </Web3Button>
        </motion.div>

        {/* Milestones List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Web3Card>
            <h2 className="text-2xl font-bold text-white mb-6">Your Milestones</h2>
            <div className="space-y-4">
              {milestones.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No milestones yet. Create your first one!</p>
              ) : (
                milestones.map((milestone, index) => (
                  <motion.div
                    key={milestone._id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-br from-purple-900/20 via-black/40 to-black/20 border border-purple-500/20 rounded-lg p-6 hover:border-purple-500/40 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <Web3Badge variant={getStatusVariant(milestone.status)} icon={getStatusIcon(milestone.status)}>
                            {milestone.status}
                          </Web3Badge>
                          <h3 className="text-lg font-semibold text-white">{milestone.description}</h3>
                        </div>
                        <p className="text-gray-300 text-sm mb-3">
                          Amount: <span className="font-semibold text-purple-400">{milestone.amount} ETH</span>
                        </p>
                        {milestone.ipfsHash && (
                          <a
                            href={`https://gateway.pinata.cloud/ipfs/${milestone.ipfsHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-purple-400 hover:text-purple-300"
                          >
                            View Proof
                          </a>
                        )}
                      </div>
                      <div>
                        {milestone.status === 'pending' && !milestone.ipfsHash && (
                          <Web3Button
                            onClick={() => setShowProofModal(milestone.milestoneId)}
                            variant="secondary"
                            size="sm"
                            className="flex items-center"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Proof
                          </Web3Button>
                        )}
                        {milestone.status === 'pending' && milestone.ipfsHash && (
                          <div className="text-sm text-gray-400">
                            Awaiting verification
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Web3Card>
        </motion.div>

        {/* Create Milestone Modal */}
        <Web3Modal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setNewMilestone({ amount: '', description: '' });
          }}
          title="Create Milestone"
        >
          <div className="space-y-5">
            <Web3Input
              label="Amount (ETH)"
              type="number"
              value={newMilestone.amount}
              onChange={(e) => setNewMilestone({ ...newMilestone, amount: e.target.value })}
              placeholder="0.0"
              step="0.001"
              min="0"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea
                value={newMilestone.description}
                onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                className="w-full px-4 py-3 bg-purple-900/10 border border-purple-500/20 rounded-lg focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 text-white placeholder-gray-400 resize-none"
                rows="4"
                placeholder="Describe this milestone..."
              />
            </div>
            <div className="flex space-x-3">
              <Web3Button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewMilestone({ amount: '', description: '' });
                }}
                variant="ghost"
                className="flex-1"
              >
                Cancel
              </Web3Button>
              <Web3Button
                onClick={handleCreateMilestone}
                disabled={isCreating}
                variant="primary"
                className="flex-1"
              >
                {isCreating ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create
                  </>
                )}
              </Web3Button>
            </div>
          </div>
        </Web3Modal>

        {/* Upload Proof Modal */}
        <Web3Modal
          isOpen={showProofModal !== null}
          onClose={() => {
            setShowProofModal(null);
            setProofFile(null);
          }}
          title="Upload Expense Proof"
        >
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Select File (PDF, Image, etc.)
              </label>
              <input
                type="file"
                onChange={handleFileSelect}
                className="w-full px-4 py-3 bg-purple-900/10 border border-purple-500/20 rounded-lg focus:outline-none focus:border-purple-500/60 text-white file:mr-3 file:px-3 file:py-2 file:bg-purple-500/20 file:border file:border-purple-500/40 file:rounded file:text-sm file:font-semibold"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              {proofFile && (
                <p className="text-sm text-purple-400 mt-3">
                  Selected: {proofFile.name}
                </p>
              )}
            </div>
            <div className="flex space-x-3">
              <Web3Button
                onClick={() => {
                  setShowProofModal(null);
                  setProofFile(null);
                }}
                variant="ghost"
                className="flex-1"
              >
                Cancel
              </Web3Button>
              <Web3Button
                onClick={() => handleUploadProof(showProofModal)}
                disabled={isUploading || !proofFile}
                variant="primary"
                className="flex-1"
              >
                {isUploading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin mr-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload to IPFS
                  </>
                )}
              </Web3Button>
            </div>
          </div>
        </Web3Modal>
      </div>
    </div>
  );
};

export default NGODashboard;

