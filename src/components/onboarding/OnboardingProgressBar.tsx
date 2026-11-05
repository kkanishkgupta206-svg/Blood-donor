import React from 'react';
import { motion } from 'motion/react';
import { Lock, HeartPulse, MapPin, Check } from 'lucide-react';

interface OnboardingProgressBarProps {
  currentStep: 1 | 2 | 3;
}

export const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({ currentStep }) => {
  const steps = [
    { number: 1, label: 'Authentication', icon: Lock },
    { number: 2, label: 'Health & Details', icon: HeartPulse },
    { number: 3, label: 'Location & Coverage', icon: MapPin },
  ];

  // Calculate percentage
  const progressPercent = currentStep === 1 ? 33 : currentStep === 2 ? 66 : 100;

  return (
    <div className="w-full max-w-xl mx-auto px-4 mb-6">
      {/* Top progress indicators */}
      <div className="relative flex items-center justify-between">
        
        {/* Background track line */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-stone-200 dark:bg-stone-800 rounded-full z-0" />
        
        {/* Animated active progress line */}
        <motion.div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-[#B3202F] via-[#FF6B6B] to-[#1FA89A] rounded-full z-0 origin-left"
          initial={{ width: 0 }}
          animate={{
            width:
              currentStep === 1
                ? '0%'
                : currentStep === 2
                ? '50%'
                : '100%',
          }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />

        {steps.map((s) => {
          const isDone = currentStep > s.number;
          const isCurrent = currentStep === s.number;
          const Icon = s.icon;

          return (
            <div key={s.number} className="relative z-10 flex flex-col items-center">
              <motion.div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold transition-all shadow-md ${
                  isDone
                    ? 'bg-gradient-to-tr from-[#1FA89A] to-[#2DD4BF] text-white shadow-teal-900/30'
                    : isCurrent
                    ? 'bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] text-white ring-4 ring-rose-500/20 shadow-rose-900/40 scale-105'
                    : 'bg-white dark:bg-stone-800 text-stone-400 dark:text-stone-500 border border-stone-200 dark:border-stone-700'
                }`}
                animate={{ scale: isCurrent ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {isDone ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </motion.div>

              <span
                className={`mt-2 text-[11px] font-bold tracking-tight transition-colors hidden sm:inline ${
                  isCurrent
                    ? 'text-[#B3202F] dark:text-rose-400'
                    : isDone
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-stone-400 dark:text-stone-500'
                }`}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mini percentage strip for mobile */}
      <div className="flex sm:hidden justify-between items-center text-[11px] text-stone-500 dark:text-stone-400 mt-2 font-medium px-2">
        <span>Step {currentStep} of 3</span>
        <span>{progressPercent}% Complete</span>
      </div>
    </div>
  );
};
