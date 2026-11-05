import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Navigation, 
  Clock, 
  Calendar, 
  Users, 
  Plus, 
  X, 
  CheckCircle2, 
  Share2, 
  List, 
  Map as MapIcon, 
  Check, 
  Droplet,
  Heart
} from 'lucide-react';
import { HospitalBloodBank, DonationCamp, UserLocation } from '../types';
import { calculateDistanceKm, formatDistance } from '../utils/geoUtils';
import { InteractiveMap } from './InteractiveMap';

interface NearbyHospitalsAndCampsProps {
  userLocation: UserLocation | null;
  hospitals: HospitalBloodBank[];
  camps: DonationCamp[];
  onAddCamp: (newCamp: DonationCamp) => void;
  onRegisterForCamp: (campId: string) => void;
}

export const NearbyHospitalsAndCamps: React.FC<NearbyHospitalsAndCampsProps> = ({
  userLocation,
  hospitals,
  camps,
  onAddCamp,
  onRegisterForCamp,
}) => {
  const [activeTab, setActiveTab] = useState<'hospitals' | 'camps'>('hospitals');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showAddCampModal, setShowAddCampModal] = useState(false);

  // New camp form state
  const [campTitle, setCampTitle] = useState('');
  const [campOrganizer, setCampOrganizer] = useState('');
  const [campDate, setCampDate] = useState('');
  const [campTime, setCampTime] = useState('09:00 AM – 04:00 PM');
  const [campVenue, setCampVenue] = useState('');
  const [campCity, setCampCity] = useState(userLocation?.city || 'Ludhiana');
  const [campPhone, setCampPhone] = useState('+91 98140 12345');
  const [campTarget, setCampTarget] = useState(100);

  // Sorted hospitals with distance
  const sortedHospitals = useMemo(() => {
    return hospitals.map((h) => {
      let dist: number | undefined = undefined;
      if (userLocation) {
        dist = calculateDistanceKm(
          userLocation.latitude,
          userLocation.longitude,
          h.latitude,
          h.longitude
        );
      }
      return { ...h, distanceKm: dist };
    }).sort((a, b) => {
      if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
        return a.distanceKm - b.distanceKm;
      }
      return a.name.localeCompare(b.name);
    });
  }, [hospitals, userLocation]);

  // Sorted camps with distance
  const sortedCamps = useMemo(() => {
    return camps.map((c) => {
      let dist: number | undefined = undefined;
      if (userLocation) {
        dist = calculateDistanceKm(
          userLocation.latitude,
          userLocation.longitude,
          c.latitude,
          c.longitude
        );
      }
      return { ...c, distanceKm: dist };
    }).sort((a, b) => {
      if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
        return a.distanceKm - b.distanceKm;
      }
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  }, [camps, userLocation]);

  // Map markers for currently selected view
  const mapCenter: [number, number] = userLocation
    ? [userLocation.latitude, userLocation.longitude]
    : [30.9010, 75.8573]; // Ludhiana center

  const mapMarkers = useMemo(() => {
    const list: any[] = [];

    // User marker
    if (userLocation) {
      list.push({
        id: 'user-loc',
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        title: 'Your Saved Location',
        subtitle: `${userLocation.area}, ${userLocation.city}`,
        type: 'user',
      });
    }

    if (activeTab === 'hospitals') {
      sortedHospitals.forEach((h) => {
        list.push({
          id: h.id,
          latitude: h.latitude,
          longitude: h.longitude,
          title: h.name,
          subtitle: `${h.address} · ${formatDistance(h.distanceKm)}`,
          badge: h.isOpen24x7 ? '24/7 Blood Bank' : undefined,
          type: 'hospital',
        });
      });
    } else {
      sortedCamps.forEach((c) => {
        list.push({
          id: c.id,
          latitude: c.latitude,
          longitude: c.longitude,
          title: c.title,
          subtitle: `${c.venue} (${c.date}) · ${formatDistance(c.distanceKm)}`,
          badge: `${c.registeredCount} Registered`,
          type: 'camp',
        });
      });
    }

    return list;
  }, [userLocation, activeTab, sortedHospitals, sortedCamps]);

  // Handle get directions
  const handleGetDirections = (lat: number, lng: number, name: string) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${encodeURIComponent(name)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Handle add camp
  const handleCreateCamp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campVenue.trim() || !campDate) return;

    // Use current location coordinates or default to city center
    const lat = userLocation?.latitude || 30.9010;
    const lng = userLocation?.longitude || 75.8573;

    const newCamp: DonationCamp = {
      id: `camp-${Date.now()}`,
      title: campTitle.trim(),
      organizer: campOrganizer.trim() || 'Community Volunteers',
      date: campDate,
      time: campTime,
      venue: campVenue.trim(),
      city: campCity,
      latitude: lat,
      longitude: lng,
      contactPhone: campPhone.trim(),
      targetUnits: campTarget,
      registeredCount: 1,
      isUserRegistered: true,
    };

    onAddCamp(newCamp);
    setShowAddCampModal(false);
  };

  return (
    <section className="py-12 bg-stone-50 dark:bg-stone-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#B3202F] dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" />
              <span>Location-Aware Healthcare Facilities</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight font-serif-heading">
              Nearby Hospitals, Blood Banks & Donation Camps
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              {userLocation
                ? `Showing facilities sorted by distance from your saved location (${userLocation.area}, ${userLocation.city}).`
                : 'Showing regional Punjab medical blood banks and active voluntary camps.'}
            </p>
          </div>

          {/* Toggle Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* View Mode Toggle (List vs Map) */}
            <div className="flex items-center p-1 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#B3202F] text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-[#B3202F] text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>
            </div>

            {/* Admin Add Camp Button */}
            <button
              type="button"
              onClick={() => setShowAddCampModal(true)}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Camp</span>
            </button>
          </div>
        </div>

        {/* Category Switcher: Hospitals vs Camps */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('hospitals')}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'hospitals'
                ? 'border-[#B3202F] text-[#B3202F] dark:text-rose-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Hospitals & Blood Banks ({sortedHospitals.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('camps')}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'camps'
                ? 'border-[#B3202F] text-[#B3202F] dark:text-rose-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Donation Camps ({sortedCamps.length})</span>
          </button>
        </div>

        {/* View Content */}
        {viewMode === 'map' ? (
          /* Interactive Map View */
          <div className="space-y-4">
            <InteractiveMap
              center={mapCenter}
              zoom={12}
              markers={mapMarkers}
              height="480px"
            />
            <div className="flex items-center gap-4 text-xs text-stone-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#B3202F] inline-block" />
                <span>Hospitals & Blood Banks</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0284C7] inline-block" />
                <span>Upcoming Camps</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#4F46E5] inline-block" />
                <span>Your Saved Location</span>
              </span>
            </div>
          </div>
        ) : (
          /* List View */
          <div>
            {activeTab === 'hospitals' ? (
              /* Hospitals List */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sortedHospitals.map((hosp) => (
                  <div
                    key={hosp.id}
                    className="backdrop-blur-md bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-6 border border-stone-200/90 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 shadow-md hover:shadow-xl transition-all bdf-card-lift flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-900/50">
                            {hosp.type}
                          </span>
                          <h3 className="text-base font-bold text-stone-900 dark:text-white mt-1.5 leading-snug">
                            {hosp.name}
                          </h3>
                        </div>

                        {hosp.distanceKm !== undefined && (
                          <div className="text-right shrink-0">
                            <span className="inline-block px-2.5 py-1 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-extrabold text-xs font-mono">
                              {formatDistance(hosp.distanceKm)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-300">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#B3202F] shrink-0 mt-0.5" />
                          <span>{hosp.address}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span className="font-mono">{hosp.phone}</span>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          {hosp.isOpen24x7 ? (
                            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span>24/7 Emergency Transfusion Ready</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-stone-400">Hours: 08:00 AM – 08:00 PM</span>
                          )}
                        </div>
                      </div>

                      {hosp.availableBloodGroups && (
                        <div className="pt-2">
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block mb-1">
                            Stocked Units:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {hosp.availableBloodGroups.map((bg) => (
                              <span
                                key={bg}
                                className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-[#B3202F] dark:text-rose-400 text-[10px] font-bold"
                              >
                                {bg}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions: Directions & Call */}
                    <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleGetDirections(hosp.latitude, hosp.longitude, hosp.name)}
                        className="flex-1 py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#B3202F]" />
                        <span>Get Directions</span>
                      </button>

                      <a
                        href={`tel:${hosp.phone}`}
                        className="py-2 px-4 rounded-xl bg-[#B3202F] hover:bg-[#961924] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Donation Camps List */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sortedCamps.map((camp) => (
                  <div
                    key={camp.id}
                    className="backdrop-blur-md bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-6 border border-stone-200/90 dark:border-stone-800 hover:border-sky-300 dark:hover:border-sky-900/60 shadow-md hover:shadow-xl transition-all bdf-card-lift flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-sky-900/50">
                            Organized by {camp.organizer}
                          </span>
                          <h3 className="text-base font-bold text-stone-900 dark:text-white mt-1.5 leading-snug">
                            {camp.title}
                          </h3>
                        </div>

                        {camp.distanceKm !== undefined && (
                          <div className="text-right shrink-0">
                            <span className="inline-block px-2.5 py-1 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-extrabold text-xs font-mono">
                              {formatDistance(camp.distanceKm)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-300">
                        <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span>{camp.date}</span>
                          <span aria-hidden="true">·</span>
                          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{camp.time}</span>
                        </div>

                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#B3202F] shrink-0 mt-0.5" />
                          <span>{camp.venue}, {camp.city}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>
                            <strong>{camp.registeredCount}</strong> volunteers pledged
                            {camp.targetUnits ? ` (Target: ${camp.targetUnits} units)` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions: Register / Remind Me */}
                    <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleGetDirections(camp.latitude, camp.longitude, camp.venue)}
                        className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5 text-stone-500" />
                        <span>Map Venue</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRegisterForCamp(camp.id)}
                        className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          camp.isUserRegistered
                            ? 'bg-emerald-600 text-white'
                            : 'bg-sky-700 hover:bg-sky-800 text-white'
                        }`}
                      >
                        {camp.isUserRegistered ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Registered / Reminded!</span>
                          </>
                        ) : (
                          <>
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Register / Remind Me</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Add Camp Modal */}
      {showAddCampModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-stone-900 dark:text-white font-serif-heading">
                Register New Blood Donation Camp
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCampModal(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCamp} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Camp Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Red Cross Mega Youth Blood Drive"
                  value={campTitle}
                  onChange={(e) => setCampTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Organizer / NGO *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lions Club / Rotary"
                    value={campOrganizer}
                    onChange={(e) => setCampOrganizer(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={campDate}
                    onChange={(e) => setCampDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Venue & Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Community Centre, Sector 35, Chandigarh"
                  value={campVenue}
                  onChange={(e) => setCampVenue(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={campPhone}
                    onChange={(e) => setCampPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Target Units
                  </label>
                  <input
                    type="number"
                    value={campTarget}
                    onChange={(e) => setCampTarget(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddCampModal(false)}
                  className="px-4 py-2 font-semibold text-stone-500 hover:text-stone-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#B3202F] text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save & Publish Camp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
};
