import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  Compass, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  Sliders
} from 'lucide-react';
import { UserLocation } from '../../types';
import { PUNJAB_CITIES } from '../../utils/bloodLogic';
import { PUNJAB_CITY_COORDINATES, findNearestCity } from '../../utils/geoUtils';
import { InteractiveMap } from '../InteractiveMap';
import { OnboardingProgressBar } from './OnboardingProgressBar';
import { triggerCelebrationConfetti } from '../../utils/celebration';

interface Step3LocationProps {
  initialLocation?: UserLocation | null;
  onFinishSetup: (location: UserLocation) => void;
  onBack: () => void;
}

export const Step3Location: React.FC<Step3LocationProps> = ({
  initialLocation,
  onFinishSetup,
  onBack,
}) => {
  const [city, setCity] = useState(initialLocation?.city || 'Ludhiana');
  const [state, setState] = useState(initialLocation?.state || 'Punjab');
  const [area, setArea] = useState(initialLocation?.area || 'Model Town');
  const [pincode, setPincode] = useState(initialLocation?.pincode || '141002');
  const [travelRadiusKm, setTravelRadiusKm] = useState(initialLocation?.travelRadiusKm || 15);

  const initialCoords = initialLocation?.latitude && initialLocation?.longitude
    ? { latitude: initialLocation.latitude, longitude: initialLocation.longitude }
    : PUNJAB_CITY_COORDINATES[city] || { latitude: 30.9010, longitude: 75.8573 };

  const [coords, setCoords] = useState<{ latitude: number; longitude: number }>(initialCoords);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatusMsg, setGeoStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  // Use browser Geolocation API
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatusMsg({
        text: 'Geolocation is not supported by your browser. Please enter your city manually below.',
        isError: true,
      });
      return;
    }

    setGeoLoading(true);
    setGeoStatusMsg(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        const { latitude, longitude } = position.coords;
        setCoords({ latitude, longitude });

        // Reverse check nearest Punjab hub
        const nearest = findNearestCity(latitude, longitude);
        setCity(nearest.city);
        setArea(`Nearby ${nearest.city} (${nearest.distanceKm.toFixed(1)} km)`);
        setGeoStatusMsg({
          text: `Location detected successfully! Nearest Punjab hub: ${nearest.city}.`,
          isError: false,
        });
      },
      (error) => {
        setGeoLoading(false);
        let errorText = 'Unable to fetch your GPS coordinates. Please select your city manually.';
        if (error.code === error.PERMISSION_DENIED) {
          errorText = 'Location permission was denied. You can select your Punjab city and area manually below.';
        } else if (error.code === error.TIMEOUT) {
          errorText = 'Location request timed out. Please enter your city and area below.';
        }
        setGeoStatusMsg({ text: errorText, isError: true });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // When city dropdown changes, update coordinates to that city's center
  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    if (PUNJAB_CITY_COORDINATES[newCity]) {
      setCoords(PUNJAB_CITY_COORDINATES[newCity]);
    }
  };

  // Draggable pin update
  const handlePinDragEnd = (newLat: number, newLng: number) => {
    setCoords({ latitude: newLat, longitude: newLng });
    const nearest = findNearestCity(newLat, newLng);
    setGeoStatusMsg({
      text: `Pin adjusted. Coordinates: ${newLat.toFixed(4)}, ${newLng.toFixed(4)} (Near ${nearest.city})`,
      isError: false,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const locationData: UserLocation = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      state: state.trim(),
      city: city.trim(),
      area: area.trim() || city.trim(),
      pincode: pincode.trim(),
      travelRadiusKm,
      isApproximate: true, // Privacy rule: exact coordinates never shown publicly
    };

    // Celebratory moment: fire short celebratory confetti burst
    triggerCelebrationConfetti();

    onFinishSetup(locationData);
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-[#0F1424] text-stone-900 dark:text-stone-100 py-10 px-4 sm:px-6 lg:px-8 transition-colors relative overflow-hidden">
      
      {/* Decorative ambient gradient blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tr from-[#B3202F]/10 via-[#FF6B6B]/10 to-transparent blur-3xl pointer-events-none animate-blob-slow" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-gradient-to-br from-[#1FA89A]/10 to-transparent blur-3xl pointer-events-none animate-blob-slow-delay" />

      {/* Progress Bar */}
      <OnboardingProgressBar currentStep={3} />

      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        
        {/* Navigation & Progress Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Step 2</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs font-bold text-[#B3202F] dark:text-rose-300">
            <span className="w-2 h-2 rounded-full bg-[#B3202F]" />
            <span>Step 3 of 3: Location & Coverage</span>
          </div>
        </div>

        {/* Card Title */}
        <div className="backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-6 sm:p-10 shadow-xl shadow-stone-900/5 dark:shadow-black/30 border border-stone-200 dark:border-stone-800 bdf-card-lift">
          
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight font-serif-heading">
              Set Your Location & Travel Distance
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              Your location helps emergency blood seekers find nearby donors in minutes, and shows you nearest blood banks and upcoming donation drives.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Geolocation Button */}
            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-[#B3202F]" />
                  <span>Auto-Detect with Browser Geolocation</span>
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-300">
                  Calculates real-time distances to regional hospitals and emergency donation camps.
                </p>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={geoLoading}
                className="px-4 py-2 bg-[#B3202F] hover:bg-[#961924] active:bg-[#7d141e] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                {geoLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Compass className="w-4 h-4" />
                )}
                <span>Use Current Location</span>
              </button>
            </div>

            {/* Status Message */}
            {geoStatusMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  geoStatusMsg.isError
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-[#B3202F] dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                }`}
              >
                {geoStatusMsg.isError ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{geoStatusMsg.text}</span>
              </div>
            )}

            {/* Manual Entry Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B3202F]" />
                  <span>State / Union Territory *</span>
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B3202F]" />
                  <span>Punjab City / Regional Hub *</span>
                </label>
                <select
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                >
                  {PUNJAB_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                  Area / Locality / Sector *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Model Town, Sector 35, Ranjit Avenue"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  placeholder="141001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                />
              </div>
            </div>

            {/* Travel Radius Slider */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#B3202F]" />
                  <span>How far can you travel to donate?</span>
                </label>
                <span className="text-sm font-extrabold text-[#B3202F] dark:text-rose-400 font-mono">
                  {travelRadiusKm} km radius
                </span>
              </div>

              <input
                type="range"
                min={2}
                max={50}
                step={1}
                value={travelRadiusKm}
                onChange={(e) => setTravelRadiusKm(Number(e.target.value))}
                className="w-full accent-[#B3202F] cursor-pointer"
              />

              <div className="flex justify-between text-[10px] text-stone-400 font-medium">
                <span>2 km (Local neighborhood)</span>
                <span>25 km (Across city)</span>
                <span>50 km (Regional emergency)</span>
              </div>
            </div>

            {/* Interactive Map with Draggable Pin */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                  Interactive Map Location (Draggable Pin)
                </span>
                <span className="text-[11px] text-stone-500">
                  Drag the red pin to fine-tune your center point
                </span>
              </div>

              <InteractiveMap
                center={[coords.latitude, coords.longitude]}
                zoom={13}
                draggableMarker={{
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                  onDragEnd: handlePinDragEnd,
                }}
                height="320px"
              />
            </div>

            {/* Privacy Guarantee Note */}
            <div className="p-3.5 rounded-xl bg-stone-100 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 text-xs text-stone-600 dark:text-stone-300 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong>Privacy Protected:</strong> Your exact GPS coordinates are encrypted and kept strictly confidential. Only your approximate neighborhood ({area || city}) will be visible to seekers.
              </p>
            </div>

            {/* Submit Action */}
            <div className="pt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBack}
                className="py-3 px-5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Back to Details
              </button>

              <button
                type="submit"
                className="py-3.5 px-7 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.99] text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-900/30 hover:shadow-rose-900/40 transition-all flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
              >
                <span>Finish Setup & Open App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
