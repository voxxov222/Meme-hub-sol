import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export type WizardStep = 'metadata' | 'economics' | 'review' | 'deploy';

interface StepIndicatorProps {
  currentStep: WizardStep;
  onStepClick?: (step: WizardStep) => void;
}

const steps: { id: WizardStep; label: string; number: number }[] = [
  { id: 'metadata', label: 'Metadata', number: 1 },
  { id: 'economics', label: 'Economics', number: 2 },
  { id: 'review', label: 'Review', number: 3 },
  { id: 'deploy', label: 'Deploy', number: 4 },
];

export const StepIndicator = ({ currentStep, onStepClick }: StepIndicatorProps) => {
  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isClickable = index < currentIndex && onStepClick;

        return (
          <div key={step.id} className="flex items-center">
            {/* Step circle */}
            <motion.button
              onClick={() => isClickable && onStepClick(step.id)}
              className={`relative flex items-center justify-center w-12 h-12 rounded-full font-mono text-sm font-bold transition-all duration-300 ${
                isClickable ? 'cursor-pointer' : 'cursor-default'
              } ${
                isCompleted
                  ? 'bg-neon-green/20 border-2 border-neon-green text-neon-green'
                  : isCurrent
                  ? 'bg-neon-cyan/20 border-2 border-neon-cyan text-neon-cyan glow-cyan'
                  : 'bg-space-mid/50 border-2 border-white/10 text-white/30'
              }`}
              whileHover={isClickable ? { scale: 1.1 } : {}}
              whileTap={isClickable ? { scale: 0.95 } : {}}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" />
              ) : (
                <span>{step.number}</span>
              )}
              {isCurrent && (
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-neon-cyan"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </motion.button>

            {/* Step label */}
            <span
              className={`ml-2 text-sm font-medium hidden sm:block ${
                isCompleted
                  ? 'text-neon-green'
                  : isCurrent
                  ? 'text-neon-cyan'
                  : 'text-white/30'
              }`}
            >
              {step.label}
            </span>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className="w-8 sm:w-16 h-px mx-3 relative">
                <div className="absolute inset-0 bg-white/10" />
                {index < currentIndex && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-neon-green to-neon-cyan"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5 }}
                    style={{ transformOrigin: 'left' }}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
