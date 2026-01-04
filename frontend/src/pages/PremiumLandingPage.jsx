import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Eye, Lock, TrendingUp, Users, CheckCircle, Globe, Zap, Heart, BarChart3, Award, Sparkles } from 'lucide-react';
import { useWallet } from '../contexts/WalletContext';
import AnimatedSevaFi from '../components/AnimatedSevaFi';
import AnimatedBlockchainBG from '../components/AnimatedBlockchainBG';
import LiveWeb3Counters from '../components/LiveWeb3Counters';
import WalletStatus from '../components/WalletStatus';
import PremiumFeatureCard from '../components/PremiumFeatureCard';
import TransparencyFlow from '../components/TransparencyFlow';
import { CTASection, PremiumCTA } from '../components/PremiumCTA';

const PremiumLandingPage = () => {
  const { account } = useWallet();
  const [chainId, setChainId] = useState(null);

  useEffect(() => {
    const getChainId = async () => {
      if (window.ethereum) {
        try {
          const id = await window.ethereum.request({ method: 'eth_chainId' });
          setChainId(parseInt(id, 16));
        } catch (error) {
          console.error('Error getting chain ID:', error);
        }
      }
    };

    getChainId();
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'Immutable Records',
      description: 'Every transaction permanently recorded on blockchain. No alterations, no fraud. Complete transparency enforced by cryptography.',
      color: 'bg-blue-500/20 text-blue-400',
    },
    {
      icon: Eye,
      title: 'Real-time Tracking',
      description: 'Watch funds flow in real-time. Milestone updates arrive instantly. Smart contracts execute automatically when conditions are met.',
      color: 'bg-green-500/20 text-green-400',
    },
    {
      icon: TrendingUp,
      title: 'Trust Score System',
      description: 'NGOs earn trust through verified milestones. Scores are transparent, based on on-chain data, and cannot be manipulated.',
      color: 'bg-purple-500/20 text-purple-400',
    },
    {
      icon: Lock,
      title: 'Secure & Decentralized',
      description: 'Funds locked until verified. No single entity controls the money. Decentralized validators ensure fairness at every step.',
      color: 'bg-red-500/20 text-red-400',
    },
    {
      icon: Zap,
      title: 'Instant Verification',
      description: 'Validators review and approve milestones in minutes, not months. Funds release automatically upon smart contract confirmation.',
      color: 'bg-yellow-500/20 text-yellow-400',
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      description: 'Deep insights into fund utilization, milestone progress, and NGO performance. Real data. No manipulation. Full transparency.',
      color: 'bg-indigo-500/20 text-indigo-400',
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Animated blockchain background */}
      <AnimatedBlockchainBG />

      {/* Wallet Status Badge */}
      {account && <WalletStatus account={account} chainId={chainId} />}

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 backdrop-blur-sm mb-8"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-semibold text-purple-300">Web3-Powered Fund Tracking</span>
          </motion.div>

          {/* Main heading with gradient */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-8"
          >
            <div className="mb-6">
              <AnimatedSevaFi />
            </div>
            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6"
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{ duration: 6, repeat: Infinity }}
              style={{
                backgroundImage: 'linear-gradient(90deg, #a78bfa, #ec4899, #a78bfa)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Transparent Giving. On-Chain.
            </motion.h1>
          </motion.div>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Every donation tracked, every milestone verified, every impact measured. Smart contracts enforce accountability. Blockchain ensures trust.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col md:flex-row gap-6 justify-center mb-16"
          >
            <PremiumCTA onClick={() => window.location.href = '/connect'}>
              {account ? 'Go to Dashboard' : 'Connect Wallet'}
            </PremiumCTA>
            <PremiumCTA variant="secondary" onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}>
              Explore Features
            </PremiumCTA>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid grid-cols-3 gap-8 max-w-2xl mx-auto"
          >
            {[
              { value: '1.2M+', label: 'ETH Tracked' },
              { value: '5.6K+', label: 'Verified TX' },
              { value: '89', label: 'Active NGOs' }
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.1 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-purple-400">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Live Web3 Counters */}
      <LiveWeb3Counters />

      {/* Transparency Flow */}
      <TransparencyFlow />

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Why Web3 for NGOs?
            </h2>
            <p className="text-xl text-gray-300">Blockchain eliminates trust through cryptography and immutability</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <PremiumFeatureCard key={index} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection account={account} />

      {/* Footer */}
      <footer className="border-t border-purple-500/10 py-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400 mb-4">
            SevaFi — Transparent NGO Fund Tracking Powered by Blockchain
          </p>
          <p className="text-xs text-gray-500">
            © 2026 SevaFi. All donations are secured by smart contracts on the blockchain.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PremiumLandingPage;
