import React, { useState } from 'react';
import { 
  User, 
  Droplet, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  Building2, 
  AlertTriangle, 
  ShieldCheck, 
  Edit3, 
  Save, 
  Check, 
  HeartHandshake,
  Send
} from 'lucide-react';
import { Donor, BloodRequest, RequestStatus } from '../types';
import { 
  isEligibleByDate, 
  daysUntilEligible, 
  getNextEligibleDate, 
  PUNJAB_CITIES 
} from '../utils/bloodLogic';
import { getBloodGroupStyle } from '../utils/bloodBadgeColors';
import { triggerCelebrationConfetti } from '../utils/celebration';

interface DonorDashboardProps {
  currentDonor: Donor;
  onUpdateDonor: (updated: Donor) => void;
  requests: BloodRequest[];
  onUpdateRequestStatus: (requestId: string, status: RequestStatus) => void;
  onNavigateToRegister: () => void;
}

export const DonorDashboard: React.FC<DonorDashboardProps> = ({
  currentDonor,
  onUpdateDonor,
  requests,
  onUpdateRequestStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'incoming' | 'all-requests' | 'edit-profile'>('incoming');
  const [isEditing, setIsEditing] = useState(false);

  // Edit profile form state
  const [editName, setEditName] = useState(currentDonor.name);
  const [editCity, setEditCity] = useState(currentDonor.city);
  const [editArea, setEditArea] = useState(currentDonor.area);
  const [editPhone, setEditPhone] = useState(currentDonor.phone);
  const [editLastDonationDate, setEditLastDonationDate] = useState(currentDonor.lastDonationDate || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Calculate cooldown & eligibility
  const eligible = isEligibleByDate(currentDonor.lastDonationDate);
  const daysLeft = daysUntilEligible(currentDonor.lastDonationDate);
  const nextEligibleDate = getNextEligibleDate(currentDonor.lastDonationDate);

  // Incoming requests directed to this donor
  const incomingRequests = requests.filter((r) => r.donorId === currentDonor.id);
  const pendingRequests = incomingRequests.filter((r) => r.status === 'Pending');

  // Toggle availability
  const handleToggleAvailability = () => {
    onUpdateDonor({
      ...currentDonor,
      isAvailable: !currentDonor.isAvailable,
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDonor({
      ...currentDonor,
      name: editName.trim(),
      city: editCity,
      area: editArea.trim(),
      phone: editPhone.trim(),
      lastDonationDate: editLastDonationDate || null,
    });
    setIsEditing(false);
    setSaveSuccess(true);
    triggerCelebrationConfetti();
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAcceptRequest = (requestId: string) => {
    triggerCelebrationConfetti();
    onUpdateRequestStatus(requestId, 'Accepted');
  };

  const donorBadge = getBloodGroupStyle(currentDonor.bloodGroup);

  return (
    <section className="py-12 bg-stone-50 dark:bg-[#0F1424] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <User className="w-4 h-4" />
              <span>Personal Donor Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Welcome, {currentDonor.name}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              Manage your availability status, review emergency incoming requests, and monitor your 90-day biological cooldown.
            </p>
          </div>
        </div>

        {saveSuccess && (
          <div className="mb-6 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/50 flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 shadow-sm animate-float-gentle">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Profile successfully updated!</span>
          </div>
        )}

        {/* Top 3 KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Card 1: Blood Group & Availability */}
          <div className="bdf-card-lift bg-white/95 dark:bg-[#151C33]/90 backdrop-blur-md p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Blood Group & Status
              </span>
              <span className={`text-xl font-black px-3.5 py-1 rounded-xl shadow-xs border ${donorBadge.bg} ${donorBadge.text} ${donorBadge.border}`}>
                {currentDonor.bloodGroup}
              </span>
            </div>

            <div className="space-y-1 mb-4">
              <h4 className="text-base font-bold text-stone-900 dark:text-white">
                {currentDonor.area}, {currentDonor.city}
              </h4>
              <p className="text-xs text-stone-500 font-mono">
                {currentDonor.phone} (Private to seekers)
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    currentDonor.isAvailable ? 'bg-[#1FA89A] shadow-[0_0_8px_rgba(31,168,154,0.6)] animate-pulse' : 'bg-stone-400'
                  }`}
                />
                <span className={`text-xs font-bold ${currentDonor.isAvailable ? 'text-[#1FA89A]' : 'text-stone-600 dark:text-stone-300'}`}>
                  {currentDonor.isAvailable ? 'Available Now' : 'Marked Unavailable'}
                </span>
              </div>
              
              <button
                onClick={handleToggleAvailability}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  currentDonor.isAvailable
                    ? 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    : 'bg-gradient-to-r from-[#1FA89A] to-teal-500 text-white hover:opacity-95 shadow-sm'
                }`}
              >
                {currentDonor.isAvailable ? 'Turn Off' : 'Turn On'}
              </button>
            </div>
          </div>

          {/* Card 2: 90-Day Eligibility Monitor */}
          <div className="bdf-card-lift bg-white/95 dark:bg-[#151C33]/90 backdrop-blur-md p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Biological Cooldown
              </span>
              <Clock className="w-5 h-5 text-rose-600" />
            </div>

            <div className="space-y-2 mb-4">
              {eligible ? (
                <div>
                  <div className="flex items-center gap-1.5 text-[#1FA89A] font-bold text-base">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Eligible to Donate</span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {currentDonor.lastDonationDate 
                      ? `Last whole blood donation: ${currentDonor.lastDonationDate} (>90 days elapsed)`
                      : 'No previous donations recorded. Fully eligible!'}
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-base">
                    <AlertTriangle className="w-5 h-5" />
                    <span>In Cooldown ({daysLeft} days remaining)</span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Last donated: {currentDonor.lastDonationDate}. <br />
                    Next eligible date: <strong className="text-stone-800 dark:text-stone-200">{nextEligibleDate}</strong>.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 text-[11px] text-stone-500">
              National Blood Transfusion Council mandates 90 days between donations for hemoglobin recovery.
            </div>
          </div>

          {/* Card 3: Lives Supported & Impact */}
          <div className="bdf-card-lift bg-white/95 dark:bg-[#151C33]/90 backdrop-blur-md p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800/80 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Community Impact
              </span>
              <HeartHandshake className="w-5 h-5 text-rose-600" />
            </div>

            <div className="space-y-1 mb-4">
              <span className="text-3xl font-extrabold text-stone-900 dark:text-white tabular-nums">
                {currentDonor.totalDonations}
              </span>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Total Voluntary Blood Donations
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-xs">
              <span className="text-stone-500">Incoming Alerts:</span>
              <span className="font-bold text-rose-700 dark:text-rose-400">
                {pendingRequests.length} Pending
              </span>
            </div>
          </div>

        </div>

        {/* Tabs for Request Management vs Profile Editing */}
        <div className="bg-white/95 dark:bg-[#151C33]/90 backdrop-blur-md rounded-3xl border border-stone-200/80 dark:border-stone-800 overflow-hidden shadow-sm">
          
          <div className="flex items-center border-b border-stone-200 dark:border-stone-800 px-6 pt-4 gap-4 text-xs font-bold">
            <button
              onClick={() => setActiveTab('incoming')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'incoming'
                  ? 'border-rose-700 text-rose-700 dark:text-rose-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <span>Incoming Requests to You</span>
              {pendingRequests.length > 0 && (
                <span className="px-1.5 py-0.2 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] text-white rounded-full text-[10px] font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('all-requests')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'all-requests'
                  ? 'border-rose-700 text-rose-700 dark:text-rose-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <span>All Network Requests ({requests.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('edit-profile')}
              className={`pb-3 border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'edit-profile'
                  ? 'border-rose-700 text-rose-700 dark:text-rose-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>

          <div className="p-6">
            
            {/* Tab 1: Incoming requests to this donor */}
            {activeTab === 'incoming' && (
              <div>
                {incomingRequests.length > 0 ? (
                  <div className="space-y-4">
                    {incomingRequests.map((req) => {
                      const reqBadge = getBloodGroupStyle(req.bloodGroup);
                      return (
                        <div
                          key={req.id}
                          className={`bdf-card-lift p-5 rounded-2xl border transition-all ${
                            req.status === 'Pending'
                              ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                              : req.status === 'Accepted'
                              ? 'bg-teal-50/50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-900/60'
                              : 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2.5">
                              <span className="font-extrabold text-stone-900 dark:text-white text-base">
                                Patient: {req.patientName}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${reqBadge.bg} ${reqBadge.text} ${reqBadge.border}`}>
                                {req.bloodGroup}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  req.urgency === 'Critical'
                                    ? 'bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] text-white shadow-xs'
                                    : req.urgency === 'Urgent'
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200'
                                }`}
                              >
                                {req.urgency}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-stone-500">Status:</span>
                              <span
                                className={`font-bold px-2.5 py-0.5 rounded-full ${
                                  req.status === 'Pending'
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    : req.status === 'Accepted'
                                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                                    : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 dark:text-stone-300 mb-3">
                            <div className="flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span><strong>Hospital:</strong> {req.hospital}, {req.city}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Droplet className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span><strong>Units:</strong> {req.unitsNeeded} unit ({req.bloodGroup})</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span><strong>Attendant Phone:</strong> {req.requesterPhone}</span>
                            </div>
                          </div>

                          {req.message && (
                            <div className="p-3 rounded-xl bg-white/70 dark:bg-stone-900/60 text-xs text-stone-600 dark:text-stone-300 mb-4 border border-stone-200/60 dark:border-stone-800/60">
                              <strong>Medical Note:</strong> "{req.message}"
                            </div>
                          )}

                          {/* Privacy Statement & Action Buttons */}
                          {req.status === 'Pending' ? (
                            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-stone-200/60 dark:border-stone-800">
                              <p className="text-[11px] text-stone-500 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#1FA89A] shrink-0" />
                                <span>Accepting will share your phone ({currentDonor.phone}) with the attendant.</span>
                              </p>

                              <div className="flex items-center gap-2 w-full sm:w-auto">
                                <button
                                  onClick={() => onUpdateRequestStatus(req.id, 'Declined')}
                                  className="flex-1 sm:flex-none px-4 py-1.5 rounded-xl text-xs font-semibold bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                                >
                                  Decline
                                </button>
                                <button
                                  onClick={() => handleAcceptRequest(req.id)}
                                  className="flex-1 sm:flex-none px-5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#1FA89A] to-teal-500 hover:opacity-95 text-white shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Accept & Reveal Phone</span>
                                </button>
                              </div>
                            </div>
                          ) : req.status === 'Accepted' ? (
                            <div className="p-2.5 rounded-xl bg-teal-100/60 dark:bg-teal-950/40 text-xs text-teal-800 dark:text-teal-300 font-medium flex items-center justify-between">
                              <span>You accepted this request. Please coordinate directly with the hospital or patient attendant.</span>
                              <button
                                onClick={() => onUpdateRequestStatus(req.id, 'Completed')}
                                className="px-3 py-1 bg-[#1FA89A] hover:bg-teal-600 text-white rounded-xl text-[11px] font-bold transition-colors"
                              >
                                Mark Completed
                              </button>
                            </div>
                          ) : (
                            <p className="text-xs text-stone-400 italic">This request was declined.</p>
                          )}

                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-10 space-y-2">
                    <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">
                      No incoming blood requests at this moment.
                    </p>
                    <p className="text-xs text-stone-500 max-w-sm mx-auto">
                      When patients in Punjab match your blood group ({currentDonor.bloodGroup}) and send an alert, it will appear here.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Requests History / Network perspective */}
            {activeTab === 'all-requests' && (
              <div className="space-y-4">
                <p className="text-xs text-stone-500 mb-2">
                  Showing requests associated with your account. Note that donor contact details are safely unlocked once a request is marked <strong>Accepted</strong>.
                </p>

                {requests.length === 0 ? (
                  <div className="text-center py-8 text-xs text-stone-500">
                    No requests found for your account.
                  </div>
                ) : (
                  requests.map((r) => {
                    const isAccepted = r.status === 'Accepted' || r.status === 'Completed';
                    const isMyIncoming = r.donorId === currentDonor.id;
                    const phoneToDisplay = isMyIncoming 
                      ? r.requesterPhone 
                      : (isAccepted ? (r.donorPhone || currentDonor.phone || 'Available') : '•••••••••• (Hidden)');
                    const netBadge = getBloodGroupStyle(r.bloodGroup);

                    return (
                      <div
                        key={r.id}
                        className="bdf-card-lift p-4 rounded-2xl bg-stone-50/80 dark:bg-stone-800/40 border border-stone-200/80 dark:border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <strong className="text-stone-900 dark:text-white font-bold text-sm">
                              Patient: {r.patientName}
                            </strong>
                            <span className={`px-2 py-0.5 font-black rounded-lg border text-[11px] ${netBadge.bg} ${netBadge.text} ${netBadge.border}`}>
                              {r.bloodGroup}
                            </span>
                            <span className="text-stone-500">· {r.hospital}, {r.city}</span>
                          </div>

                          <p className="text-stone-600 dark:text-stone-400">
                            Targeted Donor: <strong>{r.donorName}</strong> · {isMyIncoming ? `Attendant: ${r.requesterPhone}` : `Sent by You`}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="block text-[10px] text-stone-400 uppercase font-semibold">
                              {isMyIncoming ? 'Attendant Phone' : 'Donor Phone'}
                            </span>
                            <span className={`font-mono text-xs font-bold ${isAccepted ? 'text-[#1FA89A]' : 'text-stone-400'}`}>
                              {phoneToDisplay}
                            </span>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full font-bold text-xs ${
                              r.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : r.status === 'Accepted'
                                ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                                : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                            }`}
                          >
                            {r.status}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 3: Edit Profile Form */}
            {activeTab === 'edit-profile' && (
              <form onSubmit={handleSaveProfile} className="max-w-xl space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      City
                    </label>
                    <select
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    >
                      {PUNJAB_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Area / Sector
                    </label>
                    <input
                      type="text"
                      value={editArea}
                      onChange={(e) => setEditArea(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Date of Last Donation (Recalculates 90-day cooldown)
                  </label>
                  <input
                    type="date"
                    value={editLastDonationDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setEditLastDonationDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-900/20 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>

      </div>
    </section>
  );
};
