import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';

export interface ConsoleLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning' | 'system';
}

interface DeploymentConsoleProps {
  logs: ConsoleLog[];
  isActive: boolean;
}

const typeColors: Record<string, string> = {
  info: 'text-neon-cyan',
  success: 'text-neon-green',
  error: 'text-neon-magenta',
  warning: 'text-yellow-400',
  system: 'text-white/50',
};

const typePrefixes: Record<string, string> = {
  info: '[INFO]',
  success: '[SUCCESS]',
  error: '[ERROR]',
  warning: '[WARN]',
  system: '[SYS]',
};

export const DeploymentConsole = ({ logs, isActive }: DeploymentConsoleProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 530);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="terminal-bg rounded-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/40 border-b border-neon-cyan/10">
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex items-center gap-2 text-neon-cyan/70 text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" />
            <span>deployment_console</span>
          </div>
        </div>
        {isActive && (
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full bg-neon-green"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className="text-xs font-mono text-neon-green/70">LIVE</span>
          </div>
        )}
      </div>

      {/* Console Content */}
      <div
        ref={scrollRef}
        className="p-4 font-mono text-xs max-h-[350px] overflow-y-auto space-y-1"
      >
        {/* Startup banner */}
        <div className="text-neon-cyan/40 mb-3 whitespace-pre">
{`╔══════════════════════════════════════════╗
║   SOLANA MEME LAUNCHER v1.0.0           ║
║   Token Deployment Console               ║
╚══════════════════════════════════════════╝`}
        </div>

        {logs.map((log, index) => (
          <motion.div
            key={log.id}
            className="flex gap-2"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.02 }}
          >
            <span className="text-white/20 flex-shrink-0">{log.timestamp}</span>
            <span className={`flex-shrink-0 ${typeColors[log.type]}`}>
              {typePrefixes[log.type]}
            </span>
            <span className={`${typeColors[log.type]} opacity-90`}>{log.message}</span>
          </motion.div>
        ))}

        {/* Blinking cursor */}
        {isActive && (
          <div className="flex items-center gap-1 mt-2">
            <span className="text-neon-cyan">{'>'}</span>
            <span
              className={`inline-block w-2 h-4 bg-neon-cyan transition-opacity ${
                showCursor ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Helper to generate console logs for deployment stages
export function createLog(
  message: string,
  type: ConsoleLog['type'] = 'info'
): ConsoleLog {
  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp,
    message,
    type,
  };
}
