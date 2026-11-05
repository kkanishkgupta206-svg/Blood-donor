import React from 'react';
import { Droplet, ShieldAlert, Heart, Phone, ExternalLink } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onNavigateTab: (tab: 'search' | 'compatibility' | 'how-it-works' | 'register' | 'dashboard' | 'admin') => void;
  isAdmin?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy, onNavigateTab, isAdmin }) => {
  return (
    <footer className="bg-stone-100/80 dark:bg-[#0F1424] border-t border-stone-200 dark:border-stone-800 transition-colors pt-12 pb-8 text-xs text-stone-600 dark:text-stone-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Medical Disclaimer Banner */}
        <div className="p-5 sm:p-6 rounded-3xl bg-rose-50/90 dark:bg-[#1B2340]/90 border border-rose-200/80 dark:border-rose-900/60 flex flex-col sm:flex-row items-start sm:items-center gap-4 bdf-card-lift shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <h4 className="font-bold text-stone-900 dark:text-white text-xs uppercase tracking-wider text-[#B3202F] dark:text-rose-400">
              MANDATORY MEDICAL DISCLAIMER
            </h4>
            <p className="text-[11px] text-stone-700 dark:text-stone-300 leading-relaxed">
              Blood Donor Finder is an emergency discovery facilitator. Blood transfusions carry inherent immunological risks and <strong className="text-stone-900 dark:text-white">MUST be tested, cross-matched, and screened for transfusion-transmissible infections at a certified government or licensed hospital blood bank</strong> before administration.
            </p>
          </div>
        </div>

        {/* 3 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand & SDG 3 */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] flex items-center justify-center text-white shadow-md shadow-rose-900/30">
                <Droplet className="w-5 h-5 fill-white" />
              </div>
              <span className="font-bold text-base text-stone-900 dark:text-white font-serif-heading">
                Blood Donor Finder
              </span>
            </div>
            
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md leading-relaxed">
              Supporting UN Sustainable Development Goal 3 (Good Health & Well-Being). Building a reliable, verified voluntary blood donor ecosystem across Ludhiana, Chandigarh, Amritsar, Jalandhar, Patiala and surrounding Punjab regions.
            </p>

            <div className="flex items-center gap-2 text-[11px] text-rose-700 dark:text-rose-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-rose-600" />
              <span>Target 3.6 & 3.8: Safe Emergency Care & Access to Vital Health Services</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-2">
            <h5 className="font-bold text-stone-900 dark:text-white text-xs uppercase tracking-wider">
              Quick Links
            </h5>
            <ul className="space-y-1.5">
              <li>
                <button 
                  onClick={() => onNavigateTab('search')}
                  className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                >
                  Find Donors in Punjab
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateTab('compatibility')}
                  className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                >
                  Blood Compatibility Chart
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateTab('register')}
                  className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                >
                  Volunteer as Donor
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigateTab('dashboard')}
                  className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                >
                  Donor Portal
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button 
                    onClick={() => onNavigateTab('admin')}
                    className="text-rose-700 dark:text-rose-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <span>Admin Operations Portal</span>
                    <span className="text-[9px] bg-rose-600 text-white px-1 rounded">Active</span>
                  </button>
                </li>
              )}
              <li>
                <button 
                  onClick={onOpenPrivacy}
                  className="hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                >
                  Privacy Notice & Shield
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Emergency Helplines (Punjab) */}
          <div className="space-y-2">
            <h5 className="font-bold text-stone-900 dark:text-white text-xs uppercase tracking-wider">
              Emergency Hotlines
            </h5>
            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/60">
                <span className="block text-[10px] text-stone-400">Emergency Ambulance</span>
                <span className="text-sm font-bold text-rose-700 dark:text-rose-400 font-mono">108</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/60">
                <span className="block text-[10px] text-stone-400">Punjab Health Helpline</span>
                <span className="text-sm font-bold text-stone-900 dark:text-white font-mono">104</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-stone-500">
          <p>© 2026 Blood Donor Finder. Non-profit community prototype supporting SDG 3.</p>
          <div className="flex items-center gap-4">
            <button onClick={onOpenPrivacy} className="hover:underline">Privacy Shield</button>
            <span>·</span>
            <span>Zero-Commercial Policy</span>
            <span>·</span>
            <span>Punjab Health Network</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
