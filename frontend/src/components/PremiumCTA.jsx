import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const PremiumCTA = ({ children, onClick, variant = 'primary', size = 'lg' }) => {
  const sizeClasses = {
    sm: 'px-6 py-2 text-sm',
    md: 'px-8 py-3 text-base',
    lg: 'px-10 py-4 text-lg',
  };

  const variants = {
    primary: 'from-purple-600 to-pink-600',
    secondary: 'from-slate-700 to-slate-800',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="group relative"
    >
      {/* Glow background */}
      <motion.div
        animate={{
          opacity: [0.5, 1, 0.5],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className={`absolute inset-0 bg-gradient-to-r ${variants[variant]} rounded-lg opacity-75 blur-lg group-hover:opacity-100 transition-opacity duration-300`}
      />

      {/* Button */}
      <button
        onClick={onClick}
        className={`relative w-full md:w-auto ${sizeClasses[size]} font-bold text-white rounded-lg bg-gradient-to-r ${variants[variant]} backdrop-blur-xl border border-white/20 hover:border-white/40 transition-all duration-300 flex items-center justify-center space-x-2 overflow-hidden group`}
      >
        {/* Shine effect */}
        <motion.div
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />

        <span className="relative">{children}</span>
        <motion.div
          whileHover={{ x: 5 }}
          className="relative"
        >
          <ArrowRight className="w-5 h-5" />
        </motion.div>
      </button>

      {/* Subtext slot */}
    </motion.div>
  );
};

export const CTASection = ({ account }) => {
  return (
    <section className="py-24 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Make Your Impact Count
          </h2>
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Join a movement of transparent giving. Every donation is tracked, every milestone verified, every impact measured on-chain.
          </p>

          <div className="flex flex-col md:flex-row gap-6 justify-center mb-8">
            <PremiumCTA onClick={() => window.location.href = '/connect'}>
              {account ? 'Go to Dashboard' : 'Connect Wallet'}
            </PremiumCTA>
            <PremiumCTA variant="secondary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Learn More
            </PremiumCTA>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-sm text-gray-400"
          >
            ✓ No middlemen • ✓ No fraud • ✓ 100% transparent • ✓ On-chain verified
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
};

export default PremiumCTA;
