import React, { useState } from 'react';
import { 
  UserPlus, 
  CheckCircle2, 
  Droplet, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  AlertCircle,
  Heart
} from 'lucide-react';
import { Donor, BloodGroup } from '../types';
import { ALL_BLOOD_GROUPS, PUNJAB_CITIES, isEligibleByDate, daysUntilEligible } from '../utils/bloodLogic';
import { getBloodGroupStyle } from '../utils/bloodBadgeColors';
import { triggerCelebrationConfetti } from '../utils/celebration';

interface DonorRegistrationFormProps {
  onRegisterSuccess: (newDonor: Donor) => void;
  onNavigateToSearch: () => void;
}

export const DonorRegistrationForm: React.FC<DonorRegistrationFormProps> = ({
  onRegisterSuccess,
  onNavigateToSearch,
}) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [city, setCity] = useState('Ludhiana');
  const [area, setArea] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [hasDonatedBefore, setHasDonatedBefore] = useState(false);
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [weightConfirmed, setWeightConfirmed] = useState(false);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [registeredDonor, setRegisteredDonor] = useState<Donor | null>(null);

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!name.trim() || name.trim().length < 3) {
      errs.name = 'Please provide your full legal name (at least 3 characters).';
    }

    const ageNum = Number(age);
    if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      errs.age = 'Blood donors in India must be between 18 and 65 years of age.';
    }

    if (!area.trim()) {
      errs.area = 'Please mention your local area or sector (e.g. Model Town).';
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      errs.phone = 'Please enter a valid 10-digit mobile number.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }

    if (hasDonatedBefore && !lastDonationDate) {
      errs.lastDonationDate = 'Please select your most recent donation date.';
    }

    if (!weightConfirmed) {
      errs.weightConfirmed = 'You must confirm that you weigh at least 45 kg and are in good general health.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newDonor: Donor = {
      id: `donor-${Date.now()}`,
      name: name.trim(),
      age: Number(age),
      bloodGroup,
      city,
      area: area.trim(),
      latitude: 30.9010,
      longitude: 75.8573,
      phone: phone.startsWith('+91') ? phone.trim() : `+91 ${phone.trim()}`,
      email: email.trim(),
      lastDonationDate: hasDonatedBefore && lastDonationDate ? lastDonationDate : null,
      isAvailable,
      totalDonations: hasDonatedBefore ? 1 : 0,
      verified: true,
      registeredDate: new Date().toISOString().split('T')[0],
      notes: notes.trim() || undefined,
    };

    onRegisterSuccess(newDonor);
    setRegisteredDonor(newDonor);
    triggerCelebrationConfetti();
  };

  return (
    <section className="py-12 bg-stone-50 dark:bg-[#0F1424] transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {registeredDonor ? (
          /* Registration Success Screen */
          <div className="bdf-card-lift bg-white/95 dark:bg-[#151C33]/90 backdrop-blur-md rounded-3xl p-8 sm:p-12 shadow-sm border border-stone-200/80 dark:border-stone-800 text-center space-y-6">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-950/80 text-[#1FA89A] rounded-2xl flex items-center justify-center mx-auto shadow-sm animate-float-gentle">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Registration Successful
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white">
                Welcome to the Punjab Donor Network, {registeredDonor.name}!
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 max-w-md mx-auto">
                Thank you for stepping up to save lives. You are registered as an <strong className="text-rose-700 dark:text-rose-400 font-black">{registeredDonor.bloodGroup}</strong> donor in <strong className="text-stone-900 dark:text-white">{registeredDonor.city}</strong>.
              </p>
            </div>

            {/* Donor Summary Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 text-left max-w-md mx-auto space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Blood Group:</span>
                <span className="font-bold text-rose-700 dark:text-rose-400">{registeredDonor.bloodGroup}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Location:</span>
                <span className="font-semibold text-stone-900 dark:text-white">{registeredDonor.area}, {registeredDonor.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Availability:</span>
                <span className="font-semibold text-emerald-600">Available for Emergency Calls</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Privacy Status:</span>
                <span className="font-semibold text-stone-700 dark:text-stone-300">Phone Shield Active</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={onNavigateToSearch}
                className="px-6 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-semibold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
              >
                Find Other Donors in Punjab
              </button>
              <button
                onClick={() => {
                  setRegisteredDonor(null);
                  setName('');
                  setAge('');
                  setPhone('');
                  setEmail('');
                  setArea('');
                  setWeightConfirmed(false);
                }}
                className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Register Another Volunteer
              </button>
            </div>
          </div>
        ) : (
          /* Registration Form */
          <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-10 shadow-sm border border-stone-200 dark:border-stone-800">
            
            {/* Header */}
            <div className="mb-8 space-y-2">
              <div className="inline-flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
                <UserPlus className="w-4 h-4" />
                <span>Voluntary Donor Enrollment</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
                Become a Life-Saving Donor
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300">
                Join hundreds of verified donors across Punjab ready to respond to critical emergency hospital transfusions. Your phone number is strictly kept private until you accept an incoming request.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Full Name & Age */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jaspreet Kaur"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.name ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                    Age (18–65) *
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={65}
                    placeholder="25"
                    value={age}
                    onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.age ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.age && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.age}</p>
                  )}
                </div>
              </div>

              {/* Blood Group Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                  Blood Group *
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {ALL_BLOOD_GROUPS.map((bg) => {
                    const badge = getBloodGroupStyle(bg);
                    const isSelected = bloodGroup === bg;
                    return (
                      <button
                        type="button"
                        key={bg}
                        onClick={() => setBloodGroup(bg)}
                        className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          isSelected
                            ? `${badge.bg} ${badge.text} ${badge.border} ring-2 ring-rose-500 shadow-md scale-105`
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700'
                        }`}
                      >
                        {bg}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* City & Area in Punjab */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-600" />
                    <span>Punjab City *</span>
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    {PUNJAB_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                    Area / Locality / Sector *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Model Town, Sector 35, Civil Lines"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.area ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.area && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.area}</p>
                  )}
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-rose-600" />
                    <span>Phone Number (Private until accepted) *</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="98141 55210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.phone ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-rose-600" />
                    <span>Email Address *</span>
                  </label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.email ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* Previous Donation History (90-Day rule) */}
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                    Have you donated blood in the past?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHasDonatedBefore(false)}
                      className={`px-3 py-1 text-xs rounded-lg font-semibold transition-colors ${
                        !hasDonatedBefore
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                          : 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      First Time
                    </button>
                    <button
                      type="button"
                      onClick={() => setHasDonatedBefore(true)}
                      className={`px-3 py-1 text-xs rounded-lg font-semibold transition-colors ${
                        hasDonatedBefore
                          ? 'bg-rose-700 text-white'
                          : 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      Yes, Donated Before
                    </button>
                  </div>
                </div>

                {hasDonatedBefore && (
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-rose-600" />
                      <span>Date of Last Blood Donation *</span>
                    </label>
                    <input
                      type="date"
                      value={lastDonationDate}
                      max={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setLastDonationDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    {errors.lastDonationDate && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.lastDonationDate}</p>
                    )}
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                      Our system calculates a mandatory 90-day cooldown between whole blood donations to ensure red blood cell regeneration.
                    </p>
                  </div>
                )}
              </div>

              {/* Availability Toggle */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                    Immediate Availability
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Show profile as "Available Now" for urgent hospital requests
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvailable(!isAvailable)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    isAvailable ? 'bg-[#1FA89A]' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                  aria-pressed={isAvailable}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isAvailable ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Health Eligibility Checkbox */}
              <div>
                <label className="flex items-start gap-3 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={weightConfirmed}
                    onChange={(e) => setWeightConfirmed(e.target.checked)}
                    className="mt-0.5 rounded text-rose-700 focus:ring-rose-500 w-4 h-4 shrink-0"
                  />
                  <span>
                    I confirm that I weigh <strong className="text-stone-900 dark:text-white">45 kg or more</strong>, have normal blood pressure, and have not had a tattoo, major surgery, or dental procedure in the last 6 months.
                  </span>
                </label>
                {errors.weightConfirmed && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.weightConfirmed}</p>
                )}
              </div>

              {/* Submit CTA */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-sm rounded-2xl shadow-lg shadow-rose-900/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register as Blood Donor</span>
                </button>
              </div>

            </form>

          </div>
        )}

      </div>
    </section>
  );
};
