import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import { useAlert } from '../contexts/AlertContext';
import { TrendingUp, Lock, CheckCircle, XCircle, ExternalLink, Loader, Heart } from 'lucide-react';
import { getContractStats, getDonations, getMilestone } from '../services/contractService';
import api from '../services/api';
import { ethers } from 'ethers';
import { Web3Button, Web3Input, Web3StatCard, Web3Card, GradientText, Web3Badge } from '../components/Web3Components';

const DonorDashboard = () => {
  const { account, provider, user } = useWallet();
  const { showError, showSuccess } = useAlert();
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('');
  const [isDonating, setIsDonating] = useState(false);

  useEffect(() => {
    if (account && provider) {
      loadData();
    }
  }, [account, provider]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load contract stats
      if (provider) {
        try {
          const contractStats = await getContractStats(provider);
          setStats(contractStats);
        } catch (error) {
          console.error('Error loading contract stats:', error);
        }

        // Load donations
        try {
          const donationsData = await getDonations(provider);
          const userDonations = donationsData.filter(d => 
            d.donor.toLowerCase() === account.toLowerCase()
          );
          setDonations(userDonations);
        } catch (error) {
          console.error('Error loading donations:', error);
        }
      }

      // Load milestones from API
      try {
        const response = await api.get('/milestones');
        setMilestones(response.data.milestones || []);
      } catch (error) {
        console.error('Error loading milestones:', error);
      }
    } catch (error) {
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async () => {
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      showError('Please enter a valid donation amount');
      return;
    }

    if (!provider) {
      showError('Please connect your wallet first');
      return;
    }

    setIsDonating(true);
    try {
      // Get signer from provider
      const signer = await provider.getSigner();
      
      // Import donation function
      const { donate } = await import('../services/contractService.js');
      
      // Call blockchain donation
      const { tx, receipt } = await donate(signer, donationAmount);

      // Store transaction in backend
      await api.post('/transactions', {
        transactionHash: receipt.hash || tx.hash,
        blockNumber: receipt.blockNumber,
        from: account,
        to: receipt.to,
        value: ethers.parseEther(donationAmount).toString(),
        valueInEth: parseFloat(donationAmount),
        type: 'donation',
        timestamp: Math.floor(Date.now() / 1000),
        status: receipt.status === 1 ? 'confirmed' : 'failed'
      });

      setDonationAmount('');
      showSuccess(`Donation successful! Transaction: ${receipt.hash || tx.hash}`);
      loadData();
    } catch (error) {
      // Fallback to demo mode if contract not configured
      if (error.message.includes('Contract address not configured')) {
        try {
          const mockTx = {
            hash: '0x' + Math.random().toString(16).substr(2, 64),
            blockNumber: Math.floor(Math.random() * 1000000)
          };

          await api.post('/transactions', {
            transactionHash: mockTx.hash,
            blockNumber: mockTx.blockNumber,
            from: account,
            to: '0xContractAddress',
            value: ethers.parseEther(donationAmount).toString(),
            valueInEth: parseFloat(donationAmount),
            type: 'donation',
            timestamp: Math.floor(Date.now() / 1000),
            status: 'confirmed'
          });

          setDonationAmount('');
          showSuccess('Donation recorded (Demo mode - Contract not configured)');
          loadData();
        } catch (demoError) {
          showError(demoError.message || 'Failed to process donation');
        }
      } else {
        showError(error.message || 'Failed to process donation');
      }
    } finally {
      setIsDonating(false);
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

  const totalDonated = donations.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0);
  const utilizationRate = stats ? (parseFloat(stats.totalReleased) / parseFloat(stats.totalDonations)) * 100 : 0;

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
            <GradientText>Donor Dashboard</GradientText>
          </h1>
          <p className="text-gray-400 text-lg">Track your donations and their impact</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ staggerChildren: 0.1 }}
        >
          <Web3StatCard
            label="Total Donated"
            value={`${totalDonated.toFixed(4)} ETH`}
            icon={TrendingUp}
            color="purple"
          />

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Web3Card glowing className="h-full">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-gray-400 text-sm mb-2">Fund Utilization</p>
                  <p className="text-4xl font-bold text-white">{utilizationRate.toFixed(1)}%</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-green-500/10 border border-green-500/20 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${utilizationRate}%` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className="h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                  />
                </div>
              </div>
            </Web3Card>
          </motion.div>

          <Web3StatCard
            label="Active Milestones"
            value={milestones.length}
            icon={Lock}
            color="blue"
          />
        </motion.div>

        {/* Donate Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <Web3Card glowing>
            <h2 className="text-2xl font-bold text-white mb-6">Make a Donation</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <Web3Input
                label="Amount in ETH"
                type="number"
                value={donationAmount}
                onChange={(e) => setDonationAmount(e.target.value)}
                placeholder="0.5"
                step="0.001"
                min="0"
                className="flex-1"
                disabled={isDonating}
              />
              <div className="sm:flex sm:items-end">
                <Web3Button
                  onClick={handleDonate}
                  disabled={isDonating}
                  variant="primary"
                  className="w-full sm:w-auto"
                >
                  {isDonating ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 mr-2" />
                      Donate Now
                    </>
                  )}
                </Web3Button>
              </div>
            </div>
          </Web3Card>
        </motion.div>

        {/* Milestones Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <Web3Card>
            <h2 className="text-2xl font-bold text-white mb-6">Fund Utilization Milestones</h2>
            <div className="space-y-4">
              {milestones.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No milestones yet</p>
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
                            className="text-sm text-purple-400 hover:text-purple-300 flex items-center space-x-1"
                          >
                            <span>View Expense Proof</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      {milestone.transactionHash && (
                        <a
                          href={`https://etherscan.io/tx/${milestone.transactionHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-purple-400 hover:text-purple-300 flex items-center space-x-1"
                        >
                          <span>View TX</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Web3Card>
        </motion.div>

        {/* Blockchain Proof Panel */}
        {donations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Web3Card>
              <h2 className="text-2xl font-bold text-white mb-6">Your Impact</h2>
              <div className="space-y-3">
                {donations.slice(0, 5).map((donation, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-br from-purple-900/10 via-black/30 to-transparent border border-purple-500/20 p-4 rounded-lg hover:border-purple-500/40 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white">{donation.amount} ETH</p>
                        <p className="text-sm text-gray-400">
                          {new Date(parseInt(donation.timestamp) * 1000).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Blockchain Verified</p>
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto mt-1" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Web3Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DonorDashboard;

