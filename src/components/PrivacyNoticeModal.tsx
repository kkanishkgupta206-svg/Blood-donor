import React from 'react';
import { X, ShieldCheck, Lock, Eye, AlertOctagon, PhoneCall } from 'lucide-react';

interface PrivacyNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyNoticeModal: React.FC<PrivacyNoticeModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative bg-white/95 dark:bg-[#151C33]/95 backdrop-blur-md rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200/80 dark:border-stone-800 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          aria-label="Close privacy notice"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Confidentiality & Medical Standards</span>
        </div>

        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-4">
          Donor Privacy & Platform Safety Notice
        </h3>

        <div className="space-y-4 text-xs text-stone-600 dark:text-stone-300 max-h-[60vh] overflow-y-auto pr-2">
          
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1.5">
            <h4 className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-rose-600" />
              <span>1. Contact Number Shielding Protocol</span>
            </h4>
            <p>
              To protect generous volunteers from relentless cold calls, marketing bots, and spam, voluntary donor phone numbers are masked by default across all search directories. A donor's direct telephone number is unlocked only when the donor reviews an incoming request and taps <strong>Accept</strong>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-1.5">
            <h4 className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 text-rose-600" />
              <span>2. Mandatory Clinical Cross-Matching Disclaimer</span>
            </h4>
            <p>
              Blood Donor Finder operates solely as a community coordination bridge. All blood must undergo official blood typing, cross-matching, and mandatory screening for infectious diseases (HIV, Hepatitis B/C, Syphilis, Malaria) at a licensed hospital or government blood bank before transfusion as mandated by the National Blood Transfusion Council (NBTC) of India.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-1.5">
            <h4 className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-rose-600" />
              <span>3. Prohibition of Commercial Blood Trade</span>
            </h4>
            <p>
              In accordance with Supreme Court ruling Common Cause v. Union of India (1996), commercial blood trade is strictly prohibited. Donors provide voluntary non-remunerated donations. Any user attempting to solicit payment will be permanently banned and reported.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-1.5">
            <h4 className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-rose-600" />
              <span>4. Emergency Government Helplines (Punjab)</span>
            </h4>
            <p>
              For critical ambulance response, dial <strong>108</strong>. For national health advice & government blood availability queries, dial <strong>104</strong> (Punjab State Health Helpline).
            </p>
          </div>

        </div>

        <div className="mt-6 pt-3 border-t border-stone-200 dark:border-stone-800">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-900/20 active:scale-[0.99] transition-all cursor-pointer"
          >
            I Understand & Agree
          </button>
        </div>

      </div>
    </div>
  );
};
