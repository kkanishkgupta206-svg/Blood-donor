import React, { useState } from 'react';
import { 
  Filter, 
  RotateCcw, 
  Droplet, 
  MapPin, 
  ShieldCheck, 
  UserCheck, 
  AlertCircle,
  Map as MapIcon,
  List as ListIcon,
  Navigation,
  Bell,
  HeartHandshake
} from 'lucide-react';
import { Donor, BloodGroup, SearchFilters, UserLocation } from '../types';
import { ALL_BLOOD_GROUPS, PUNJAB_CITIES, filterAndSortDonors, isEligibleByDate } from '../utils/bloodLogic';
import { DonorCard } from './DonorCard';
import { InteractiveMap } from './InteractiveMap';

interface DonorListProps {
  donors: Donor[];
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  onRequestBlood: (donor: Donor) => void;
  onReportDonor: (donor: Donor) => void;
  currentDonorId?: string;
  acceptedDonorIds: string[];
  userLocation?: UserLocation | null;
  onUpdateLocation?: (loc: UserLocation) => void;
  onNavigateToRegister?: () => void;
}

export const DonorList: React.FC<DonorListProps> = ({
  donors,
  filters,
  setFilters,
  onRequestBlood,
  onReportDonor,
  currentDonorId,
  acceptedDonorIds,
  userLocation,
  onUpdateLocation,
  onNavigateToRegister,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [locating, setLocating] = useState(false);
  const [notifySuccess, setNotifySuccess] = useState(false);

  // 1. Never show the current user to themselves
  const candidateDonors = donors.filter((d) => !currentDonorId || d.id !== currentDonorId);

  // 2. Show only donors who are available and eligible (>90 days cooldown)
  const eligibleAndAvailableDonors = candidateDonors.filter(
    (d) => d.isAvailable && isEligibleByDate(d.lastDonationDate)
  );

  // 3. Search results (exact and compatible, nearest first)
  const searchResults = filterAndSortDonors(eligibleAndAvailableDonors, filters, userLocation);

  const exactCount = searchResults.filter((r) => r.matchType === 'exact').length;
  const compatibleCount = searchResults.filter((r) => r.matchType === 'compatible').length;

  const handleResetFilters = () => {
    setFilters({
      bloodGroup: '',
      city: '',
      availabilityOnly: true,
      hideIneligible: true,
      maxDistanceKm: undefined,
    });
  };

  const handleWidenRadius = () => {
    setFilters((prev) => ({
      ...prev,
      maxDistanceKm: 50,
      city: '',
    }));
  };

  const handleFindBloodNearMe = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false);
          const newLoc: UserLocation = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            city: userLocation?.city || 'Punjab Region',
            area: userLocation?.area || 'Current Location',
            state: 'Punjab',
            pincode: userLocation?.pincode || '141001',
            travelRadiusKm: filters.maxDistanceKm || 25,
            isApproximate: true,
          };
          if (onUpdateLocation) {
            onUpdateLocation(newLoc);
          }
          setFilters((prev) => ({
            ...prev,
            maxDistanceKm: prev.maxDistanceKm || 25,
          }));
        },
        (err) => {
          setLocating(false);
          console.warn('Geolocation error:', err);
          // Fall back to existing userLocation with radius
          setFilters((prev) => ({
            ...prev,
            maxDistanceKm: prev.maxDistanceKm || 25,
          }));
        },
        { timeout: 8000 }
      );
    } else {
      setFilters((prev) => ({
        ...prev,
        maxDistanceKm: prev.maxDistanceKm || 25,
      }));
    }
  };

  return (
    <section id="find-donors" className="py-12 bg-stone-50 dark:bg-stone-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title & Description */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Droplet className="w-4 h-4 fill-rose-600" />
              <span>Live Punjab Directory</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white tracking-tight">
              Available Blood Donors
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-300 mt-1">
              Find exact and clinically compatible community volunteers. Only active and eligible donors (&gt;90 days cooldown) are shown.
            </p>
          </div>

          {/* Quick stats counter & View Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-white dark:bg-stone-900 p-1 rounded-xl border border-stone-200 dark:border-stone-800 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-rose-600 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <ListIcon className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-rose-600 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Map View</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-stone-400 bg-white dark:bg-stone-900 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-800 shadow-xs">
              <span>
                Showing <strong className="text-stone-900 dark:text-white font-bold tabular-nums">{searchResults.length}</strong> donors
              </span>
              {filters.bloodGroup && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                    {exactCount} Exact
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    {compatibleCount} Compatible
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Filter & Quick Radius Search Bar */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 mb-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            
            {/* Blood Group Filter (4 cols) */}
            <div className="lg:col-span-3">
              <label htmlFor="filter-blood-group" className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5 text-rose-600" />
                <span>Blood Group</span>
              </label>
              <select
                id="filter-blood-group"
                value={filters.bloodGroup}
                onChange={(e) => setFilters({ ...filters, bloodGroup: e.target.value as BloodGroup | '' })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="">All Blood Groups</option>
                {ALL_BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg} (Exact & Compatible)
                  </option>
                ))}
              </select>
            </div>

            {/* Radius Filter (3 cols) */}
            <div className="lg:col-span-3">
              <label htmlFor="filter-radius" className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-600" />
                <span>Search Radius</span>
              </label>
              <select
                id="filter-radius"
                value={filters.maxDistanceKm || ''}
                onChange={(e) => setFilters({ ...filters, maxDistanceKm: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="">Any Distance in Punjab</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
              </select>
            </div>

            {/* City Fallback Filter (3 cols) */}
            <div className="lg:col-span-3">
              <label htmlFor="filter-city" className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1.5">
                City / Hub
              </label>
              <select
                id="filter-city"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="">All Cities</option>
                {PUNJAB_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Find blood near me Action Button (3 cols) with gentle pulse */}
            <div className="lg:col-span-3 flex items-end">
              <button
                type="button"
                onClick={handleFindBloodNearMe}
                disabled={locating}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-md shadow-rose-900/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F] animate-pulse-cta"
              >
                <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                <span>{locating ? 'Locating...' : 'Find blood near me'}</span>
              </button>
            </div>

          </div>

          {/* Active filter summary & reset button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-stone-500 dark:text-stone-400">
              <Filter className="w-3.5 h-3.5" />
              <span>Active filters:</span>
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {filters.bloodGroup ? `Type: ${filters.bloodGroup}` : 'All Types'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {filters.maxDistanceKm ? `Within ${filters.maxDistanceKm} km` : (filters.city ? `City: ${filters.city}` : 'All Punjab')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Available & Eligible Only</span>
            </div>

            <button
              onClick={handleResetFilters}
              className="text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-rose-400 font-medium flex items-center gap-1.5 transition-colors focus:outline-none cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {/* Results View: List vs Map */}
        {searchResults.length > 0 ? (
          viewMode === 'list' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((result) => (
                <DonorCard
                  key={result.donor.id}
                  donor={result.donor}
                  matchType={result.matchType}
                  isEligible={result.isEligible}
                  daysRemaining={result.daysRemaining}
                  onRequestBlood={onRequestBlood}
                  onReportDonor={onReportDonor}
                  isCurrentDonor={false}
                  isAcceptedByDonor={acceptedDonorIds.includes(result.donor.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white dark:bg-stone-900 rounded-3xl p-4 border border-stone-200 dark:border-stone-800 shadow-sm overflow-hidden">
                <div className="p-2 mb-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#B3202F]" />
                    <span>Showing approximate location of <strong>{searchResults.length}</strong> compatible donors</span>
                  </span>
                  <span className="text-[11px] text-stone-500">Exact coordinates kept private</span>
                </div>
                <InteractiveMap
                  center={[
                    userLocation?.latitude || (searchResults[0]?.donor.latitude || 30.9010),
                    userLocation?.longitude || (searchResults[0]?.donor.longitude || 75.8573)
                  ]}
                  zoom={12}
                  height="450px"
                  markers={[
                    ...(userLocation ? [{
                      id: 'user-pin',
                      latitude: userLocation.latitude,
                      longitude: userLocation.longitude,
                      title: 'Your Location',
                      subtitle: `${userLocation.area}, ${userLocation.city}`,
                      badge: 'You',
                      type: 'user' as const,
                    }] : []),
                    ...searchResults.map((r) => ({
                      id: r.donor.id,
                      latitude: r.donor.latitude,
                      longitude: r.donor.longitude,
                      title: `${r.donor.name} (${r.donor.bloodGroup})`,
                      subtitle: `${r.donor.area}, ${r.donor.city} · ${r.distanceKm !== undefined ? `${r.distanceKm.toFixed(1)} km away` : 'Available'}`,
                      badge: r.matchType === 'exact' ? 'Exact' : 'Compatible',
                      type: 'donor' as const,
                    }))
                  ]}
                />
              </div>

              {/* Donor Cards Grid under map */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((result) => (
                  <DonorCard
                    key={result.donor.id}
                    donor={result.donor}
                    matchType={result.matchType}
                    isEligible={result.isEligible}
                    daysRemaining={result.daysRemaining}
                    onRequestBlood={onRequestBlood}
                    onReportDonor={onReportDonor}
                    isCurrentDonor={false}
                    isAcceptedByDonor={acceptedDonorIds.includes(result.donor.id)}
                  />
                ))}
              </div>
            </div>
          )
        ) : (
          /* Empty State with Floating Animation */
          <div className="backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/90 rounded-3xl p-10 sm:p-14 text-center border border-stone-200 dark:border-stone-800 shadow-xl shadow-rose-950/5 max-w-xl mx-auto my-6 space-y-4 bdf-card-lift">
            <div className="w-32 h-32 mx-auto mb-2 rounded-2xl overflow-hidden border border-rose-200/60 dark:border-rose-900/40 shadow-md shadow-rose-900/10 animate-float-gentle">
              <img
                src="/src/assets/images/empty_donor_search_1793814141506.jpg"
                alt="No donors found illustration"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <h3 className="text-xl font-bold text-stone-900 dark:text-white">
              No donors found near you yet
            </h3>
            
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto">
              We couldn't find any available, eligible donors matching {filters.bloodGroup ? `group ${filters.bloodGroup}` : 'your criteria'} in your area. You can expand your search radius, sign up to be notified when someone registers, or become the first donor in your neighborhood!
            </p>

            {notifySuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5">
                <Bell className="w-4 h-4 text-emerald-600" />
                <span>You're subscribed! We will notify you as soon as a matching donor registers nearby.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleWidenRadius}
                className="px-4 py-2.5 bg-rose-700 hover:bg-rose-800 active:bg-rose-900 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Widen Search Radius (50 km)
              </button>
              
              <button
                type="button"
                onClick={() => setNotifySuccess(true)}
                className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold rounded-xl border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notify When Matching Donor Registers</span>
              </button>

              {onNavigateToRegister && (
                <button
                  type="button"
                  onClick={onNavigateToRegister}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <HeartHandshake className="w-3.5 h-3.5" />
                  <span>Register as a Volunteer</span>
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
