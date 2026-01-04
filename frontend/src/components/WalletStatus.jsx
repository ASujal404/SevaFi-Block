import { motion } from 'framer-motion';
import { Wallet, Link as LinkIcon, CheckCircle } from 'lucide-react';

export const WalletStatus = ({ account, chainId }) => {
  const getNetworkName = (id) => {
    const networks = {
      1: 'Ethereum',
      137: 'Polygon',
      11155111: 'Sepolia',
      80002: 'Amoy',
    };
    return networks[id] || 'Unknown Network';
  };

  const isConnected = !!account;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-4 right-4 z-40"
    >
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg opacity-0 group-hover:opacity-75 blur transition-opacity duration-300" />
        <div className="relative bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-purple-500/50 rounded-lg px-4 py-3 flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}
            />
            <span className="text-xs font-semibold text-gray-300">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {isConnected && (
            <>
              <div className="w-px h-4 bg-gray-600" />
              <div className="flex items-center space-x-2">
                <Wallet className="w-3 h-3 text-purple-400" />
                <code className="text-xs text-gray-200 font-mono">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </code>
              </div>

              <div className="w-px h-4 bg-gray-600" />
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-3 h-3 text-green-400" />
                <span className="text-xs text-gray-200">{getNetworkName(chainId)}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default WalletStatus;
