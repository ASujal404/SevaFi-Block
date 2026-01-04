import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useAlert } from '../contexts/AlertContext';
import { useWallet } from '../contexts/WalletContext';
import { Mail, Lock, Loader, Wallet } from 'lucide-react';
import { Web3Button, Web3Input, GradientText } from '../components/Web3Components';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signInWithGoogle } = useAuth();
  const { connectWallet } = useWallet();
  const { showError, showSuccess } = useAlert();
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      showSuccess('Logged in successfully');
      navigate('/');
    } catch (error) {
      showError(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      showSuccess('Logged in with Google');
      navigate('/');
    } catch (error) {
      showError(error.message || 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletLogin = async () => {
    setLoading(true);
    try {
      await connectWallet();
      showSuccess('Wallet connected');
      navigate('/role-selection');
    } catch (error) {
      showError(error.message || 'Wallet connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Animated grid background */}
      <div className="absolute inset-0 -z-10 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-transparent to-pink-500" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Glassmorphism Card with Animated Border */}
        <motion.div
          animate={{
            boxShadow: [
              '0 0 30px rgba(168, 85, 247, 0.2)',
              '0 0 50px rgba(236, 72, 153, 0.2)',
              '0 0 30px rgba(168, 85, 247, 0.2)',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="backdrop-blur-xl bg-gradient-to-br from-purple-900/20 via-black/40 to-black/20 rounded-3xl border border-purple-500/40 p-8 shadow-2xl shadow-purple-500/30"
        >
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold mb-2">
              <GradientText>Welcome Back</GradientText>
            </h1>
            <p className="text-gray-400 text-sm">Sign in to your SevaFi account</p>
          </motion.div>

          {/* Email Login Form */}
          <form onSubmit={handleEmailLogin} className="space-y-5 mb-6">
            <Web3Input
              label="Email Address"
              icon={Mail}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={loading}
            />

            <Web3Input
              label="Password"
              icon={Lock}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
            />

            <Web3Button
              type="submit"
              disabled={loading}
              className="w-full mt-6"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Web3Button>
          </form>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-purple-500/20"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-black text-gray-400 backdrop-blur-sm">Or connect with</span>
            </div>
          </motion.div>

          {/* Web3 / Wallet Connect */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <Web3Button
              onClick={handleWalletLogin}
              disabled={loading}
              variant="secondary"
              className="w-full mb-3"
            >
              <Wallet className="w-4 h-4 mr-2 inline" />
              Connect Wallet
            </Web3Button>
          </motion.div>

          {/* Google Login */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Web3Button
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="ghost"
              className="w-full"
            >
              <svg className="w-4 h-4 mr-2 inline" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Web3Button>
          </motion.div>

          {/* Sign Up Link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-center text-gray-400 text-sm mt-6"
          >
            Don't have an account?{' '}
            <Link to="/signup" className="text-purple-400 font-semibold hover:text-purple-300 transition-colors">
              Sign up
            </Link>
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
