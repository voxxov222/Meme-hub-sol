import { motion } from 'framer-motion';
import { DollarSign, Wallet } from 'lucide-react';

interface CostEstimatorProps {
  walletBalance?: number;
}

export const CostEstimator = ({ walletBalance = 0 }: CostEstimatorProps) => {
  const estimatedCost = 0.01;
  const hasSufficientBalance = walletBalance >= estimatedCost;

  return (
    <motion.div
      className="glassmorphic rounded-2xl p-6 h-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
        <DollarSign className="w-5 h-5 text-neon-cyan" />
        Cost Breakdown
      </h3>

      <div className="space-y-4">
        {/* Fee items */}
        <div className="space-y-3">
          {[
            { label: 'Mint Account Rent', value: '0.00145' },
            { label: 'ATA Creation', value: '0.00204' },
            { label: 'Transaction Fee', value: '0.00010' },
            { label: 'Network Priority', value: '0.00541' },
          ].map((fee) => (
            <div
              key={fee.label}
              className="flex justify-between items-center text-sm"
            >
              <span className="text-white/50">{fee.label}</span>
              <span className="text-white/70 font-mono">{fee.value} SOL</span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="border-t border-neon-cyan/10 pt-4">
          <div className="flex justify-between items-center">
            <span className="text-white font-semibold">Total Estimated</span>
            <span className="text-xl font-bold text-neon-cyan font-mono">
              ~{estimatedCost.toFixed(4)} SOL
            </span>
          </div>
        </div>

        {/* Wallet Balance */}
        <div className="border-t border-neon-cyan/10 pt-4">
          <div className="flex justify-between items-center">
            <span className="text-white/60 flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Your Balance
            </span>
            <span
              className={`text-lg font-bold font-mono ${
                hasSufficientBalance ? 'text-neon-green' : 'text-neon-magenta'
              }`}
            >
              {walletBalance.toFixed(4)} SOL
            </span>
          </div>

          {!hasSufficientBalance && walletBalance > 0 && (
            <p className="text-neon-magenta text-xs mt-2">
              ⚠ Insufficient balance. Please add more SOL.
            </p>
          )}

          {hasSufficientBalance && (
            <p className="text-neon-green text-xs mt-2">
              ✓ Sufficient balance for deployment
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
