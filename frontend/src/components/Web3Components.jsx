import { motion } from 'framer-motion';
import React from 'react';

// Web3 Primary Button
export const Web3Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  className = '',
  ...props 
}) => {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const variantClasses = {
    primary: 'from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white',
    secondary: 'from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-gray-100',
    ghost: 'bg-transparent hover:bg-purple-500/20 text-purple-300 border border-purple-500/50 hover:border-purple-500/80',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      disabled={disabled}
      onClick={onClick}
      className={`
        relative font-semibold rounded-lg bg-gradient-to-r ${variantClasses[variant]}
        ${sizeClasses[size]} transition-all duration-300 overflow-hidden group
        backdrop-blur-sm border border-white/20 hover:border-white/40
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      {...props}
    >
      {/* Glow background */}
      {variant === 'primary' && (
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg blur opacity-75 -z-10"
        />
      )}

      {/* Shine effect */}
      {variant !== 'ghost' && (
        <motion.div
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />
      )}

      <span className="relative">{children}</span>
    </motion.button>
  );
};

// Web3 Card Component
export const Web3Card = ({ 
  children, 
  hover = true, 
  glowing = false,
  className = '',
  ...props 
}) => {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      transition={{ duration: 0.3 }}
      className={`
        backdrop-blur-xl bg-gradient-to-br from-purple-900/20 via-black/40 to-black/20
        rounded-2xl border border-purple-500/30 hover:border-purple-500/60
        shadow-lg shadow-purple-500/10 hover:shadow-purple-500/30
        transition-all duration-300 p-6
        ${glowing ? 'hover:shadow-xl hover:shadow-purple-500/50' : ''}
        ${className}
      `}
      {...props}
    >
      {glowing && (
        <motion.div
          animate={{ opacity: [0, 0.1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur"
        />
      )}
      <div className="relative">
        {children}
      </div>
    </motion.div>
  );
};

// Web3 Input Component
export const Web3Input = ({ 
  label, 
  icon: Icon, 
  error = null,
  className = '',
  ...props 
}) => {
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      {label && (
        <motion.label
          animate={{ opacity: isFocused ? 1 : 0.6 }}
          className="block text-sm font-semibold text-purple-300 mb-2 transition-opacity"
        >
          {label}
        </motion.label>
      )}

      <div className="relative group">
        {/* Glow background */}
        <motion.div
          animate={{
            opacity: isFocused ? 0.5 : 0.2,
            scale: isFocused ? 1.05 : 1,
          }}
          transition={{ duration: 0.3 }}
          className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition-opacity"
        />

        {/* Input */}
        <div className="relative flex items-center">
          {Icon && (
            <Icon className="absolute left-4 w-5 h-5 text-purple-400" />
          )}
          <input
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={`
              relative w-full bg-black/50 backdrop-blur-sm border border-purple-500/30
              hover:border-purple-500/60 focus:border-purple-500/80 focus:outline-none
              rounded-lg py-3 px-4 text-white placeholder-gray-500
              transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/30
              ${Icon ? 'pl-12' : ''}
              ${error ? 'border-red-500/50 focus:border-red-500/80' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400 mt-2"
        >
          {error}
        </motion.p>
      )}
    </motion.div>
  );
};

// Web3 Badge Component
export const Web3Badge = ({ 
  children, 
  variant = 'default',
  icon: Icon = null,
  className = '',
}) => {
  const variantClasses = {
    default: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
    success: 'bg-green-500/20 text-green-300 border-green-500/50',
    warning: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
    danger: 'bg-red-500/20 text-red-300 border-red-500/50',
    info: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`
        inline-flex items-center space-x-2 px-3 py-1 rounded-full
        border backdrop-blur-sm text-xs font-semibold
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span>{children}</span>
    </motion.div>
  );
};

// Web3 Modal Component
export const Web3Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  className = '',
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className={`
          backdrop-blur-xl bg-gradient-to-br from-purple-900/30 via-black/60 to-black/30
          rounded-2xl border border-purple-500/40 p-8 max-w-md w-full mx-4
          shadow-2xl shadow-purple-500/30
          ${className}
        `}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {title}
          </h2>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            ✕
          </motion.button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
};

// Web3 Stat Card Component
export const Web3StatCard = ({ 
  label, 
  value, 
  icon: Icon,
  change = null,
  color = 'purple',
}) => {
  const colorClasses = {
    purple: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30',
    blue: 'from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/30',
    green: 'from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30',
  };

  return (
    <Web3Card hover glowing>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-2">{label}</p>
          <div className="flex items-baseline space-x-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {value}
            </h3>
            {change && (
              <span className={`text-sm font-semibold ${change.positive ? 'text-green-400' : 'text-red-400'}`}>
                {change.positive ? '↑' : '↓'} {change.value}%
              </span>
            )}
          </div>
        </div>
        {Icon && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className={`p-3 rounded-lg bg-gradient-to-r ${colorClasses[color]}`}
          >
            <Icon className="w-6 h-6" />
          </motion.div>
        )}
      </div>
    </Web3Card>
  );
};

// Animated gradient text
export const GradientText = ({ children, className = '' }) => (
  <span className={`bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent ${className}`}>
    {children}
  </span>
);

// Animated glow border
export const GlowBorder = ({ children, className = '' }) => (
  <motion.div
    animate={{
      boxShadow: [
        '0 0 20px rgba(168, 85, 247, 0.3)',
        '0 0 30px rgba(236, 72, 153, 0.3)',
        '0 0 20px rgba(168, 85, 247, 0.3)',
      ],
    }}
    transition={{ duration: 3, repeat: Infinity }}
    className={`border border-purple-500/50 rounded-lg ${className}`}
  >
    {children}
  </motion.div>
);
