import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import { Rocket, Coins, History, LayoutDashboard } from 'lucide-react';
import { useEffect, useState } from 'react';

export type AppView = 'home' | 'create' | 'gallery';

interface HeaderProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

export const Header = ({ currentView, onViewChange }: HeaderProps) => {
  const { connected, publicKey } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    if (publicKey && connected) {
      connection.getBalance(publicKey).then((bal) => {
        setBalance(bal / 1e9);
      });
    } else {
      setBalance(null);
    }
  }, [publicKey, connected, connection]);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-deep-space/80 border-b border-neon-cyan/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.button
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => onViewChange('home')}
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-magenta flex items-center justify-center">
              <Rocket className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-magenta"
                animate={{ opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ filter: 'blur(8px)' }}
              />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-white leading-tight">
                Meme Launcher
              </h1>
              <p className="text-[10px] text-neon-cyan font-mono tracking-wider">
                SOLANA DEVNET
              </p>
            </div>
          </motion.button>

          {/* Navigation */}
          <motion.nav
            className="hidden md:flex items-center gap-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <NavButton
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Dashboard"
              active={currentView === 'home'}
              onClick={() => onViewChange('home')}
            />
            <NavButton
              icon={<Coins className="w-4 h-4" />}
              label="Create Token"
              active={currentView === 'create'}
              onClick={() => onViewChange('create')}
            />
            <NavButton
              icon={<History className="w-4 h-4" />}
              label="Gallery"
              active={currentView === 'gallery'}
              onClick={() => onViewChange('gallery')}
            />
          </motion.nav>

          {/* Wallet Section */}
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {connected && publicKey && (
              <div className="hidden lg:flex items-center gap-3">
                {balance !== null && (
                  <div className="glassmorphic-green px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                    <span className="text-neon-green font-mono text-sm font-semibold">
                      {balance.toFixed(4)} SOL
                    </span>
                  </div>
                )}
                <div className="glassmorphic px-3 py-1.5 rounded-lg">
                  <span className="text-white/70 font-mono text-sm">
                    {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
                  </span>
                </div>
              </div>
            )}
            <WalletMultiButton />
          </motion.div>
        </div>

        {/* Mobile Nav */}
        {connected && (
          <div className="flex md:hidden items-center gap-1 mt-3 -mx-1">
            <NavButton
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Home"
              active={currentView === 'home'}
              onClick={() => onViewChange('home')}
              compact
            />
            <NavButton
              icon={<Coins className="w-4 h-4" />}
              label="Create"
              active={currentView === 'create'}
              onClick={() => onViewChange('create')}
              compact
            />
            <NavButton
              icon={<History className="w-4 h-4" />}
              label="Gallery"
              active={currentView === 'gallery'}
              onClick={() => onViewChange('gallery')}
              compact
            />
          </div>
        )}
      </div>
    </header>
  );
};

function NavButton({
  icon,
  label,
  active,
  onClick,
  compact,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
        compact ? 'flex-1 justify-center' : ''
      } ${
        active
          ? 'text-neon-cyan bg-neon-cyan/10'
          : 'text-white/50 hover:text-white/80 hover:bg-white/5'
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && (
        <motion.div
          className="absolute bottom-0 left-2 right-2 h-0.5 bg-neon-cyan rounded-full"
          layoutId="nav-indicator"
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
    </button>
  );
}
