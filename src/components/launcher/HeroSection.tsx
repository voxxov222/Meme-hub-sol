import { motion } from 'framer-motion';
import { Rocket, Zap, Shield, TrendingUp } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';

interface HeroSectionProps {
  onCreateToken: () => void;
}

export const HeroSection = ({ onCreateToken }: HeroSectionProps) => {
  const { connected } = useWallet();

  const features = [
    { icon: <Zap className="w-5 h-5" />, label: 'Instant Minting', desc: 'Deploy in seconds' },
    { icon: <Shield className="w-5 h-5" />, label: 'Secure', desc: 'On-chain verified' },
    { icon: <TrendingUp className="w-5 h-5" />, label: 'Low Cost', desc: '~0.01 SOL' },
  ];

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 glassmorphic-green px-4 py-2 rounded-full mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="text-neon-green text-sm font-mono">Solana Devnet • Live</span>
          </motion.div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold mb-6 leading-[0.95] tracking-tight">
            Launch Your
            <br />
            <span className="text-gradient">Meme Coin</span>
            <br />
            <span className="text-white/90">on Solana</span>
          </h1>

          <motion.p
            className="text-lg sm:text-xl text-white/60 mb-12 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            Create, mint, and deploy custom SPL tokens on the Solana blockchain
            with zero coding knowledge. Your meme empire starts here.
          </motion.p>

          {/* CTA Button */}
          <motion.button
            onClick={onCreateToken}
            className="group relative px-10 py-5 text-lg font-bold text-white rounded-2xl overflow-hidden transition-all duration-300"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Button background */}
            <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan to-neon-magenta" />
            <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan to-neon-magenta opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
            <span className="relative z-10 flex items-center gap-3">
              <Rocket className="w-5 h-5" />
              {connected ? 'Launch Your Token' : 'Connect Wallet & Launch'}
            </span>
          </motion.button>

          {/* Feature pills */}
          <motion.div
            className="flex flex-wrap justify-center gap-4 mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.label}
                className="glassmorphic px-5 py-3 rounded-xl flex items-center gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                whileHover={{ y: -2, borderColor: 'rgba(0, 240, 255, 0.3)' }}
              >
                <div className="text-neon-cyan">{feature.icon}</div>
                <div className="text-left">
                  <p className="text-white text-sm font-semibold">{feature.label}</p>
                  <p className="text-white/40 text-xs">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            {[
              { value: '10K+', label: 'Tokens Created' },
              { value: '<1s', label: 'Deploy Time' },
              { value: '0.01', label: 'SOL Cost' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-bold text-gradient font-mono">{stat.value}</p>
                <p className="text-xs text-white/40 mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
