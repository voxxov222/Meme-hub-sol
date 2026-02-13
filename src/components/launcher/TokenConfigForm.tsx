import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Image,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { StepIndicator, WizardStep } from './StepIndicator';
import { TokenPreview } from './TokenPreview';
import { CostEstimator } from './CostEstimator';
import { SmartContractPreview } from './SmartContractPreview';

export interface TokenFormData {
  name: string;
  symbol: string;
  supply: string;
  decimals: string;
  description: string;
  logoFile: File | null;
  logoPreview: string;
  mintAuthority: string;
  freezeAuthority: string;
  metadataUri: string;
}

interface TokenConfigFormProps {
  formData: TokenFormData;
  setFormData: (data: TokenFormData) => void;
  errors: Record<string, string>;
  setErrors: (errors: Record<string, string>) => void;
  onDeploy: () => void;
  isDeploying: boolean;
  canDeploy: boolean;
  walletBalance: number;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

export const TokenConfigForm = ({
  formData,
  setFormData,
  errors,
  setErrors,
  onDeploy,
  isDeploying,
  canDeploy,
  walletBalance,
}: TokenConfigFormProps) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>('metadata');
  const [direction, setDirection] = useState(0);

  const updateField = (field: keyof TokenFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear error when user types
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) {
          setErrors({ ...errors, logo: 'Logo file must be under 2MB' });
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData({
            ...formData,
            logoFile: file,
            logoPreview: reader.result as string,
          });
        };
        reader.readAsDataURL(file);
      }
    },
    [formData, errors, setFormData, setErrors]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        if (file.size > 2 * 1024 * 1024) {
          setErrors({ ...errors, logo: 'Logo file must be under 2MB' });
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData({
            ...formData,
            logoFile: file,
            logoPreview: reader.result as string,
          });
        };
        reader.readAsDataURL(file);
      }
    },
    [formData, errors, setFormData, setErrors]
  );

  const removeLogo = () => {
    setFormData({ ...formData, logoFile: null, logoPreview: '' });
  };

  const validateStep = (step: WizardStep): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 'metadata') {
      if (!formData.name.trim()) newErrors.name = 'Token name is required';
      if (!formData.symbol.trim()) {
        newErrors.symbol = 'Token symbol is required';
      } else if (!/^[A-Z]+$/.test(formData.symbol)) {
        newErrors.symbol = 'Symbol must be uppercase letters only';
      }
    }

    if (step === 'economics') {
      if (!formData.supply.trim()) {
        newErrors.supply = 'Supply is required';
      } else if (!/^\d+$/.test(formData.supply)) {
        newErrors.supply = 'Supply must be a valid number';
      } else if (BigInt(formData.supply) <= 0n) {
        newErrors.supply = 'Supply must be greater than 0';
      }
      if (!formData.decimals.trim()) {
        newErrors.decimals = 'Decimals is required';
      } else if (
        !/^\d+$/.test(formData.decimals) ||
        parseInt(formData.decimals) > 9
      ) {
        newErrors.decimals = 'Decimals must be between 0-9';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goNext = () => {
    if (!validateStep(currentStep)) return;
    setDirection(1);
    const steps: WizardStep[] = ['metadata', 'economics', 'review', 'deploy'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const goBack = () => {
    setDirection(-1);
    const steps: WizardStep[] = ['metadata', 'economics', 'review', 'deploy'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const goToStep = (step: WizardStep) => {
    const steps: WizardStep[] = ['metadata', 'economics', 'review', 'deploy'];
    const targetIndex = steps.indexOf(step);
    const currentIndex = steps.indexOf(currentStep);
    setDirection(targetIndex > currentIndex ? 1 : -1);
    setCurrentStep(step);
  };

  return (
    <motion.div
      className="w-full max-w-4xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <StepIndicator currentStep={currentStep} onStepClick={goToStep} />

      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          {currentStep === 'metadata' && (
            <motion.div
              key="metadata"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="glassmorphic rounded-2xl p-6 sm:p-8">
                <h2 className="text-3xl font-bold mb-2">Token Metadata</h2>
                <p className="text-white/50 mb-8">
                  Define your meme coin's identity
                </p>

                <div className="space-y-6">
                  {/* Token Name */}
                  <div>
                    <Label
                      htmlFor="name"
                      className="text-white/80 text-sm mb-2 block"
                    >
                      Token Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="e.g., Doge Killer"
                      className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/25 h-12"
                    />
                    {errors.name && (
                      <p className="text-neon-magenta text-sm mt-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Token Symbol */}
                  <div>
                    <Label
                      htmlFor="symbol"
                      className="text-white/80 text-sm mb-2 block"
                    >
                      Token Symbol *
                    </Label>
                    <Input
                      id="symbol"
                      value={formData.symbol}
                      onChange={(e) =>
                        updateField('symbol', e.target.value.toUpperCase())
                      }
                      placeholder="e.g., DGKR"
                      maxLength={10}
                      className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/25 h-12 uppercase"
                    />
                    {errors.symbol && (
                      <p className="text-neon-magenta text-sm mt-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.symbol}
                      </p>
                    )}
                  </div>

                  {/* Logo Upload */}
                  <div>
                    <Label className="text-white/80 text-sm mb-2 block">
                      Token Logo
                    </Label>
                    <div className="flex gap-4 items-start">
                      {!formData.logoPreview ? (
                        <label
                          htmlFor="logo"
                          className="cursor-pointer w-full border-2 border-dashed border-white/10 hover:border-neon-cyan/50 rounded-xl p-8 transition-colors"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={handleDrop}
                        >
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-14 h-14 rounded-full bg-neon-cyan/10 flex items-center justify-center">
                              <Upload className="w-6 h-6 text-neon-cyan" />
                            </div>
                            <div className="text-center">
                              <span className="text-white/70 text-sm">
                                Drag & drop or click to upload
                              </span>
                              <p className="text-white/30 text-xs mt-1">
                                PNG, JPG up to 2MB
                              </p>
                            </div>
                          </div>
                          <input
                            id="logo"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="relative w-full flex items-center gap-4 glassmorphic rounded-xl p-4">
                          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-neon-cyan flex-shrink-0">
                            <img
                              src={formData.logoPreview}
                              alt="Token logo"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Image className="w-4 h-4 text-neon-cyan" />
                              <span className="text-white/80 text-sm truncate">
                                {formData.logoFile?.name}
                              </span>
                            </div>
                            <p className="text-white/30 text-xs mt-1">
                              {formData.logoFile &&
                                `${(formData.logoFile.size / 1024).toFixed(
                                  1
                                )} KB`}
                            </p>
                          </div>
                          <button
                            onClick={removeLogo}
                            className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
                    {errors.logo && (
                      <p className="text-neon-magenta text-sm mt-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.logo}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <Label
                      htmlFor="description"
                      className="text-white/80 text-sm mb-2 block"
                    >
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        updateField('description', e.target.value)
                      }
                      placeholder="Tell the world about your meme coin..."
                      rows={3}
                      className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/25 resize-none"
                    />
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-end mt-8">
                  <Button
                    onClick={goNext}
                    className="bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 text-white font-semibold px-8 h-12 rounded-xl"
                  >
                    Next: Economics
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'economics' && (
            <motion.div
              key="economics"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="glassmorphic rounded-2xl p-6 sm:p-8">
                <h2 className="text-3xl font-bold mb-2">Token Economics</h2>
                <p className="text-white/50 mb-8">
                  Set the supply and precision of your token
                </p>

                <div className="space-y-6">
                  {/* Total Supply */}
                  <div>
                    <Label
                      htmlFor="supply"
                      className="text-white/80 text-sm mb-2 block"
                    >
                      Total Supply *
                    </Label>
                    <Input
                      id="supply"
                      type="text"
                      value={formData.supply}
                      onChange={(e) => updateField('supply', e.target.value)}
                      placeholder="e.g., 1000000"
                      className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/25 h-12"
                    />
                    {formData.supply && /^\d+$/.test(formData.supply) && (
                      <p className="text-white/40 text-xs mt-2 font-mono">
                        = {Number(formData.supply).toLocaleString()} tokens
                      </p>
                    )}
                    {errors.supply && (
                      <p className="text-neon-magenta text-sm mt-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.supply}
                      </p>
                    )}
                  </div>

                  {/* Decimals */}
                  <div>
                    <Label
                      htmlFor="decimals"
                      className="text-white/80 text-sm mb-2 block"
                    >
                      Decimals *
                    </Label>
                    <div className="flex gap-2">
                      {[0, 4, 6, 8, 9].map((d) => (
                        <button
                          key={d}
                          onClick={() => updateField('decimals', String(d))}
                          className={`flex-1 h-12 rounded-xl font-mono text-sm font-semibold transition-all ${
                            formData.decimals === String(d)
                              ? 'bg-neon-cyan/20 border-2 border-neon-cyan text-neon-cyan'
                              : 'bg-white/5 border border-white/10 text-white/50 hover:border-white/20'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                    <p className="text-white/30 text-xs mt-2">
                      Standard SPL tokens use 9 decimals. Use 0 for
                      non-divisible tokens.
                    </p>
                    {errors.decimals && (
                      <p className="text-neon-magenta text-sm mt-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.decimals}
                      </p>
                    )}
                  </div>

                  {/* Advanced Options */}
                  <div className="border-t border-white/5 pt-6">
                    <p className="text-white/40 text-xs uppercase tracking-wider mb-4">
                      Advanced Options
                    </p>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white/60 text-xs mb-1.5 block">
                          Mint Authority
                        </Label>
                        <Input
                          value={formData.mintAuthority}
                          onChange={(e) =>
                            updateField('mintAuthority', e.target.value)
                          }
                          placeholder="Default: Your wallet"
                          className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/20 h-10 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <Label className="text-white/60 text-xs mb-1.5 block">
                          Freeze Authority
                        </Label>
                        <Input
                          value={formData.freezeAuthority}
                          onChange={(e) =>
                            updateField('freezeAuthority', e.target.value)
                          }
                          placeholder="Default: Your wallet"
                          className="bg-white/5 border-white/10 focus:border-neon-cyan text-white placeholder:text-white/20 h-10 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-8">
                  <Button
                    onClick={goBack}
                    variant="ghost"
                    className="text-white/60 hover:text-white hover:bg-white/5 h-12 px-6 rounded-xl"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={goNext}
                    className="bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 text-white font-semibold px-8 h-12 rounded-xl"
                  >
                    Next: Review
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'review' && (
            <motion.div
              key="review"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="space-y-6">
                <div className="glassmorphic rounded-2xl p-6 sm:p-8">
                  <h2 className="text-3xl font-bold mb-2">
                    Review Configuration
                  </h2>
                  <p className="text-white/50 mb-8">
                    Verify your token details before deployment
                  </p>

                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Token Preview */}
                    <TokenPreview formData={formData} />

                    {/* Cost Estimator */}
                    <CostEstimator walletBalance={walletBalance} />
                  </div>
                </div>

                {/* Smart Contract Preview */}
                <SmartContractPreview formData={formData} />

                {/* Navigation */}
                <div className="flex justify-between">
                  <Button
                    onClick={goBack}
                    variant="ghost"
                    className="text-white/60 hover:text-white hover:bg-white/5 h-12 px-6 rounded-xl"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={goNext}
                    className="bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 text-white font-semibold px-8 h-12 rounded-xl"
                  >
                    Proceed to Deploy
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'deploy' && (
            <motion.div
              key="deploy"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="glassmorphic rounded-2xl p-6 sm:p-8 text-center">
                <h2 className="text-3xl font-bold mb-2">Deploy Token</h2>
                <p className="text-white/50 mb-8">
                  Ready to launch{' '}
                  <span className="text-neon-cyan font-mono">
                    {formData.name}
                  </span>{' '}
                  (${formData.symbol}) on Solana
                </p>

                {/* Summary */}
                <div className="glassmorphic rounded-xl p-6 mb-8 max-w-md mx-auto">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-white/50">Token</span>
                      <span className="text-white font-semibold">
                        {formData.name} (${formData.symbol})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Supply</span>
                      <span className="text-white font-mono">
                        {Number(formData.supply).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Decimals</span>
                      <span className="text-white font-mono">
                        {formData.decimals}
                      </span>
                    </div>
                    <div className="border-t border-white/5 my-3" />
                    <div className="flex justify-between">
                      <span className="text-white/50">Estimated Cost</span>
                      <span className="text-neon-cyan font-mono font-bold">
                        ~0.01 SOL
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Your Balance</span>
                      <span
                        className={`font-mono font-bold ${
                          walletBalance >= 0.01
                            ? 'text-neon-green'
                            : 'text-neon-magenta'
                        }`}
                      >
                        {walletBalance.toFixed(4)} SOL
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Network</span>
                      <span className="text-neon-green font-mono text-xs">
                        Solana Devnet
                      </span>
                    </div>
                  </div>
                </div>

                {/* Deploy Button */}
                <Button
                  onClick={onDeploy}
                  disabled={!canDeploy || isDeploying}
                  className={`w-full max-w-md h-16 text-lg font-bold rounded-2xl transition-all duration-300 ${
                    canDeploy && !isDeploying
                      ? 'bg-gradient-to-r from-neon-cyan to-neon-magenta hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:scale-[1.02]'
                      : 'bg-white/5 text-white/30 cursor-not-allowed'
                  }`}
                >
                  {isDeploying ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Deploying...
                    </div>
                  ) : (
                    'Deploy Token 🚀'
                  )}
                </Button>

                {!canDeploy && walletBalance < 0.01 && (
                  <p className="text-neon-magenta text-sm mt-4">
                    Insufficient SOL balance. You need at least 0.01 SOL.
                  </p>
                )}

                {/* Back */}
                <div className="mt-6">
                  <Button
                    onClick={goBack}
                    variant="ghost"
                    className="text-white/40 hover:text-white hover:bg-white/5 rounded-xl"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Review
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
