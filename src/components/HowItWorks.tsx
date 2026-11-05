import React from 'react';
import { UserPlus, Search, PhoneCall, ShieldCheck, HeartHandshake } from 'lucide-react';

interface HowItWorksProps {
  onRegisterClick: () => void;
  onSearchClick: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onRegisterClick, onSearchClick }) => {
  const steps = [
    {
      num: '01',
      title: 'Register as a Voluntary Donor',
      desc: 'Sign up in under 60 seconds with your blood group, Punjab city, and last donation date. We enforce a 90-day cooldown to safeguard donor health.',
      icon: UserPlus,
      actionText: 'Register Now',
      action: onRegisterClick,
    },
    {
      num: '02',
      title: 'Search & Match by Compatibility',
      desc: 'Patients or emergency attendants filter by blood group and city. Our algorithm ranks exact blood matches first alongside medically compatible alternatives.',
      icon: Search,
      actionText: 'Search Donors',
      action: onSearchClick,
    },
    {
      num: '03',
      title: 'Connect Confidentially & Donate',
      desc: 'Send a targeted emergency request. To shield donors from spam, private phone numbers are only unlocked once the donor explicitly reviews and accepts.',
      icon: PhoneCall,
      actionText: 'How Privacy Works',
      action: null,
    },
  ];

  return (
    <section className="py-16 bg-stone-50/60 dark:bg-[#0F1424] border-b border-stone-200 dark:border-stone-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B3202F] dark:text-rose-400">
            Simple, Safe & Rapid
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white tracking-tight font-serif-heading">
            How Blood Donor Finder Works
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Engineered to remove friction in emergency transfusions while maintaining patient dignity and donor privacy.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative backdrop-blur-md bg-white/95 dark:bg-[#1B2340]/95 p-6 sm:p-7 rounded-3xl border border-stone-200/90 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 transition-all bdf-card-lift shadow-md hover:shadow-xl"
              >
                {/* Step Number & Icon */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#961924] via-[#B3202F] to-[#FF6B6B] text-white flex items-center justify-center shadow-md shadow-rose-900/25">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black text-stone-300 dark:text-stone-700 font-display">
                    {step.num}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-2.5">
                  {step.title}
                </h3>
                
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-5">
                  {step.desc}
                </p>

                {step.action && (
                  <button
                    onClick={step.action}
                    className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 flex items-center gap-1.5 focus:outline-none"
                  >
                    <span>{step.actionText}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Trust Highlight Banner */}
        <div className="mt-10 p-4 sm:p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-rose-600 shrink-0" />
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              <strong className="font-semibold text-stone-900 dark:text-white">SDG 3 Health Compliance:</strong> Blood Donor Finder complies with voluntary non-remunerated donation guidelines. No fees or commercial transactions are allowed on this platform.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400 shrink-0">
            <HeartHandshake className="w-4 h-4" />
            <span>Community Powered</span>
          </div>
        </div>

      </div>
    </section>
  );
};
