import { motion } from 'framer-motion';
import { TokenFormData } from './TokenConfigForm';
import { Coins } from 'lucide-react';

interface TokenPreviewProps {
  formData: TokenFormData;
}

export const TokenPreview = ({ formData }: TokenPreviewProps) => {
  return (
    <motion.div
      className="glassmorphic-magenta rounded-2xl p-6 h-full"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
        <Coins className="w-5 h-5 text-neon-magenta" />
        Token Preview
      </h3>

      <div className="space-y-5">
        {/* Token Logo */}
        <div className="flex justify-center">
          {formData.logoPreview ? (
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-neon-magenta glow-magenta">
              <img
                src={formData.logoPreview}
                alt="Token preview"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-neon-cyan/20 to-neon-magenta/20 border-2 border-white/10 flex items-center justify-center">
              <span className="text-3xl font-bold text-white/20">
                {formData.symbol ? formData.symbol[0] : '?'}
              </span>
            </div>
          )}
        </div>

        {/* Token Name & Symbol */}
        <div className="text-center">
          <h4 className="text-2xl font-bold text-white mb-1">
            {formData.name || 'Token Name'}
          </h4>
          <p className="text-lg text-neon-cyan font-mono">
            ${formData.symbol || 'SYMBOL'}
          </p>
        </div>

        {/* Token Stats */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-neon-magenta/10">
          <div className="text-center">
            <p className="text-white/40 text-xs mb-1">Supply</p>
            <p className="text-white font-bold font-mono text-sm">
              {formData.supply ? Number(formData.supply).toLocaleString() : '0'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-white/40 text-xs mb-1">Decimals</p>
            <p className="text-white font-bold font-mono text-sm">
              {formData.decimals || '9'}
            </p>
          </div>
        </div>

        {/* Description */}
        {formData.description && (
          <div className="pt-4 border-t border-neon-magenta/10">
            <p className="text-white/40 text-xs mb-2">Description</p>
            <p className="text-white/80 text-sm leading-relaxed line-clamp-3">
              {formData.description}
            </p>
          </div>
        )}

        {/* Network Badge */}
        <div className="flex items-center justify-center gap-2 pt-3">
          <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
          <span className="text-neon-green text-xs font-mono">Solana Devnet</span>
        </div>
      </div>
    </motion.div>
  );
};
