import React from 'react';
import { Droplet } from 'lucide-react';

interface HeartbeatLoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const HeartbeatLoader: React.FC<HeartbeatLoaderProps> = ({
  label = 'Loading...',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6 select-none" role="status" aria-live="polite">
      <div className="relative flex items-center justify-center">
        {/* Outer expanding pulse ring */}
        <div className="absolute w-20 h-20 rounded-full bg-rose-500/20 dark:bg-rose-500/15 animate-ping pointer-events-none" />
        
        {/* Secondary soft ring */}
        <div className="absolute w-16 h-16 rounded-full bg-gradient-to-r from-[#B3202F]/30 to-[#FF6B6B]/30 animate-pulse pointer-events-none" />
        
        {/* Core ruby icon box */}
        <div className={`${sizeClasses[size]} rounded-2xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] flex items-center justify-center text-white shadow-lg shadow-rose-900/40 relative z-10 transition-transform`}>
          <Droplet className={`${iconSizes[size]} fill-white animate-bounce`} />
        </div>
      </div>
      
      {label && (
        <span className="text-xs font-bold text-stone-700 dark:text-stone-300 tracking-wide mt-1">
          {label}
        </span>
      )}
    </div>
  );
};
