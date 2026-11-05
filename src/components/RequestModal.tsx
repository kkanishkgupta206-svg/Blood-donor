import React, { useState } from 'react';
import { 
  X, 
  Send, 
  AlertTriangle, 
  ShieldCheck, 
  Heart, 
  Building2, 
  Phone, 
  User, 
  Droplet 
} from 'lucide-react';
import { Donor, BloodGroup, UrgencyLevel, BloodRequest } from '../types';
import { triggerCelebrationConfetti } from '../utils/celebration';
import { getBloodGroupStyle } from '../utils/bloodBadgeColors';

interface RequestModalProps {
  donor: Donor | null;
  onClose: () => void;
  onSubmitRequest: (newRequest: Omit<BloodRequest, 'id' | 'createdAt' | 'status'>) => void;
}

export const RequestModal: React.FC<RequestModalProps> = ({
  donor,
  onClose,
  onSubmitRequest,
}) => {
  if (!donor) return null;

  const [patientName, setPatientName] = useState('');
  const [hospital, setHospital] = useState('');
  const [city, setCity] = useState(donor.city);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(donor.bloodGroup);
  const [unitsNeeded, setUnitsNeeded] = useState(1);
  const [urgency, setUrgency] = useState<UrgencyLevel>('Urgent');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!patientName.trim()) {
      errs.patientName = 'Patient name is required.';
    }
    if (!hospital.trim()) {
      errs.hospital = 'Hospital or medical facility name is required.';
    }
    const cleanPhone = requesterPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      errs.requesterPhone = 'Please enter a valid 10-digit Indian contact phone number.';
    }
    if (!message.trim()) {
      errs.message = 'Please provide brief details (e.g., surgery type, ward number).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmitRequest({
      donorId: donor.id,
      donorName: donor.name,
      patientName: patientName.trim(),
      hospital: hospital.trim(),
      city: city.trim(),
      bloodGroup,
      unitsNeeded: Number(unitsNeeded) || 1,
      urgency,
      requesterPhone: requesterPhone.trim(),
      message: message.trim(),
    });

    // Trigger celebratory success moment
    triggerCelebrationConfetti();
    setSubmitted(true);
  };

  const bgStyle = getBloodGroupStyle(donor.bloodGroup);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800 animate-in fade-in zoom-in-95 duration-200 bdf-card-lift text-stone-900 dark:text-stone-100"
        role="dialog"
        aria-labelledby="request-modal-title"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          aria-label="Close blood request modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          /* Celebratory Success Screen */
          <div className="text-center py-6 space-y-4">
            <div className="relative flex items-center justify-center mx-auto">
              <div className="w-16 h-16 bg-[#1FA89A]/15 dark:bg-[#1FA89A]/20 text-[#1FA89A] rounded-2xl flex items-center justify-center shadow-lg shadow-teal-900/20 ring-4 ring-[#1FA89A]/20">
                <ShieldCheck className="w-9 h-9 stroke-[2.2]" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-stone-900 dark:text-white font-serif-heading">
              Request Sent to {donor.name}!
            </h3>

            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              Your request for <strong className="text-stone-900 dark:text-white">{donor.bloodGroup}</strong> blood for patient <strong className="text-stone-900 dark:text-white">{patientName}</strong> has been logged with status <span className="inline-block px-2.5 py-0.5 font-bold text-amber-800 bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 rounded-full text-xs">Pending</span>.
            </p>

            <div className="p-4 bg-stone-50/90 dark:bg-stone-850/80 rounded-2xl text-xs text-stone-600 dark:text-stone-400 text-left border border-stone-200 dark:border-stone-800 shadow-xs">
              <p className="font-bold text-stone-900 dark:text-white mb-1.5 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B3202F]" />
                <span>Donor Privacy Protection Protocol</span>
              </p>
              <p className="leading-relaxed">
                {donor.name}'s direct phone number will be displayed in your "Donor Portal / Sent Requests" as soon as they tap <strong>Accept</strong> on their dashboard.
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={onClose}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-900/30 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Request Form */
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-[#B3202F] dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
              <Droplet className="w-4 h-4 fill-[#B3202F]" />
              <span>Direct Emergency Request</span>
            </div>
            
            <h3 id="request-modal-title" className="text-xl font-bold text-stone-900 dark:text-white font-serif-heading">
              Request Blood from {donor.name}
            </h3>
            
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-1 mb-5">
              <span>Targeted donor:</span>
              <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-black ${bgStyle.badgeClass}`}>
                {donor.bloodGroup}
              </span>
              <span>in {donor.area}, {donor.city}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Patient Name */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-rose-600" />
                  <span>Patient Full Name *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Chandra"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    errors.patientName ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                  }`}
                />
                {errors.patientName && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.patientName}</p>
                )}
              </div>

              {/* Hospital & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>Hospital / Blood Bank *</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DMC Ludhiana / PGI"
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                      errors.hospital ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                    }`}
                  />
                  {errors.hospital && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.hospital}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Units Needed
                  </label>
                  <select
                    value={unitsNeeded}
                    onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value={1}>1 Unit (approx. 450 ml)</option>
                    <option value={2}>2 Units</option>
                    <option value={3}>3 Units</option>
                    <option value={4}>4+ Units</option>
                  </select>
                </div>
              </div>

              {/* Urgency Level */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  Urgency Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Normal', 'Urgent', 'Critical'] as UrgencyLevel[]).map((level) => {
                    const isSelected = urgency === level;
                    const colorMap = {
                      Normal: isSelected ? 'bg-stone-800 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300',
                      Urgent: isSelected ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300',
                      Critical: isSelected ? 'bg-rose-700 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300',
                    };
                    return (
                      <button
                        type="button"
                        key={level}
                        onClick={() => setUrgency(level)}
                        className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${colorMap[level]}`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
                {urgency === 'Critical' && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Critical: Urgent transfusion required within 2–6 hours.</span>
                  </p>
                )}
              </div>

              {/* Requester Contact Phone */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-rose-600" />
                  <span>Attendant / Requester Phone Number *</span>
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    errors.requesterPhone ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                  }`}
                />
                {errors.requesterPhone && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.requesterPhone}</p>
                )}
              </div>

              {/* Clinical Message / Notes */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Message / Case Details *
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Admitted in ICU, elective bypass surgery scheduled tomorrow at 9 AM."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    errors.message ? 'border-rose-500' : 'border-stone-300 dark:border-stone-700'
                  }`}
                />
                {errors.message && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.message}</p>
                )}
              </div>

              {/* Privacy protection notice */}
              <div className="p-3 bg-stone-100 dark:bg-stone-800/80 rounded-xl text-[11px] text-stone-500 dark:text-stone-400 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Privacy Notice:</strong> The donor will be notified of this request. For anti-spam protection, their telephone number remains masked until they review and click Accept.
                </p>
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-[#B3202F] via-[#D92534] to-[#FF6B6B] hover:brightness-110 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-900/30 flex items-center gap-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B3202F] transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Blood Request</span>
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};
