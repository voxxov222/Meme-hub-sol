import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2, AlertTriangle } from 'lucide-react';
import { DeploymentConsole, ConsoleLog, createLog } from './DeploymentConsole';
import { Button } from '@/components/ui/button';

export type DeploymentStage =
  | 'signing'
  | 'minting'
  | 'metadata'
  | 'finalizing'
  | 'deployed'
  | 'error';

interface DeploymentProgressProps {
  stage: DeploymentStage;
  transactionHash?: string;
  error?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
}

const stages = [
  { id: 'signing', label: 'Signing Transaction', desc: 'Requesting wallet approval' },
  { id: 'minting', label: 'Creating Mint', desc: 'Deploying token mint account' },
  { id: 'metadata', label: 'Confirming', desc: 'Waiting for blockchain confirmation' },
  { id: 'finalizing', label: 'Minting Supply', desc: 'Minting initial token supply' },
  { id: 'deployed', label: 'Deployed!', desc: 'Token is live on Solana' },
];

export const DeploymentProgress = ({
  stage,
  transactionHash,
  error,
  onRetry,
  onGoHome,
}: DeploymentProgressProps) => {
  const currentStageIndex = stages.findIndex((s) => s.id === stage);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);

  useEffect(() => {
    // Generate logs based on deployment stage
    const newLogs: ConsoleLog[] = [];

    if (stage === 'signing' || currentStageIndex >= 0) {
      newLogs.push(createLog('Initializing deployment pipeline...', 'system'));
      newLogs.push(createLog('Connecting to Solana Devnet RPC...', 'info'));
      newLogs.push(createLog('Requesting wallet signature...', 'info'));
    }

    if (stage === 'minting' || currentStageIndex >= 1) {
      newLogs.push(createLog('Wallet signature received ✓', 'success'));
      newLogs.push(createLog('Generating mint keypair...', 'info'));
      newLogs.push(createLog('Creating SystemProgram.createAccount instruction', 'info'));
      newLogs.push(createLog('Creating InitializeMint instruction', 'info'));
      newLogs.push(createLog('Submitting transaction to network...', 'info'));
    }

    if (stage === 'metadata' || currentStageIndex >= 2) {
      if (transactionHash) {
        newLogs.push(createLog(`TX: ${transactionHash.slice(0, 40)}...`, 'success'));
      }
      newLogs.push(createLog('Waiting for transaction confirmation...', 'info'));
      newLogs.push(createLog('Block finality: confirmed', 'info'));
    }

    if (stage === 'finalizing' || currentStageIndex >= 3) {
      newLogs.push(createLog('Transaction confirmed ✓', 'success'));
      newLogs.push(createLog('Creating Associated Token Account...', 'info'));
      newLogs.push(createLog('Minting initial supply to ATA...', 'info'));
    }

    if (stage === 'deployed') {
      newLogs.push(createLog('Supply minted successfully ✓', 'success'));
      newLogs.push(createLog('═══════════════════════════════════', 'system'));
      newLogs.push(createLog('TOKEN DEPLOYMENT COMPLETE', 'success'));
      newLogs.push(createLog('═══════════════════════════════════', 'system'));
    }

    if (stage === 'error') {
      newLogs.push(createLog(`Deployment failed: ${error || 'Unknown error'}`, 'error'));
      newLogs.push(createLog('Transaction rolled back', 'warning'));
    }

    setConsoleLogs(newLogs);
  }, [stage, transactionHash, error, currentStageIndex]);

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="glassmorphic rounded-2xl p-6 sm:p-8">
        <h3 className="text-2xl font-bold mb-2 text-center">
          {stage === 'error' ? 'Deployment Failed' : stage === 'deployed' ? 'Deployment Complete!' : 'Deploying Your Token'}
        </h3>
        <p className="text-white/40 text-center text-sm mb-8">
          {stage === 'error'
            ? 'An error occurred during deployment'
            : stage === 'deployed'
            ? 'Your token is now live on Solana'
            : 'Please do not close this window'}
        </p>

        {stage === 'error' ? (
          <div className="glassmorphic-magenta rounded-xl p-6 text-center mb-6">
            <AlertTriangle className="w-12 h-12 text-neon-magenta mx-auto mb-3" />
            <p className="text-neon-magenta text-lg font-semibold mb-2">Transaction Failed</p>
            <p className="text-white/60 text-sm">{error}</p>
            <div className="flex gap-3 justify-center mt-6">
              {onRetry && (
                <Button
                  onClick={onRetry}
                  className="bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 text-white font-semibold px-6 h-10 rounded-xl"
                >
                  Retry Deployment
                </Button>
              )}
              {onGoHome && (
                <Button
                  onClick={onGoHome}
                  variant="ghost"
                  className="text-white/50 hover:text-white hover:bg-white/5 rounded-xl"
                >
                  Go to Dashboard
                </Button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="relative mb-8">
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-full"
                  initial={{ width: '0%' }}
                  animate={{
                    width: `${((currentStageIndex + 1) / stages.length) * 100}%`,
                  }}
                  transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
              <p className="text-center text-xs text-white/30 mt-2 font-mono">
                {Math.round(((currentStageIndex + 1) / stages.length) * 100)}%
              </p>
            </div>

            {/* Stage Steps */}
            <div className="space-y-3">
              {stages.map((s, index) => {
                const isCompleted = index < currentStageIndex;
                const isCurrent = index === currentStageIndex;

                return (
                  <motion.div
                    key={s.id}
                    className={`flex items-center gap-4 p-3 rounded-xl transition-all ${
                      isCurrent
                        ? 'glassmorphic glow-cyan'
                        : isCompleted
                        ? 'bg-white/[0.02]'
                        : 'opacity-30'
                    }`}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: isCurrent || isCompleted ? 1 : 0.3 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isCompleted
                          ? 'bg-neon-green/10 border border-neon-green/30'
                          : isCurrent
                          ? 'bg-neon-cyan/10 border border-neon-cyan/30'
                          : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4 text-neon-green" />
                      ) : isCurrent ? (
                        <Loader2 className="w-4 h-4 text-neon-cyan animate-spin" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-white/20" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          isCurrent ? 'text-white' : isCompleted ? 'text-white/70' : 'text-white/30'
                        }`}
                      >
                        {s.label}
                      </p>
                      <p className="text-xs text-white/30">{s.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Terminal Console */}
      <DeploymentConsole
        logs={consoleLogs}
        isActive={stage !== 'deployed' && stage !== 'error'}
      />

      {/* Transaction Hash */}
      {transactionHash && (
        <motion.div
          className="glassmorphic rounded-xl p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-white/40 text-xs mb-2">Transaction Signature</p>
          <div className="flex items-center gap-2">
            <code className="text-neon-cyan text-xs font-mono break-all flex-1">
              {transactionHash}
            </code>
            <a
              href={`https://solscan.io/tx/${transactionHash}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neon-cyan/60 hover:text-neon-cyan text-xs underline flex-shrink-0"
            >
              View →
            </a>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
