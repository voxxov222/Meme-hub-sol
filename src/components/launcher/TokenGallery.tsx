import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Copy, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Token {
  address: string;
  name: string;
  symbol: string;
  creator: string;
  timestamp: string;
  logoUrl?: string;
  supply: string;
}

// Mock data for demonstration
const mockTokens: Token[] = [
  {
    address: '5Gv8YCyLqzR1ZqUqjkZmKZ2ZjKkzZmZkZ2Z',
    name: 'Doge Killer',
    symbol: 'DGKR',
    creator: '7xKXt...9kJ2',
    timestamp: '2 minutes ago',
    logoUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=200&q=80',
    supply: '1,000,000',
  },
  {
    address: '8Hw9ZDymRszS2ZrVrjlAmLpMnRyRkZnRk',
    name: 'Pepe Finance',
    symbol: 'PEPEF',
    creator: '9xJMp...3kL9',
    timestamp: '15 minutes ago',
    logoUrl: 'https://images.unsplash.com/photo-1531512073830-ba890ca4eba2?w=200&q=80',
    supply: '10,000,000',
  },
  {
    address: '3Jx7ZEynStzV3ZsWskjPmMqRlZoRm1Rl',
    name: 'Moon Rocket',
    symbol: 'MOON',
    creator: '4xKPm...7kM3',
    timestamp: '1 hour ago',
    logoUrl: 'https://images.unsplash.com/photo-1518893063132-36e46dbe2428?w=200&q=80',
    supply: '500,000',
  },
  {
    address: '9Kx8ZFynTuzW4ZtXtljQnNrSmZpSn2Sn',
    name: 'Shiba Supreme',
    symbol: 'SHIBS',
    creator: '6xLNm...5kN7',
    timestamp: '2 hours ago',
    logoUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&q=80',
    supply: '5,000,000',
  },
  {
    address: '2Lx9ZGzoUvyX5ZuYumkRoPrTnZqTo3To',
    name: 'Diamond Hands',
    symbol: 'DHAND',
    creator: '8xMOm...9kO4',
    timestamp: '3 hours ago',
    logoUrl: 'https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=200&q=80',
    supply: '2,500,000',
  },
  {
    address: '4Mx0ZHzpVwyY6ZvZvnlSpQsToPrUp4Up',
    name: 'Wojak Token',
    symbol: 'WOJAK',
    creator: '5xNPn...2kP8',
    timestamp: '5 hours ago',
    logoUrl: 'https://images.unsplash.com/photo-1614028674026-a65e31bfd27c?w=200&q=80',
    supply: '7,500,000',
  },
];

export const TokenGallery = () => {
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
  };

  return (
    <section className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-4">Recently Launched Tokens</h2>
          <p className="text-xl text-[#e0e6ed]">
            Discover meme coins created by the community
          </p>
        </div>

        {/* Sort Controls */}
        <div className="flex justify-center gap-4 mb-12">
          <Button
            onClick={() => setSortBy('newest')}
            className={`px-6 py-3 rounded-xl transition-all ${
              sortBy === 'newest'
                ? 'bg-gradient-to-r from-[#00d9ff] to-[#ff006e] text-white'
                : 'glassmorphic text-[#e0e6ed] hover:text-white'
            }`}
          >
            Newest
          </Button>
          <Button
            onClick={() => setSortBy('popular')}
            className={`px-6 py-3 rounded-xl transition-all ${
              sortBy === 'popular'
                ? 'bg-gradient-to-r from-[#00d9ff] to-[#ff006e] text-white'
                : 'glassmorphic text-[#e0e6ed] hover:text-white'
            }`}
          >
            Most Minted
          </Button>
        </div>

        {/* Token Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockTokens.map((token, index) => (
            <motion.div
              key={token.address}
              className="glassmorphic rounded-2xl p-6 hover:glow-cyan transition-all duration-300 cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              {/* Token Header */}
              <div className="flex items-center gap-4 mb-4">
                {token.logoUrl ? (
                  <img
                    src={token.logoUrl}
                    alt={token.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#00d9ff]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00d9ff] to-[#ff006e] flex items-center justify-center text-2xl font-bold">
                    {token.symbol[0]}
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white">{token.name}</h3>
                  <p className="text-[#00d9ff] font-mono">${token.symbol}</p>
                </div>
              </div>

              {/* Token Stats */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#e0e6ed]/60">Supply</span>
                  <span className="text-white font-mono">{token.supply}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#e0e6ed]/60">Creator</span>
                  <code className="text-[#00d9ff] font-mono">{token.creator}</code>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#e0e6ed]/60">
                  <Clock className="w-3 h-3" />
                  {token.timestamp}
                </div>
              </div>

              {/* Token Address */}
              <div className="glassmorphic rounded-lg p-3 mb-4">
                <code className="text-[#00d9ff] text-xs font-mono break-all">
                  {token.address}
                </code>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={() => copyAddress(token.address)}
                  size="sm"
                  className="flex-1 glassmorphic hover:glow-cyan border-[#00d9ff]/30 text-white"
                  variant="outline"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button
                  onClick={() =>
                    window.open(
                      `https://solscan.io/token/${token.address}?cluster=devnet`,
                      '_blank'
                    )
                  }
                  size="sm"
                  className="flex-1 glassmorphic hover:glow-cyan border-[#00d9ff]/30 text-white"
                  variant="outline"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
