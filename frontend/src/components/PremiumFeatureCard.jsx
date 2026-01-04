import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const PremiumFeatureCard = ({ feature, index }) => {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Map feature title to route path
  const getFeatureRoute = (title) => {
    const routeMap = {
      'Immutable Records': 'immutable-records',
      'Real-time Tracking': 'real-time-tracking',
      'Trust Score System': 'trust-score',
      'Fund Control': 'fund-control',
      'Validator Verification': 'validator-verification',
      'Analytics Dashboard': 'analytics-dashboard'
    };
    return `/feature/${routeMap[title] || title.toLowerCase().replace(/\s+/g, '-')}`;
  };

  const handleMouseMove = (e) => {
    if (!isHovered) return;

    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rotateY = ((mouseX - centerX) / centerX) * 10;
    const rotateX = -((mouseY - centerY) / centerY) * 10;

    setRotateX(rotateX);
    setRotateY(rotateY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <Link to={getFeatureRoute(feature.title)} className="no-underline block h-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: `${rotateX}deg`,
          rotateY: `${rotateY}deg`,
        }}
        className="relative group h-80"
      >
      {/* Subtle glow effect */}
      <motion.div
        animate={{
          opacity: isHovered ? 0.5 : 0,
          scale: isHovered ? 1.05 : 1,
        }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-2xl opacity-50 blur-xl -z-10"
      />

      {/* Card */}
      <div className="relative h-full bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-8 overflow-hidden hover:border-purple-500/60 transition-all duration-300">
        {/* Inner glow */}
        <motion.div
          animate={{
            opacity: isHovered ? 0.05 : 0,
          }}
          className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-2xl"
        />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col">
          <motion.div
            whileHover={{ scale: 1.2, rotate: 360 }}
            transition={{ duration: 0.6 }}
            className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center mb-6`}
          >
            <feature.icon className="w-7 h-7" />
          </motion.div>

          <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
          <p className="text-gray-300 leading-relaxed flex-grow mb-6">{feature.description}</p>

          <motion.div
            whileHover={{ x: 8 }}
            className="flex items-center space-x-2 text-purple-400 font-semibold"
          >
            <span>Explore</span>
            <ArrowRight className="w-4 h-4" />
          </motion.div>
        </div>

        {/* Shine effect on hover */}
        {isHovered && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
          />
        )}
      </div>
      </motion.div>
    </Link>
  );
};

export default PremiumFeatureCard;
