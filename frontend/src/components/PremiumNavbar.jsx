import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  Wallet, LogOut, Home, Menu, X, Copy, Network, ExternalLink,
  ChevronDown, Zap
} from 'lucide-react';

const PremiumNavbar = () => {
  const location = useLocation();
  const { account, chainId, disconnectWallet, chainName } = useWallet();
  const { currentUser, userData, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletDropdownOpen, setWalletDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      disconnectWallet();
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: Home },
    ...(currentUser && userData?.role === 'donor' 
      ? [{ path: '/donor', label: 'Dashboard', icon: Zap }] 
      : []),
    ...(currentUser && userData?.role === 'ngo' 
      ? [{ path: '/ngo', label: 'Dashboard', icon: Zap }] 
      : []),
    ...(currentUser && userData?.role === 'validator' 
      ? [{ path: '/validator', label: 'Dashboard', icon: Zap }] 
      : []),
  ];

  return (
    <>
      {/* Premium Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 w-full z-50"
      >
        <div
          className={`transition-all duration-300 ${
            isScrolled
              ? 'backdrop-blur-2xl bg-black/60 shadow-lg shadow-purple-500/20 border-b border-purple-500/20 py-3'
              : 'backdrop-blur-xl bg-gradient-to-br from-black/40 via-purple-900/30 to-black/40 border-b border-purple-500/30 py-4 shadow-lg shadow-purple-500/10'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              {/* Logo Section */}
              <Link to="/" className="flex items-center space-x-3 group">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                >
                  {/* Neon Pulse */}
                  <motion.div
                    animate={{
                      opacity: [0.5, 1, 0.5],
                      scale: [1, 1.2, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-75"
                  />
                  {/* Logo Background */}
                  <div className="relative bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg p-2 w-10 h-10 flex items-center justify-center overflow-hidden">
                    <span className="text-white font-bold text-lg relative z-10">Σ</span>
                  </div>
                </motion.div>

                <div className="flex flex-col">
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-lg font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                  >
                    SevaFi
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-xs font-semibold text-purple-300"
                  >
                    Blockchain Trust
                  </motion.span>
                </div>
              </Link>

              {/* Navigation Links - Desktop */}
              <div className="hidden md:flex items-center space-x-1">
                {navLinks.map((link, index) => (
                  <motion.div key={link.path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + index * 0.1 }}>
                    <Link
                      to={link.path}
                      className="relative group"
                    >
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`px-4 py-2 rounded-full transition-all duration-300 flex items-center space-x-2 ${
                          isActive(link.path)
                            ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/40 text-purple-200 backdrop-blur-sm border border-purple-500/50'
                            : 'text-gray-300 hover:text-purple-200'
                        }`}
                      >
                        <link.icon className="w-4 h-4" />
                        <span className="font-medium text-sm">{link.label}</span>
                      </motion.div>

                      {/* Glow underline for active */}
                      {isActive(link.path) && (
                        <motion.div
                          layoutId="navGlow"
                          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur opacity-75"
                          transition={{ type: 'spring', bounce: 0.2 }}
                        />
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Right Section */}
              <div className="flex items-center space-x-3">
                {/* Wallet Dropdown */}
                {account && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="relative hidden sm:block"
                  >
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setWalletDropdownOpen(!walletDropdownOpen)}
                      className="flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50 hover:border-green-500/80 hover:from-green-500/30 hover:to-emerald-500/30 transition-all duration-300 group"
                    >
                      {/* Live Status Dot */}
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-500/50"
                      />
                      <span className="text-sm font-semibold text-green-300">
                        {account.slice(0, 6)}...{account.slice(-4)}
                      </span>
                      <motion.div
                        animate={{ rotate: walletDropdownOpen ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ChevronDown className="w-4 h-4 text-green-300" />
                      </motion.div>
                    </motion.button>

                    {/* Wallet Dropdown Menu */}
                    <AnimatePresence>
                      {walletDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute top-full right-0 mt-2 w-56 backdrop-blur-xl bg-black/80 border border-purple-500/50 rounded-2xl shadow-2xl shadow-purple-500/20 overflow-hidden"
                        >
                          {/* Network Badge */}
                          <div className="px-4 py-3 border-b border-purple-500/30 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                            <div className="flex items-center space-x-2">
                              <Network className="w-4 h-4 text-blue-400" />
                              <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
                                {chainName || 'Unknown Network'}
                              </span>
                            </div>
                          </div>

                          {/* Address Section */}
                          <div className="px-4 py-3 border-b border-purple-500/30">
                            <p className="text-xs text-gray-400 mb-2">Wallet Address</p>
                            <div className="flex items-center space-x-2 bg-black/50 rounded-lg p-2">
                              <code className="text-xs font-mono text-purple-300 flex-1">
                                {account}
                              </code>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={copyAddress}
                                className="p-1 hover:bg-purple-500/20 rounded transition-colors"
                              >
                                {copied ? (
                                  <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    className="text-xs text-green-400 font-bold"
                                  >
                                    ✓
                                  </motion.div>
                                ) : (
                                  <Copy className="w-3 h-3 text-gray-400" />
                                )}
                              </motion.button>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="px-4 py-3 space-y-2">
                            <motion.a
                              whileHover={{ x: 5 }}
                              href={`https://etherscan.io/address/${account}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-purple-500/20 transition-colors text-gray-300 hover:text-purple-300 text-sm"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>View on Explorer</span>
                            </motion.a>

                            <motion.button
                              whileHover={{ x: 5 }}
                              onClick={() => {
                                disconnectWallet();
                                setWalletDropdownOpen(false);
                              }}
                              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-red-500/20 transition-colors text-gray-300 hover:text-red-400 text-sm"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Disconnect</span>
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* Auth Buttons */}
                {!currentUser && (
                  <div className="hidden sm:flex items-center space-x-2">
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <Link
                        to="/login"
                        className="relative group px-4 py-2 rounded-full text-purple-300 hover:text-purple-100 transition-colors"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Sign In
                        </motion.div>
                      </Link>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <Link
                        to="/signup"
                        className="relative group"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-6 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition-all duration-300 overflow-hidden relative"
                        >
                          {/* Glow effect */}
                          <motion.div
                            animate={{
                              opacity: [0.5, 1, 0.5],
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur opacity-75 -z-10"
                          />
                          Sign Up
                        </motion.div>
                      </Link>
                    </motion.div>
                  </div>
                )}

                {currentUser && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="hidden sm:flex items-center space-x-2 px-4 py-2 rounded-full text-gray-300 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300"
                  >
                    <LogOut className="w-4 h-4" />
                  </motion.button>
                )}

                {/* Mobile Menu Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-purple-500/20 transition-colors"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6 text-purple-300" />
                  ) : (
                    <Menu className="w-6 h-6 text-purple-300" />
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed top-16 left-0 right-0 md:hidden z-40 backdrop-blur-xl bg-black/80 border-b border-purple-500/30 shadow-2xl shadow-purple-500/20"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
              {/* Navigation Links - Mobile */}
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                      isActive(link.path)
                        ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/40 text-purple-200 border border-purple-500/50'
                        : 'text-gray-300 hover:bg-purple-500/20'
                    }`}
                  >
                    <link.icon className="w-5 h-5" />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                </motion.div>
              ))}

              {/* Wallet Info - Mobile */}
              {account && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navLinks.length * 0.1 }}
                  className="px-4 py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg border border-green-500/50 mt-4"
                >
                  <div className="flex items-center space-x-2 mb-3">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-2 h-2 bg-green-400 rounded-full"
                    />
                    <span className="text-sm font-semibold text-green-300">
                      {account.slice(0, 6)}...{account.slice(-4)}
                    </span>
                  </div>
                  <p className="text-xs text-green-200 mb-3">{chainName || 'Unknown Network'}</p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    onClick={() => {
                      disconnectWallet();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Disconnect Wallet</span>
                  </motion.button>
                </motion.div>
              )}

              {/* Auth Buttons - Mobile */}
              {!currentUser && (
                <div className="space-y-2 mt-4 pt-4 border-t border-purple-500/30">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 text-center rounded-lg text-purple-300 hover:bg-purple-500/20 transition-colors font-medium"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-3 text-center rounded-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition-all"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {currentUser && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium transition-colors mt-4"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className={`transition-all duration-300 ${isScrolled ? 'h-16' : 'h-20'}`} />
    </>
  );
};

export default PremiumNavbar;
