import React, { useState, useMemo } from 'react';
import { 
  User, 
  Droplet, 
  Calendar, 
  Scale, 
  Heart, 
  ShieldCheck, 
  AlertTriangle, 
  XCircle, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Phone, 
  Mail,
  HelpCircle,
  Clock
} from 'lucide-react';
import { BloodGroup, DonorDetails, DonorHealthChecks, UserAuth } from '../../types';
import { 
  ALL_BLOOD_GROUPS, 
  calculateAgeFromDob, 
  evaluateHealthEligibility,
  daysUntilEligible,
  getNextEligibleDate
} from '../../utils/bloodLogic';
import { getBloodGroupStyle } from '../../utils/bloodBadgeColors';
import { OnboardingProgressBar } from './OnboardingProgressBar';

interface Step2DonorDetailsProps {
  userAuth: UserAuth;
  initialData?: Partial<DonorDetails> | null;
  onSaveAndNext: (details: DonorDetails) => void;
  onBack: () => void;
}

export const Step2DonorDetails: React.FC<Step2DonorDetailsProps> = ({
  userAuth,
  initialData,
  onSaveAndNext,
  onBack,
}) => {
  // Personal Info
  const [fullName, setFullName] = useState(initialData?.fullName || userAuth.name || '');
  const [dob, setDob] = useState(initialData?.dateOfBirth || '2000-01-15');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>(
    initialData?.gender || 'Male'
  );
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(initialData?.bloodGroup || 'O+');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [weightKg, setWeightKg] = useState<number | ''>(initialData?.weightKg || 65);
  const [hasDonatedBefore, setHasDonatedBefore] = useState(!!initialData?.lastDonationDate);
  const [lastDonationDate, setLastDonationDate] = useState(initialData?.lastDonationDate || '');
  
  // Health Checks
  const [healthChecks, setHealthChecks] = useState<DonorHealthChecks>({
    recentFeverOrInfection: initialData?.healthChecks?.recentFeverOrInfection || false,
    onAntibioticsOrMedication: initialData?.healthChecks?.onAntibioticsOrMedication || false,
    chronicIllness: initialData?.healthChecks?.chronicIllness || false,
    surgeryOrTattooLast6Months: initialData?.healthChecks?.surgeryOrTattooLast6Months || false,
    pregnantOrBreastfeeding: initialData?.healthChecks?.pregnantOrBreastfeeding || false,
  });

  // Contact preferences & Consent
  const [isAvailable, setIsAvailable] = useState(initialData?.isAvailable ?? true);
  const [preferredContact, setPreferredContact] = useState<'Call' | 'WhatsApp' | 'Email'>(
    initialData?.preferredContact || 'WhatsApp'
  );
  const [consentShareDetails, setConsentShareDetails] = useState(initialData?.consentShareDetails || false);
  const [acceptPrivacyPolicy, setAcceptPrivacyPolicy] = useState(initialData?.acceptPrivacyPolicy || false);

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Computed Age
  const calculatedAge = useMemo(() => calculateAgeFromDob(dob), [dob]);

  // Cooldown calculation
  const cooldownDaysLeft = useMemo(() => {
    return hasDonatedBefore && lastDonationDate ? daysUntilEligible(lastDonationDate) : 0;
  }, [hasDonatedBefore, lastDonationDate]);

  const returnDateString = useMemo(() => {
    return hasDonatedBefore && lastDonationDate ? getNextEligibleDate(lastDonationDate) : null;
  }, [hasDonatedBefore, lastDonationDate]);

  // Live Eligibility Result
  const eligibilityResult = useMemo(() => {
    return evaluateHealthEligibility({
      age: calculatedAge,
      weightKg: Number(weightKg) || 0,
      gender,
      lastDonationDate: hasDonatedBefore && lastDonationDate ? lastDonationDate : null,
      healthChecks,
    });
  }, [calculatedAge, weightKg, gender, hasDonatedBefore, lastDonationDate, healthChecks]);

  // Form Validation
  const validate = () => {
    const errs: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 3) {
      errs.fullName = 'Full legal name must be at least 3 characters.';
    }

    if (!dob) {
      errs.dob = 'Please specify your date of birth.';
    } else if (calculatedAge < 18 || calculatedAge > 65) {
      errs.dob = `Age is ${calculatedAge} years. Donors must be between 18 and 65 years old.`;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      errs.phone = 'Please enter a valid 10-digit mobile contact number.';
    }

    const weightNum = Number(weightKg);
    if (!weightKg || isNaN(weightNum) || weightNum < 50) {
      errs.weightKg = 'Weight must be at least 50 kg for safe whole blood donation.';
    }

    if (hasDonatedBefore && !lastDonationDate) {
      errs.lastDonationDate = 'Please select your most recent donation date.';
    }

    if (!consentShareDetails) {
      errs.consentShareDetails = 'You must agree to share contact info with verified requesters.';
    }

    if (!acceptPrivacyPolicy) {
      errs.acceptPrivacyPolicy = 'Please accept the privacy policy to continue.';
    }

    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    const details: DonorDetails = {
      fullName: fullName.trim(),
      dateOfBirth: dob,
      age: calculatedAge,
      gender,
      bloodGroup,
      phone: phone.startsWith('+91') ? phone.trim() : `+91 ${phone.trim()}`,
      email: userAuth.email,
      weightKg: Number(weightKg),
      lastDonationDate: hasDonatedBefore && lastDonationDate ? lastDonationDate : null,
      healthChecks,
      isAvailable,
      preferredContact,
      consentShareDetails,
      acceptPrivacyPolicy,
      eligibilityStatus: eligibilityResult.status,
      eligibilityReason: eligibilityResult.reason,
      nextEligibleDate: eligibilityResult.nextEligibleDate || null,
    };

    onSaveAndNext(details);
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-[#0F1424] text-stone-900 dark:text-stone-100 py-10 px-4 sm:px-6 lg:px-8 transition-colors relative overflow-hidden">
      
      {/* Decorative ambient gradient blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-gradient-to-tr from-[#B3202F]/10 via-[#FF6B6B]/10 to-transparent blur-3xl pointer-events-none animate-blob-slow" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-gradient-to-br from-[#1FA89A]/10 to-transparent blur-3xl pointer-events-none animate-blob-slow-delay" />

      {/* Progress Bar */}
      <OnboardingProgressBar currentStep={2} />

      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        
        {/* Navigation & Progress Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Step 1</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs font-bold text-[#B3202F] dark:text-rose-300">
            <span className="w-2 h-2 rounded-full bg-[#B3202F]" />
            <span>Step 2 of 3: Donor & Health Details</span>
          </div>
        </div>

        {/* Card Title */}
        <div className="backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-6 sm:p-10 shadow-xl shadow-stone-900/5 dark:shadow-black/30 border border-stone-200 dark:border-stone-800 bdf-card-lift">
          
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight font-serif-heading">
              Donor Information & Medical Screening
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              Please answer accurately to ensure patient safety and protect your own well-being.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Section A: Basic Demographics */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 pb-2 border-b border-stone-100 dark:border-stone-800 flex items-center gap-2">
                <User className="w-4 h-4 text-[#B3202F]" />
                <span>1. Personal & Contact Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jaswinder Singh"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  />
                  {validationErrors.fullName && (
                    <p className="text-[11px] text-[#B3202F] mt-1">{validationErrors.fullName}</p>
                  )}
                </div>

                {/* Date of Birth & Computed Age */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#B3202F]" />
                      <span>Date of Birth *</span>
                    </label>
                    <span className="text-xs font-bold text-stone-600 dark:text-stone-300">
                      Age: {calculatedAge} yrs
                    </span>
                  </div>
                  <input
                    type="date"
                    value={dob}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  />
                  {validationErrors.dob && (
                    <p className="text-[11px] text-[#B3202F] mt-1">{validationErrors.dob}</p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                    Biological Gender *
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#B3202F]" />
                    <span>Phone Number (10 Digits) *</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="98141 23456"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  />
                  {validationErrors.phone && (
                    <p className="text-[11px] text-[#B3202F] mt-1">{validationErrors.phone}</p>
                  )}
                </div>

                {/* Email (Prefilled from Login) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-stone-400" />
                    <span>Account Email</span>
                  </label>
                  <input
                    type="email"
                    value={userAuth.email}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-850 text-stone-500 text-sm cursor-not-allowed"
                  />
                </div>

              </div>
            </div>

            {/* Section B: Blood Group & Weight */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 pb-2 border-b border-stone-100 dark:border-stone-800 flex items-center gap-2">
                <Droplet className="w-4 h-4 text-[#B3202F]" />
                <span>2. Blood Type & Body Weight</span>
              </h3>

              {/* Blood Group Buttons with distinct color per group */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-2">
                  Select Blood Group *
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {ALL_BLOOD_GROUPS.map((bg) => {
                    const style = getBloodGroupStyle(bg);
                    const isSelected = bloodGroup === bg;
                    return (
                      <button
                        type="button"
                        key={bg}
                        onClick={() => setBloodGroup(bg)}
                        className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          isSelected
                            ? `${style.badgeClass} scale-105 ring-2 ring-white/60 dark:ring-white/40`
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-750'
                        }`}
                      >
                        {bg}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight in kg */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-[#B3202F]" />
                    <span>Weight in kg (Minimum 50 kg) *</span>
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={200}
                    placeholder="65"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
                  />
                  {validationErrors.weightKg && (
                    <p className="text-[11px] text-[#B3202F] mt-1">{validationErrors.weightKg}</p>
                  )}
                </div>

                {/* Last Donation Date */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                      Have you donated blood before?
                    </label>
                    <button
                      type="button"
                      onClick={() => setHasDonatedBefore(!hasDonatedBefore)}
                      className="text-xs font-semibold text-[#B3202F] hover:underline"
                    >
                      {hasDonatedBefore ? 'First-Time Donor' : 'Donated Before'}
                    </button>
                  </div>

                  {hasDonatedBefore ? (
                    <div>
                      <input
                        type="date"
                        value={lastDonationDate}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setLastDonationDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                      />
                      {cooldownDaysLeft > 0 ? (
                        <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>Eligible again on <strong>{returnDateString}</strong> ({cooldownDaysLeft} days cooldown remaining).</span>
                        </p>
                      ) : (
                        <p className="text-[11px] text-emerald-600 mt-1">
                          ✓ Over 90 days have passed. You are eligible to donate!
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs text-stone-500">
                      Marked as a first-time voluntary blood donor.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section C: Health Checks (Yes/No questions) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#B3202F]" />
                  <span>3. Preliminary Medical Screening</span>
                </h3>
                <span className="text-xs text-stone-400">All questions required</span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'recentFeverOrInfection',
                    q: 'Have you had a fever, cough, flu, or infection in the last 48 hours?',
                    info: 'Requires a 14-day recovery buffer.',
                  },
                  {
                    key: 'onAntibioticsOrMedication',
                    q: 'Are you currently taking any antibiotics or acute prescribed medications?',
                    info: 'Requires 7 days after course completion.',
                  },
                  {
                    key: 'chronicIllness',
                    q: 'Do you have a chronic medical condition (e.g. insulin-treated diabetes, cardiac disease, hepatitis, HIV)?',
                    info: 'Permanent deferral for donor and patient safety.',
                  },
                  {
                    key: 'surgeryOrTattooLast6Months',
                    q: 'Have you undergone major surgery, got a tattoo, or had body piercing in the last 6 months?',
                    info: 'Requires a standard 6-month biological window.',
                  },
                  ...(gender.toLowerCase().includes('female')
                    ? [
                        {
                          key: 'pregnantOrBreastfeeding',
                          q: 'Are you currently pregnant or breastfeeding?',
                          info: 'Temporary deferral until 6 months post-lactation.',
                        },
                      ]
                    : []),
                ].map((item) => {
                  const currentValue = (healthChecks as any)[item.key];
                  return (
                    <div
                      key={item.key}
                      className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-750 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-stone-800 dark:text-stone-200">{item.q}</p>
                        <p className="text-[11px] text-stone-500">{item.info}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setHealthChecks({ ...healthChecks, [item.key]: false })}
                          className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                            !currentValue
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                          }`}
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => setHealthChecks({ ...healthChecks, [item.key]: true })}
                          className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                            currentValue
                              ? 'bg-[#B3202F] text-white shadow-xs'
                              : 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300'
                          }`}
                        >
                          Yes
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section D: Availability & Preferences */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200 pb-2 border-b border-stone-100 dark:border-stone-800">
                4. Contact Preferences & Availability
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Availability Switch */}
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                      Immediate Availability
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      Show me as "Available Now" for hospital transfusions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvailable(!isAvailable)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      isAvailable ? 'bg-emerald-600' : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isAvailable ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Preferred Contact Method */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                    Preferred Contact Channel
                  </label>
                  <select
                    value={preferredContact}
                    onChange={(e) => setPreferredContact(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm"
                  >
                    <option value="WhatsApp">WhatsApp Message</option>
                    <option value="Call">Direct Phone Call</option>
                    <option value="Email">Email Notification</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section E: Live Eligibility Result Card */}
            <div
              className={`p-5 rounded-2xl border transition-all ${
                eligibilityResult.status === 'Eligible'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60'
                  : eligibilityResult.status === 'Temporarily not eligible'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
                  : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
              }`}
            >
              <div className="flex items-start gap-3">
                {eligibilityResult.status === 'Eligible' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : eligibilityResult.status === 'Temporarily not eligible' ? (
                  <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-[#B3202F] shrink-0 mt-0.5" />
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Preliminary Assessment:
                    </span>
                    <strong
                      className={`text-sm font-bold ${
                        eligibilityResult.status === 'Eligible'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : eligibilityResult.status === 'Temporarily not eligible'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-[#B3202F] dark:text-rose-400'
                      }`}
                    >
                      {eligibilityResult.status}
                    </strong>
                  </div>

                  <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                    {eligibilityResult.reason}
                  </p>

                  <p className="text-[10px] text-stone-400 italic pt-1">
                    * Disclaimer: This digital questionnaire is a preliminary pre-screening check and does not replace the mandatory physical hemoglobin test, blood pressure check, and laboratory serology screening conducted at a licensed blood bank before transfusion.
                  </p>
                </div>
              </div>
            </div>

            {/* Section F: Consent & Legal Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
              <label className="flex items-start gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentShareDetails}
                  onChange={(e) => setConsentShareDetails(e.target.checked)}
                  className="rounded text-[#B3202F] focus:ring-[#B3202F] w-4 h-4 mt-0.5 shrink-0"
                />
                <span>
                  I agree to share my blood group, approximate locality, and contact details with verified blood seekers once I explicitly accept an incoming emergency request. *
                </span>
              </label>
              {validationErrors.consentShareDetails && (
                <p className="text-[11px] text-[#B3202F] ml-6">{validationErrors.consentShareDetails}</p>
              )}

              <label className="flex items-start gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPrivacyPolicy}
                  onChange={(e) => setAcceptPrivacyPolicy(e.target.checked)}
                  className="rounded text-[#B3202F] focus:ring-[#B3202F] w-4 h-4 mt-0.5 shrink-0"
                />
                <span>
                  I accept the Privacy Policy and confirm that all medical screening responses provided above are true to the best of my knowledge. *
                </span>
              </label>
              {validationErrors.acceptPrivacyPolicy && (
                <p className="text-[11px] text-[#B3202F] ml-6">{validationErrors.acceptPrivacyPolicy}</p>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBack}
                className="py-3 px-5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Back
              </button>

              <button
                type="submit"
                className="py-3.5 px-6 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.99] text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-900/30 hover:shadow-rose-900/40 transition-all flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F]"
              >
                <span>Save & Proceed to Location (Step 3)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
