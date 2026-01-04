import { motion } from 'framer-motion';
import { Send, Lock, CheckCircle, TrendingUp } from 'lucide-react';

export const TransparencyFlow = () => {
  const steps = [
    { icon: Send, label: 'Donate', description: 'Fund locked in smart contract' },
    { icon: Lock, label: 'Secure', description: 'Multi-signature verification' },
    { icon: CheckCircle, label: 'Verify', description: 'Validators confirm milestone' },
    { icon: TrendingUp, label: 'Impact', description: 'Track real-world results' }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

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
            The Transparency Flow
          </h2>
          <p className="text-xl text-gray-300">From donation to real-world impact, tracked on-chain</p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-4 gap-8 relative"
        >
          {steps.map((step, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="relative"
            >
              {/* Connecting line */}
              {index < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.15, duration: 0.6 }}
                  origin="left"
                  className="hidden md:block absolute top-20 left-1/2 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"
                />
              )}

              <motion.div
                whileHover={{ y: -10 }}
                className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-purple-500/30 rounded-xl p-8 hover:border-purple-500/60 transition-all duration-300 group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />

                <div className="relative z-10">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-16 h-16 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl flex items-center justify-center mb-4 mx-auto"
                  >
                    <step.icon className="w-8 h-8 text-purple-400" />
                  </motion.div>

                  <h3 className="text-lg font-bold text-white text-center mb-2">{step.label}</h3>
                  <p className="text-sm text-gray-400 text-center">{step.description}</p>

                  {/* Step number */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 + 0.3 }}
                    className="absolute -top-4 -right-4 w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  >
                    {index + 1}
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl text-center max-w-2xl mx-auto"
        >
          <p className="text-gray-300">
            Every step is recorded immutably on the blockchain. No fraud. No delays. Full transparency.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TransparencyFlow;
