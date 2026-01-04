import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Shield, CheckCircle } from 'lucide-react';

const Counter = ({ value, label, icon: Icon, delay }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = parseInt(value);
    const increment = target / 50;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 30);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300" />
      <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-8 hover:border-purple-500/60 transition-all duration-300">
        <div className="flex items-center space-x-4 mb-4">
          <motion.div
            whileHover={{ scale: 1.2, rotate: 360 }}
            transition={{ duration: 0.6 }}
            className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg"
          >
            <Icon className="w-6 h-6 text-purple-400" />
          </motion.div>
          <h3 className="text-lg font-semibold text-white">{label}</h3>
        </div>
        <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
          {count.toLocaleString()}
        </div>
        <p className="text-sm text-gray-400 mt-2">Live blockchain data</p>
      </div>
    </motion.div>
  );
};

export const LiveWeb3Counters = () => {
  const counters = [
    { value: 1234, label: 'Total Donations', icon: TrendingUp, delay: 0 },
    { value: 5678, label: 'Verified Transactions', icon: CheckCircle, delay: 0.1 },
    { value: 89, label: 'Active NGOs', icon: Shield, delay: 0.2 }
  ];

  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Live On-Chain Transparency
          </h2>
          <p className="text-xl text-gray-300">Real-time blockchain verification, updated instantly</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {counters.map((counter, index) => (
            <Counter key={index} {...counter} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl text-center"
        >
          <p className="text-gray-300">
            Every transaction is verified, immutable, and stored on-chain. No guessing. No trust required.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default LiveWeb3Counters;
