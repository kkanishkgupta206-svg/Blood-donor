import { BloodGroup } from '../types';

export interface BloodBadgeStyle {
  bgGradient: string;
  badgeClass: string;
  pillClass: string;
  textClass: string;
  borderClass: string;
  glowClass: string;
  dotColor: string;
  label: string;
  bg: string;
  text: string;
  border: string;
}

export function getBloodGroupStyle(bg: BloodGroup | string): BloodBadgeStyle {
  const getRaw = (): Omit<BloodBadgeStyle, 'bg' | 'text' | 'border'> => {
    switch (bg) {
    case 'O+':
      return {
        bgGradient: 'from-[#B3202F] to-[#8E1421]',
        badgeClass: 'bg-gradient-to-br from-[#B3202F] to-[#8E1421] text-white shadow-md shadow-rose-900/30',
        pillClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900/60',
        textClass: 'text-[#B3202F] dark:text-rose-400',
        borderClass: 'border-rose-300 dark:border-rose-800',
        glowClass: 'shadow-rose-900/20',
        dotColor: 'bg-[#B3202F]',
        label: 'Universal RBC Donor for Positives',
      };
    case 'O-':
      return {
        bgGradient: 'from-[#8E1421] to-[#4A0A10]',
        badgeClass: 'bg-gradient-to-br from-[#8E1421] to-[#4A0A10] text-amber-200 border border-amber-400/40 shadow-md shadow-rose-950/40 ring-1 ring-amber-400/30',
        pillClass: 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-900/60',
        textClass: 'text-amber-700 dark:text-amber-300',
        borderClass: 'border-amber-400 dark:border-amber-800',
        glowClass: 'shadow-amber-950/20',
        dotColor: 'bg-amber-500',
        label: 'Universal Emergency Blood Type',
      };
    case 'A+':
      return {
        bgGradient: 'from-[#FF6B6B] to-[#D93848]',
        badgeClass: 'bg-gradient-to-br from-[#FF6B6B] to-[#D93848] text-white shadow-md shadow-red-500/25',
        pillClass: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-900/60',
        textClass: 'text-[#FF6B6B] dark:text-red-400',
        borderClass: 'border-red-300 dark:border-red-800',
        glowClass: 'shadow-red-500/20',
        dotColor: 'bg-[#FF6B6B]',
        label: 'High Demand Blood Type',
      };
    case 'A-':
      return {
        bgGradient: 'from-[#FF7A45] to-[#D4380D]',
        badgeClass: 'bg-gradient-to-br from-[#FF7A45] to-[#D4380D] text-white shadow-md shadow-orange-600/25',
        pillClass: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-900/60',
        textClass: 'text-orange-600 dark:text-orange-400',
        borderClass: 'border-orange-300 dark:border-orange-800',
        glowClass: 'shadow-orange-600/20',
        dotColor: 'bg-[#FF7A45]',
        label: 'Rare Blood Type',
      };
    case 'B+':
      return {
        bgGradient: 'from-[#8B5CF6] to-[#6D28D9]',
        badgeClass: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-md shadow-purple-900/25',
        pillClass: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-900/60',
        textClass: 'text-purple-600 dark:text-purple-400',
        borderClass: 'border-purple-300 dark:border-purple-800',
        glowClass: 'shadow-purple-900/20',
        dotColor: 'bg-[#8B5CF6]',
        label: 'High Regional Demand in Punjab',
      };
    case 'B-':
      return {
        bgGradient: 'from-[#6D28D9] to-[#4C1D95]',
        badgeClass: 'bg-gradient-to-br from-[#6D28D9] to-[#4C1D95] text-white shadow-md shadow-purple-950/30',
        pillClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-900/60',
        textClass: 'text-indigo-600 dark:text-indigo-400',
        borderClass: 'border-indigo-300 dark:border-indigo-800',
        glowClass: 'shadow-indigo-950/20',
        dotColor: 'bg-[#6D28D9]',
        label: 'Rare Blood Type',
      };
    case 'AB+':
      return {
        bgGradient: 'from-[#1FA89A] to-[#0D7368]',
        badgeClass: 'bg-gradient-to-br from-[#1FA89A] to-[#0D7368] text-white shadow-md shadow-teal-900/25',
        pillClass: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-900/60',
        textClass: 'text-[#1FA89A] dark:text-teal-400',
        borderClass: 'border-teal-300 dark:border-teal-800',
        glowClass: 'shadow-teal-900/20',
        dotColor: 'bg-[#1FA89A]',
        label: 'Universal Plasma Donor & Recipient',
      };
    case 'AB-':
      return {
        bgGradient: 'from-[#0F766E] to-[#115E59]',
        badgeClass: 'bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white shadow-md shadow-teal-950/30',
        pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-900/60',
        textClass: 'text-teal-700 dark:text-teal-300',
        borderClass: 'border-teal-400 dark:border-teal-800',
        glowClass: 'shadow-teal-950/20',
        dotColor: 'bg-[#0F766E]',
        label: 'Rarest Blood Type (<1%)',
      };
    default:
      return {
        bgGradient: 'from-[#B3202F] to-[#961924]',
        badgeClass: 'bg-gradient-to-br from-[#B3202F] to-[#961924] text-white shadow-md shadow-rose-900/30',
        pillClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900/60',
        textClass: 'text-[#B3202F] dark:text-rose-400',
        borderClass: 'border-stone-300 dark:border-stone-700',
        glowClass: 'shadow-rose-900/20',
        dotColor: 'bg-[#B3202F]',
        label: 'Blood Group',
      };
    }
  };

  const raw = getRaw();
  return {
    ...raw,
    bg: raw.pillClass,
    text: raw.textClass,
    border: raw.borderClass,
  };
}
