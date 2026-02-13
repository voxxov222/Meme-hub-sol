import { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { Keypair, SystemProgram, Transaction } from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  createInitializeMintInstruction,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
  getAssociatedTokenAddress,
} from '@solana/spl-token';
import { Header } from './Header';
import { HeroSection } from './HeroSection';
import { TokenConfigForm, TokenFormData } from './TokenConfigForm';
import { TokenPreview } from './TokenPreview';
import { CostEstimator } from './CostEstimator';
import { DeploymentProgress, DeploymentStage } from './DeploymentProgress';
import { TokenDashboard } from './TokenDashboard';
import { TokenGallery } from './TokenGallery';
import { toast } from 'sonner';

export const Launcher = () => {
  const { publicKey, sendTransaction, connected } = useWallet();
  const { connection } = useConnection();
  const [showForm, setShowForm] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentStage, setDeploymentStage] = useState<DeploymentStage>('signing');
  const [deployedTokenAddress, setDeployedTokenAddress] = useState<string>('');
  const [transactionHash, setTransactionHash] = useState<string>('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [deploymentError, setDeploymentError] = useState<string>('');

  const [formData, setFormData] = useState<TokenFormData>({
    name: '',
    symbol: '',
    supply: '',
    decimals: '9',
    description: '',
    logoFile: null,
    logoPreview: '',
    mintAuthority: '',
    freezeAuthority: '',
    metadataUri: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch wallet balance when connected
  useState(() => {
    if (publicKey && connected) {
      connection.getBalance(publicKey).then((balance) => {
        setWalletBalance(balance / 1e9); // Convert lamports to SOL
      });
    }
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Token name is required';
    }

    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Token symbol is required';
    } else if (!/^[A-Z]+$/.test(formData.symbol)) {
      newErrors.symbol = 'Symbol must be uppercase letters only';
    }

    if (!formData.supply.trim()) {
      newErrors.supply = 'Supply is required';
    } else if (!/^\d+$/.test(formData.supply)) {
      newErrors.supply = 'Supply must be a valid number';
    }

    if (!formData.decimals.trim()) {
      newErrors.decimals = 'Decimals is required';
    } else if (!/^\d+$/.test(formData.decimals) || parseInt(formData.decimals) > 9) {
      newErrors.decimals = 'Decimals must be a number between 0-9';
    }

    if (formData.logoFile && formData.logoFile.size > 2 * 1024 * 1024) {
      newErrors.logo = 'Logo file must be under 2MB';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDeploy = async () => {
    if (!connected || !publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!validateForm()) {
      toast.error('Please fix form errors before deploying');
      return;
    }

    setIsDeploying(true);
    setDeploymentError('');
    setDeploymentStage('signing');

    try {
      // Step 1: Signing Transaction
      const mintKeypair = Keypair.generate();
      const lamports = await getMinimumBalanceForRentExemptMint(connection);

      // Step 2: Create mint account
      setDeploymentStage('minting');
      
      const transaction = new Transaction().add(
        SystemProgram.createAccount({
          fromPubkey: publicKey,
          newAccountPubkey: mintKeypair.publicKey,
          space: MINT_SIZE,
          lamports,
          programId: TOKEN_PROGRAM_ID,
        }),
        createInitializeMintInstruction(
          mintKeypair.publicKey,
          parseInt(formData.decimals),
          publicKey,
          publicKey,
          TOKEN_PROGRAM_ID
        )
      );

      // Step 3: Send transaction
      const signature = await sendTransaction(transaction, connection, {
        signers: [mintKeypair],
      });

      setTransactionHash(signature);

      // Step 4: Wait for confirmation
      setDeploymentStage('metadata');
      await connection.confirmTransaction(signature, 'confirmed');

      // Step 5: Mint initial supply
      setDeploymentStage('finalizing');
      
      const associatedTokenAddress = await getAssociatedTokenAddress(
        mintKeypair.publicKey,
        publicKey
      );

      const mintTransaction = new Transaction().add(
        createAssociatedTokenAccountInstruction(
          publicKey,
          associatedTokenAddress,
          publicKey,
          mintKeypair.publicKey
        ),
        createMintToInstruction(
          mintKeypair.publicKey,
          associatedTokenAddress,
          publicKey,
          BigInt(formData.supply) * BigInt(Math.pow(10, parseInt(formData.decimals)))
        )
      );

      await sendTransaction(mintTransaction, connection);

      // Step 6: Success!
      setDeploymentStage('deployed');
      setDeployedTokenAddress(mintKeypair.publicKey.toBase58());
      
      toast.success('Token deployed successfully!');
    } catch (error: any) {
      console.error('Deployment error:', error);
      setDeploymentStage('error');
      setDeploymentError(error.message || 'Failed to deploy token');
      toast.error('Deployment failed. Please try again.');
    } finally {
      setIsDeploying(false);
    }
  };

  const handleCreateAnother = () => {
    setShowForm(false);
    setDeployedTokenAddress('');
    setTransactionHash('');
    setDeploymentStage('signing');
    setFormData({
      name: '',
      symbol: '',
      supply: '',
      decimals: '9',
      description: '',
      logoFile: null,
      logoPreview: '',
      mintAuthority: '',
      freezeAuthority: '',
      metadataUri: '',
    });
    setErrors({});
  };

  const canDeploy =
    connected &&
    formData.name &&
    formData.symbol &&
    formData.supply &&
    formData.decimals &&
    walletBalance >= 0.01;

  return (
    <div className="min-h-screen bg-space">
      <Header />

      <main>
        {!showForm && !deployedTokenAddress && (
          <>
            <HeroSection onCreateToken={() => setShowForm(true)} />
            <TokenGallery />
          </>
        )}

        {showForm && !isDeploying && !deployedTokenAddress && (
          <section className="py-20 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column: Form */}
                <div className="lg:col-span-2">
                  <TokenConfigForm
                    formData={formData}
                    setFormData={setFormData}
                    errors={errors}
                    onDeploy={handleDeploy}
                    isDeploying={isDeploying}
                    canDeploy={canDeploy}
                  />
                </div>

                {/* Right Column: Preview & Cost */}
                <div className="space-y-6">
                  <TokenPreview formData={formData} />
                  <CostEstimator walletBalance={walletBalance} />
                </div>
              </div>
            </div>
          </section>
        )}

        {isDeploying && (
          <section className="py-20 px-6">
            <div className="max-w-2xl mx-auto">
              <DeploymentProgress
                stage={deploymentStage}
                transactionHash={transactionHash}
                error={deploymentError}
              />
            </div>
          </section>
        )}

        {deployedTokenAddress && deploymentStage === 'deployed' && (
          <section className="py-20 px-6">
            <TokenDashboard
              tokenAddress={deployedTokenAddress}
              tokenName={formData.name}
              tokenSymbol={formData.symbol}
              logoUrl={formData.logoPreview}
              onCreateAnother={handleCreateAnother}
            />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#00d9ff]/20 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-[#e0e6ed]/60">
            Built on <span className="text-[#39ff14] font-mono">Solana</span> | Powered by{' '}
            <span className="text-gradient font-bold">Meme Power</span>
          </p>
        </div>
      </footer>
    </div>
  );
};
