import React from 'react';
import { 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Phone, 
  Send, 
  Flag, 
  ShieldCheck, 
  Heart
} from 'lucide-react';
import { Donor } from '../types';
import { maskPhoneNumber } from '../utils/bloodLogic';
import { getBloodGroupStyle } from '../utils/bloodBadgeColors';

interface DonorCardProps {
  donor: Donor;
  matchType: 'exact' | 'compatible';
  isEligible: boolean;
  daysRemaining: number;
  onRequestBlood: (donor: Donor) => void;
  onReportDonor: (donor: Donor) => void;
  isCurrentDonor: boolean;
  isAcceptedByDonor: boolean; // if a request from the user was accepted by this donor, reveal phone!
}

export const DonorCard: React.FC<DonorCardProps> = ({
  donor,
  matchType,
  isEligible,
  daysRemaining,
  onRequestBlood,
  onReportDonor,
  isCurrentDonor,
  isAcceptedByDonor,
}) => {
  // Initials for avatar
  const initials = donor.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const displayedPhone = isAcceptedByDonor 
    ? donor.phone 
    : maskPhoneNumber(donor.phone);

  const bgStyle = getBloodGroupStyle(donor.bloodGroup);

  return (
    <div className="backdrop-blur-md bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-5 border border-stone-200/90 dark:border-stone-800/90 hover:border-rose-300 dark:hover:border-rose-800/60 shadow-md hover:shadow-xl transition-all bdf-card-lift flex flex-col justify-between relative group">
      
      {/* Top row: Match badge & Report trigger */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-1.5 text-xs">
          {matchType === 'exact' ? (
            <span className="font-bold text-[#B3202F] dark:text-rose-400 bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B3202F]" />
              Exact Match
            </span>
          ) : (
            <span className="font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-900/60 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
              Compatible Match
            </span>
          )}

          {donor.verified && (
            <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1 text-[11px] font-semibold" title="Verified Volunteer">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1FA89A]" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <button
          onClick={() => onReportDonor(donor)}
          title="Report inaccurate or invalid donor info"
          className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus:outline-none cursor-pointer"
          aria-label={`Report ${donor.name}`}
        >
          <Flag className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Donor Profile details */}
      <div className="space-y-3.5">
        <div className="flex items-start gap-3.5">
          {/* Avatar with initials tinted by blood group */}
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${bgStyle.bgGradient} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md ${bgStyle.glowClass}`}>
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-stone-900 dark:text-white truncate font-serif-heading">
                {donor.name}
              </h3>
              {isCurrentDonor && (
                <span className="text-[10px] font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-1.5 py-0.5 rounded">
                  You
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              <span>{donor.age} yrs</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#B3202F] shrink-0" />
                <span className="truncate">{donor.area}, {donor.city}</span>
              </span>
              {donor.distanceKm !== undefined && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-extrabold text-[#B3202F] dark:text-rose-400 font-mono">
                    {donor.distanceKm < 1 ? `${Math.round(donor.distanceKm * 1000)} m away` : `${donor.distanceKm.toFixed(1)} km away`}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Unique Blood Group Badge */}
          <div className="shrink-0 text-center">
            <span className={`inline-block px-3 py-1.5 rounded-xl font-black text-xs ${bgStyle.badgeClass}`}>
              {donor.bloodGroup}
            </span>
            <span className="block text-[10px] text-stone-400 font-semibold mt-0.5">Group</span>
          </div>
        </div>

        {/* Availability & Eligibility status indicators */}
        <div className="space-y-2 pt-2.5 border-t border-stone-100 dark:border-stone-800/80 text-xs">
          
          {/* Availability using Fresh Teal (#1FA89A) */}
          <div className="flex items-center justify-between">
            <span className="text-stone-500 dark:text-stone-400">Current Status:</span>
            {donor.isAvailable ? (
              <span className="font-bold text-[#1FA89A] dark:text-teal-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1FA89A] animate-pulse" />
                Available Now
              </span>
            ) : (
              <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Currently Busy
              </span>
            )}
          </div>

          {/* 90-day cooldown status */}
          <div className="flex items-center justify-between">
            <span className="text-stone-500 dark:text-stone-400">90-Day Eligibility:</span>
            {isEligible ? (
              <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1FA89A]" />
                <span>Eligible to Donate</span>
              </span>
            ) : (
              <span className="font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1" title="Must wait 90 days between donations">
                <Clock className="w-3.5 h-3.5" />
                <span>Eligible in {daysRemaining} days</span>
              </span>
            )}
          </div>

          {/* Contact (Masked vs Revealed) */}
          <div className="flex items-center justify-between">
            <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1">
              <Phone className="w-3 h-3 text-stone-400" />
              <span>Contact:</span>
            </span>
            <span className={`font-mono text-xs ${isAcceptedByDonor ? 'font-bold text-[#1FA89A] dark:text-teal-400' : 'text-stone-500 dark:text-stone-400'}`}>
              {displayedPhone}
            </span>
          </div>

          {isAcceptedByDonor && (
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/50 text-[11px] text-teal-800 dark:text-teal-300 font-semibold shadow-xs">
              ✓ Request accepted! Direct phone coordination unlocked.
            </div>
          )}

          {donor.notes && (
            <p className="text-[11px] text-stone-500 dark:text-stone-400 italic line-clamp-1 pt-0.5">
              "{donor.notes}"
            </p>
          )}
        </div>
      </div>

      {/* Action CTA Button with Gradient and active press */}
      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800/80">
        <button
          onClick={() => onRequestBlood(donor)}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.98] text-white shadow-md shadow-rose-900/20 hover:shadow-rose-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Request Blood</span>
        </button>
      </div>

    </div>
  );
};
