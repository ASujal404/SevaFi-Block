import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useAlert } from '../contexts/AlertContext';
import { Heart, Building2, CheckCircle, Loader } from 'lucide-react';
import { GradientText, GlowBorder } from '../components/Web3Components';

const RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const { updateUserRole } = useAuth();
  const { showError, showSuccess } = useAlert();
  const navigate = useNavigate();

  const roles = [
    {
      id: 'donor',
      name: 'Donor',
      description: 'Contribute funds to support NGO initiatives and create lasting impact',
      icon: Heart,
      gradient: 'from-red-500 via-pink-500 to-rose-500',
      borderColor: 'border-pink-500/40',
      glowColor: 'rgba(236, 72, 153, 0.3)',
    },
    {
      id: 'ngo',
      name: 'NGO',
      description: 'Create and manage fundraising campaigns with transparency',
      icon: Building2,
      gradient: 'from-blue-500 via-cyan-500 to-teal-500',
      borderColor: 'border-cyan-500/40',
      glowColor: 'rgba(34, 211, 238, 0.3)',
    },
    {
      id: 'validator',
      name: 'Validator',
      description: 'Verify and approve milestone completions with integrity',
      icon: CheckCircle,
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      borderColor: 'border-green-500/40',
      glowColor: 'rgba(34, 197, 94, 0.3)',
    },
  ];

  const handleRoleSelect = async (roleId) => {
    setLoading(true);
    try {
      await updateUserRole(roleId);
      showSuccess(`Role set to ${roleId}`);
      navigate('/');
    } catch (error) {
      showError(error.message || 'Failed to set role');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Animated grid background */}
      <div className="absolute inset-0 -z-10 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-transparent to-pink-500" />
      </div>

      <motion.div
        className="w-full max-w-5xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <h1 className="text-5xl font-bold mb-4">
            <GradientText>Choose Your Role</GradientText>
          </h1>
          <p className="text-gray-400 text-lg">
            Select how you'd like to participate in the SevaFi ecosystem
          </p>
        </motion.div>

        {/* Role Cards */}
        <motion.div
          className="grid md:grid-cols-3 gap-6 lg:gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <motion.div
                key={role.id}
                variants={itemVariants}
                className="h-full"
              >
                <motion.button
                  onClick={() => setSelectedRole(role.id)}
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  animate={isSelected ? {
                    boxShadow: `0 0 30px ${role.glowColor}`,
                  } : {
                    boxShadow: '0 0 0px rgba(0,0,0,0)',
                  }}
                  className={`relative w-full h-full p-8 rounded-2xl border transition-all duration-300 backdrop-blur-xl
                    ${isSelected
                      ? `${role.borderColor} bg-gradient-to-br from-purple-900/40 via-black/50 to-black/20 shadow-2xl`
                      : 'border-purple-500/20 bg-gradient-to-br from-purple-900/10 via-black/20 to-transparent hover:border-purple-500/40'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {/* Animated gradient background for selected */}
                  {isSelected && (
                    <motion.div
                      className={`absolute inset-0 bg-gradient-to-br ${role.gradient} opacity-5 rounded-2xl`}
                      animate={{ opacity: [0.05, 0.15, 0.05] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                  )}

                  <div className="relative z-10">
                    {/* Icon with glow */}
                    <motion.div
                      className={`w-20 h-20 rounded-full bg-gradient-to-br ${role.gradient} flex items-center justify-center mb-6 mx-auto shadow-lg`}
                      animate={isSelected ? {
                        boxShadow: [
                          `0 0 20px ${role.glowColor}`,
                          `0 0 40px ${role.glowColor}`,
                          `0 0 20px ${role.glowColor}`,
                        ],
                      } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Icon className="w-10 h-10 text-white" />
                    </motion.div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold text-white mb-3">{role.name}</h3>
                    <p className="text-gray-300 text-sm mb-8 leading-relaxed">{role.description}</p>

                    {/* Select/Confirm Button */}
                    <motion.button
                      onClick={() => handleRoleSelect(role.id)}
                      disabled={loading || !isSelected}
                      whileHover={isSelected ? { scale: 1.05 } : {}}
                      whileTap={isSelected ? { scale: 0.95 } : {}}
                      className={`w-full py-3 rounded-lg font-semibold transition-all ${
                        isSelected
                          ? `bg-gradient-to-r ${role.gradient} text-white shadow-lg hover:shadow-xl`
                          : 'bg-purple-500/10 text-gray-400 border border-purple-500/20'
                      } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                    >
                      {loading && isSelected && <Loader className="w-4 h-4 animate-spin" />}
                      {isSelected ? 'Confirm Role' : 'Select'}
                    </motion.button>
                  </div>
                </motion.button>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Info */}
        <motion.p
          className="text-center text-gray-400 text-sm mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          You can change your role anytime from your profile settings
        </motion.p>
      </motion.div>
    </div>
  );
};

export default RoleSelection;
