import React from 'react';
import { Search, MapPin, Droplet, ShieldCheck, HeartPulse, Clock, Award, Sparkles } from 'lucide-react';
import { BloodGroup } from '../types';
import { ALL_BLOOD_GROUPS, PUNJAB_CITIES } from '../utils/bloodLogic';
import { BloodDrop3D } from './BloodDrop3D';
import { AnimatedCounter } from './AnimatedCounter';

interface HeroSectionProps {
  selectedGroup: BloodGroup | '';
  setSelectedGroup: (group: BloodGroup | '') => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedRadiusKm?: number;
  setSelectedRadiusKm?: (radius: number) => void;
  onSearchSubmit: () => void;
  totalDonors: number;
  totalRequests: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedGroup,
  setSelectedGroup,
  selectedCity,
  setSelectedCity,
  selectedRadiusKm = 25,
  setSelectedRadiusKm,
  onSearchSubmit,
  totalDonors,
  totalRequests,
}) => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-rose-50/80 via-white to-stone-50 dark:from-[#0F1424] dark:via-[#1B2340]/60 dark:to-[#0F1424] border-b border-stone-200 dark:border-stone-800 py-10 lg:py-16 transition-colors">
      
      {/* Background ambient moving gradient blobs */}
      <div className="absolute top-0 right-1/4 w-[28rem] h-[28rem] bg-gradient-to-br from-[#B3202F]/15 via-[#FF6B6B]/15 to-transparent rounded-full blur-3xl pointer-events-none animate-blob-slow" />
      <div className="absolute bottom-0 left-10 w-[24rem] h-[24rem] bg-gradient-to-tr from-[#1FA89A]/12 via-[#B3202F]/10 to-transparent rounded-full blur-3xl pointer-events-none animate-blob-slow-delay" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Text & Search Box (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* SDG 3 Kicker */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 rounded-full text-xs font-bold text-[#B3202F] dark:text-rose-300 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#B3202F] animate-pulse" aria-hidden="true" />
              <span>UN Sustainable Development Goal 3: Good Health & Well-Being</span>
            </div>

            {/* Bold Headline with Serif & Crimson-to-Coral Gradient */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 dark:text-white tracking-tight leading-tight font-serif-heading">
              Find a blood donor <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#B3202F] via-[#FF6B6B] to-[#B3202F] bg-clip-text text-transparent italic font-serif-heading">
                in minutes.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 max-w-xl leading-relaxed">
              Connect directly with verified, voluntary community blood donors across Punjab. Fast, confidential discovery matching exact and medically compatible blood types.
            </p>

            {/* Interactive Hero Search Box with Glassmorphism */}
            <div className="backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/95 p-5 sm:p-6 rounded-3xl shadow-xl shadow-rose-950/5 dark:shadow-black/30 border border-stone-200 dark:border-stone-800 bdf-card-lift">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                
                {/* Blood Group Select */}
                <div className="sm:col-span-4">
                  <label htmlFor="hero-blood-group" className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <Droplet className="w-3.5 h-3.5 text-[#B3202F]" />
                    <span>Blood Group Needed</span>
                  </label>
                  <select
                    id="hero-blood-group"
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value as BloodGroup | '')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-stone-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-[#B3202F] focus:outline-none transition-all"
                  >
                    <option value="">Select Blood Group</option>
                    {ALL_BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg} Group
                      </option>
                    ))}
                  </select>
                </div>

                {/* Radius Select */}
                <div className="sm:col-span-4">
                  <label htmlFor="hero-radius" className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B3202F]" />
                    <span>Search Radius</span>
                  </label>
                  <select
                    id="hero-radius"
                    value={selectedRadiusKm}
                    onChange={(e) => setSelectedRadiusKm && setSelectedRadiusKm(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-stone-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-[#B3202F] focus:outline-none transition-all"
                  >
                    <option value={5}>Within 5 km</option>
                    <option value={10}>Within 10 km</option>
                    <option value={25}>Within 25 km</option>
                    <option value={50}>Within 50 km</option>
                  </select>
                </div>

                {/* Search Button with gentle pulse animation */}
                <div className="sm:col-span-4 flex items-end">
                  <button
                    onClick={onSearchSubmit}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.98] text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/25 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F] animate-pulse-cta"
                  >
                    <MapPin className="w-4 h-4 fill-white/20" />
                    <span>Find blood near me</span>
                  </button>
                </div>
              </div>

              {/* Compatibility hint */}
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1FA89A]" />
                  <span>Exact & compatible types auto-ranked</span>
                </span>
                <span className="hidden sm:inline font-medium">Phone numbers shielded until accepted</span>
              </div>
            </div>

            {/* Quick pill-free tags */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
              <span className="font-semibold text-stone-800 dark:text-stone-200">Popular Hubs:</span>
              <span className="hover:text-[#B3202F] transition-colors">Ludhiana</span>
              <span aria-hidden="true">·</span>
              <span className="hover:text-[#B3202F] transition-colors">Chandigarh</span>
              <span aria-hidden="true">·</span>
              <span className="hover:text-[#B3202F] transition-colors">Amritsar</span>
              <span aria-hidden="true">·</span>
              <span className="hover:text-[#B3202F] transition-colors">Jalandhar</span>
              <span aria-hidden="true">·</span>
              <span className="hover:text-[#B3202F] transition-colors">Patiala</span>
            </div>
          </div>

          {/* Right Hero: 3D Cellular Simulation + Photo Showcase (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* 3D Blood Drop & RBC Cluster beside the search box */}
            <div className="relative rounded-3xl overflow-hidden backdrop-blur-xl bg-white/70 dark:bg-[#1B2340]/80 border border-rose-200/60 dark:border-white/10 shadow-xl shadow-rose-950/5 p-4 bdf-card-lift">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-rose-100/60 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B3202F] animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B3202F] dark:text-rose-400">
                    3D Cellular View
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-stone-400">Voluntary Blood Flow</span>
              </div>
              
              <div className="h-44 sm:h-52 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-radial from-rose-500/10 via-[#FF6B6B]/5 to-transparent blur-xl pointer-events-none" />
                <BloodDrop3D size={200} className="w-full h-full" />
              </div>

              <div className="px-2 pt-2 border-t border-rose-100/60 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                <span className="flex items-center gap-1 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6B6B]" />
                  <span>Fluid viscosity & RBC model</span>
                </span>
                <span className="font-semibold text-emerald-600 dark:text-[#1FA89A]">Live Three.js</span>
              </div>
            </div>

            {/* Photo Card with Overlay Trust Callout */}
            <div className="relative rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-md shadow-rose-950/10 group bdf-card-lift">
              <img
                src="/src/assets/images/blood_donation_hero_1793814141386.jpg"
                alt="Voluntary blood donation drive in Punjab healthcare facility"
                className="w-full h-40 sm:h-44 object-cover transform group-hover:scale-102 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent pointer-events-none" />
              
              <div className="absolute bottom-3 left-3 right-3 text-white p-3 rounded-xl bg-stone-900/70 backdrop-blur-md border border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-[#FF6B6B]" />
                    <div>
                      <p className="text-xs font-bold">100% Voluntary Community</p>
                      <p className="text-[10px] text-stone-300">Non-commercial, verified donors</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-rose-300 bg-rose-900/60 px-2 py-0.5 rounded border border-rose-700/50">
                    Safe & Free
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Stats Strip with Animated Counters */}
        <div className="mt-12 pt-8 border-t border-stone-200 dark:border-stone-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            
            <div className="p-3">
              <div className="flex items-center justify-center gap-2 text-[#B3202F] dark:text-rose-400 mb-1">
                <Droplet className="w-5 h-5 fill-[#B3202F]/20" />
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-stone-900 dark:text-white font-serif-heading">
                  <AnimatedCounter target={totalDonors + 1400} suffix="+" />
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">Registered Donors</p>
            </div>

            <div className="p-3">
              <div className="flex items-center justify-center gap-2 text-[#B3202F] dark:text-rose-400 mb-1">
                <HeartPulse className="w-5 h-5" />
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-stone-900 dark:text-white font-serif-heading">
                  <AnimatedCounter target={totalRequests + 888} suffix="+" />
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">Successful Requests</p>
            </div>

            <div className="p-3">
              <div className="flex items-center justify-center gap-2 text-[#B3202F] dark:text-rose-400 mb-1">
                <MapPin className="w-5 h-5" />
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-stone-900 dark:text-white font-serif-heading">
                  <AnimatedCounter target={5} suffix="+" />
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">Key Punjab Cities</p>
            </div>

            <div className="p-3">
              <div className="flex items-center justify-center gap-2 text-[#B3202F] dark:text-rose-400 mb-1">
                <Clock className="w-5 h-5" />
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-stone-900 dark:text-white font-serif-heading">
                  &lt; 15 min
                </span>
              </div>
              <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">Avg. Response Time</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
