import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Copy, ExternalLink, Share2, Twitter, Plus, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';

interface TokenDashboardProps {
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  logoUrl?: string;
  supply?: string;
  decimals?: string;
  transactionHash?: string;
  onCreateAnother: () => void;
  onGoHome: () => void;
}

export const TokenDashboard = ({
  tokenAddress,
  tokenName,
  tokenSymbol,
  logoUrl,
  supply,
  decimals,
  transactionHash,
  onCreateAnother,
  onGoHome,
}: TokenDashboardProps) => {
  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ['#00f0ff', '#ff006e', '#39ff14'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const shareOnTwitter = () => {
    const text = `Just launched $${tokenSymbol} (${tokenName}) on Solana! 🚀\n\nToken: ${tokenAddress}\n\nvia Solana Meme Launcher`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  const openExplorer = () => {
    window.open(
      `https://solscan.io/token/${tokenAddress}?cluster=devnet`,
      '_blank'
    );
  };

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Success Header */}
      <div className="text-center mb-8">
        <motion.div
          className="text-7xl mb-4"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        >
          🎉
        </motion.div>
        <h2 className="text-4xl sm:text-5xl font-bold mb-3 text-gradient">
          Token Deployed!
        </h2>
        <p className="text-white/50 text-lg">
          Your meme coin is now live on Solana
        </p>
      </div>

      {/* Token Card */}
      <motion.div
        className="glassmorphic rounded-2xl p-6 mb-6 hud-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center gap-5 mb-6">
          {logoUrl ? (
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-neon-magenta glow-magenta flex-shrink-0">
              <img src={logoUrl} alt={tokenName} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-white">
                {tokenSymbol[0]}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-2xl font-bold text-white">{tokenName}</h3>
            <p className="text-lg text-neon-cyan font-mono">${tokenSymbol}</p>
            <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
              {supply && <span className="font-mono">Supply: {Number(supply).toLocaleString()}</span>}
              {decimals && <span className="font-mono">Decimals: {decimals}</span>}
            </div>
          </div>
        </div>

        {/* Token Address */}
        <div className="space-y-3">
          <div>
            <p className="text-white/40 text-xs mb-1.5">Token Address</p>
            <div className="flex items-center gap-2 bg-black/20 rounded-lg p-3">
              <code className="flex-1 text-neon-cyan font-mono text-xs break-all">
                {tokenAddress}
              </code>
              <button
                onClick={() => copyToClipboard(tokenAddress, 'Token address')}
                className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-neon-cyan transition-colors flex-shrink-0"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          {transactionHash && (
            <div>
              <p className="text-white/40 text-xs mb-1.5">Transaction</p>
              <div className="flex items-center gap-2 bg-black/20 rounded-lg p-3">
                <code className="flex-1 text-white/60 font-mono text-xs break-all">
                  {transactionHash}
                </code>
                <button
                  onClick={() => copyToClipboard(transactionHash, 'Transaction hash')}
                  className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-neon-cyan transition-colors flex-shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className="grid grid-cols-3 gap-3 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Button
          onClick={openExplorer}
          className="glassmorphic hover:glow-cyan h-12 text-white border-neon-cyan/20 text-sm"
          variant="outline"
        >
          <ExternalLink className="w-4 h-4 mr-1.5" />
          Solscan
        </Button>
        <Button
          onClick={shareOnTwitter}
          className="glassmorphic hover:glow-cyan h-12 text-white border-neon-cyan/20 text-sm"
          variant="outline"
        >
          <Twitter className="w-4 h-4 mr-1.5" />
          Share
        </Button>
        <Button
          onClick={() => copyToClipboard(tokenAddress, 'Token address')}
          className="glassmorphic hover:glow-cyan h-12 text-white border-neon-cyan/20 text-sm"
          variant="outline"
        >
          <Share2 className="w-4 h-4 mr-1.5" />
          Copy
        </Button>
      </motion.div>

      {/* Next Actions */}
      <motion.div
        className="space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={onCreateAnother}
          className="w-full h-14 text-lg font-bold bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 transition-all duration-300 rounded-xl"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Another Token
        </Button>
        <Button
          onClick={onGoHome}
          variant="ghost"
          className="w-full h-12 text-white/40 hover:text-white hover:bg-white/5 rounded-xl"
        >
          <LayoutDashboard className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
      </motion.div>

      {/* Info */}
      <motion.div
        className="mt-6 glassmorphic-green rounded-xl p-4 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <p className="text-white/50 text-xs">
          Deployed on{' '}
          <span className="text-neon-green font-mono">Solana Devnet</span>
          . For mainnet deployment, switch networks and ensure sufficient SOL.
        </p>
      </motion.div>
    </motion.div>
  );
};
