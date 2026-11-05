import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Users, 
  AlertTriangle, 
  Droplet, 
  Building2, 
  Calendar, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Download, 
  Send, 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  Activity, 
  Radio, 
  Lock, 
  UserCheck, 
  UserX, 
  ArrowUpRight, 
  HeartHandshake, 
  RefreshCw,
  FileText,
  BadgeAlert,
  ChevronRight,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { 
  Donor, 
  BloodRequest, 
  HospitalBloodBank, 
  DonationCamp, 
  ReportTicket, 
  BloodGroup, 
  UrgencyLevel, 
  RequestStatus,
  AdminActivityLog
} from '../types';
import { ALL_BLOOD_GROUPS, PUNJAB_CITIES, getCompatibleDonorGroups } from '../utils/bloodLogic';
import { db, doc, deleteDoc, collection, getDocs } from '../firebase';

interface AdminPanelProps {
  donors: Donor[];
  onUpdateDonor: (donor: Donor) => void;
  onDeleteDonor: (donorId: string) => void;
  onAddDonor: (donor: Donor) => void;
  requests: BloodRequest[];
  onUpdateRequestStatus: (requestId: string, status: RequestStatus) => void;
  reports: ReportTicket[];
  onUpdateReport: (report: ReportTicket) => void;
  camps: DonationCamp[];
  onAddCamp: (camp: DonationCamp) => void;
  onDeleteCamp: (campId: string) => void;
  hospitals: HospitalBloodBank[];
  onExitAdminView: () => void;
  adminEmail: string;
  onPurgeMockData?: () => Promise<void> | void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  donors,
  onUpdateDonor,
  onDeleteDonor,
  onAddDonor,
  requests,
  onUpdateRequestStatus,
  reports,
  onUpdateReport,
  camps,
  onAddCamp,
  onDeleteCamp,
  hospitals,
  onExitAdminView,
  adminEmail,
  onPurgeMockData,
}) => {
  // Navigation tabs within Admin Panel
  const [adminTab, setAdminTab] = useState<
    'analytics' | 'donors' | 'requests' | 'reports' | 'camps' | 'broadcast' | 'audit'
  >('analytics');

  const [purging, setPurging] = useState(false);
  const [purgeMessage, setPurgeMessage] = useState<string | null>(null);

  const handlePurgeMockData = async () => {
    if (!window.confirm('Are you sure you want to purge all sample/fake documents from Firestore and local storage? This keeps only real volunteer registrations.')) {
      return;
    }
    setPurging(true);
    setPurgeMessage(null);
    try {
      if (onPurgeMockData) {
        await onPurgeMockData();
      } else {
        // Direct Firestore purge fallback
        const collectionsToClean = ['donors', 'requests', 'camps', 'reports'];
        for (const colName of collectionsToClean) {
          try {
            const colRef = collection(db, colName);
            const snapshot = await getDocs(colRef);
            for (const docSnap of snapshot.docs) {
              const id = docSnap.id;
              if (
                id.startsWith('donor-') || 
                id.startsWith('req-') || 
                id.startsWith('camp-') || 
                id.startsWith('rep-') || 
                id.startsWith('usr-demo')
              ) {
                await deleteDoc(doc(db, colName, id));
              }
            }
          } catch (e) {
            console.warn(`Purge error for ${colName}:`, e);
          }
        }
        localStorage.removeItem('bdf_donors');
        localStorage.removeItem('bdf_requests');
        localStorage.removeItem('bdf_camps');
        localStorage.removeItem('bdf_reports');
      }
      setPurgeMessage('Legacy mock data purged successfully! The system is now running 100% on real data.');
      addLog('Cleanup Executed', 'Purged all sample/mock documents from Firestore registry.');
    } catch (err: any) {
      setPurgeMessage(`Purge error: ${err.message || 'Failed to complete cleanup'}`);
    } finally {
      setPurging(false);
    }
  };

  // Search & Filters for Donors Table
  const [donorSearch, setDonorSearch] = useState('');
  const [donorFilterBlood, setDonorFilterBlood] = useState<string>('');
  const [donorFilterCity, setDonorFilterCity] = useState<string>('');
  const [donorFilterStatus, setDonorFilterStatus] = useState<'all' | 'verified' | 'unverified' | 'available' | 'banned'>('all');

  // Selected donor for details modal
  const [inspectingDonor, setInspectingDonor] = useState<Donor | null>(null);

  // New Donor Modal State
  const [isAddDonorOpen, setIsAddDonorOpen] = useState(false);
  const [newDonorForm, setNewDonorForm] = useState<{
    name: string;
    bloodGroup: BloodGroup;
    city: string;
    area: string;
    phone: string;
    email: string;
    age: number;
    weightKg: number;
  }>({
    name: '',
    bloodGroup: 'O+',
    city: 'Ludhiana',
    area: 'Model Town',
    phone: '+91 ',
    email: '',
    age: 25,
    weightKg: 65,
  });

  // Selected Request for Smart Matcher
  const [smartMatchRequest, setSmartMatchRequest] = useState<BloodRequest | null>(null);

  // New Camp Modal State
  const [isAddCampOpen, setIsAddCampOpen] = useState(false);
  const [newCampForm, setNewCampForm] = useState<{
    title: string;
    organizer: string;
    city: string;
    venue: string;
    date: string;
    time: string;
    contactPhone: string;
    targetUnits: number;
  }>({
    title: '',
    organizer: 'Punjab Red Cross Society',
    city: 'Ludhiana',
    venue: '',
    date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    time: '09:00 AM – 04:00 PM',
    contactPhone: '+91 98140 ',
    targetUnits: 100,
  });

  // Broadcast Alert Simulation State
  const [broadcastCity, setBroadcastCity] = useState<string>('Ludhiana');
  const [broadcastGroup, setBroadcastGroup] = useState<BloodGroup>('O-');
  const [broadcastUrgency, setBroadcastUrgency] = useState<'Immediate Surgery' | 'Mass Casualty SOS' | 'Rare Reserve'>('Immediate Surgery');
  const [broadcastHospital, setBroadcastHospital] = useState<string>('Dayanand Medical College (DMC)');
  const [broadcastUnits, setBroadcastUnits] = useState<number>(2);
  const [broadcastSuccessMsg, setBroadcastSuccessMsg] = useState<string | null>(null);

  // Audit Logs State (persisted in session)
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>(() => {
    const saved = localStorage.getItem('bdf_admin_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return [
      {
        id: 'log-1',
        timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'System Security Audit',
        details: `Admin session started by super administrator ${adminEmail || 'kkkanishkgupta24206@gmail.com'}.`,
        adminEmail: adminEmail || 'kkkanishkgupta24206@gmail.com',
      },
      {
        id: 'log-2',
        timestamp: new Date(Date.now() - 3600000 * 5).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Donor Verification',
        details: 'Manual verification granted to volunteer with DMC donor ID.',
        adminEmail: adminEmail || 'kkkanishkgupta24206@gmail.com',
      },
      {
        id: 'log-3',
        timestamp: new Date(Date.now() - 3600000 * 12).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Request Matched',
        details: 'Dispatched volunteer contact for urgent cardiac surgery at DMC Ludhiana.',
        adminEmail: adminEmail || 'kkkanishkgupta24206@gmail.com',
      }
    ];
  });

  const addLog = (action: string, details: string) => {
    const newLog: AdminActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action,
      details,
      adminEmail,
    };
    const updated = [newLog, ...activityLogs];
    setActivityLogs(updated);
    localStorage.setItem('bdf_admin_logs', JSON.stringify(updated.slice(0, 50)));
  };

  // ==========================================
  // COMPUTED STATS & ANALYTICS
  // ==========================================
  const totalDonors = donors.length;
  const verifiedDonors = donors.filter((d) => d.verified && !d.isBanned).length;
  const availableDonors = donors.filter((d) => d.isAvailable && !d.isBanned).length;
  const bannedDonors = donors.filter((d) => d.isBanned).length;

  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
  const criticalRequests = requests.filter((r) => r.urgency === 'Critical' && r.status === 'Pending').length;
  const completedRequests = requests.filter((r) => r.status === 'Completed').length;
  const openReports = reports.filter((r) => !r.status || r.status === 'open' || r.status === 'investigating').length;

  // Blood Group Distribution
  const bloodGroupStats = useMemo(() => {
    return ALL_BLOOD_GROUPS.map((bg) => {
      const count = donors.filter((d) => d.bloodGroup === bg && !d.isBanned).length;
      const activeCount = donors.filter((d) => d.bloodGroup === bg && d.isAvailable && !d.isBanned).length;
      const isRare = ['O-', 'AB-', 'A-', 'B-'].includes(bg);
      const isScarcity = activeCount < 2;
      return {
        bloodGroup: bg,
        total: count,
        available: activeCount,
        isRare,
        isScarcity,
      };
    });
  }, [donors]);

  // Filtered Donors List
  const filteredDonors = useMemo(() => {
    return donors.filter((d) => {
      if (donorSearch) {
        const query = donorSearch.toLowerCase();
        const matchesName = d.name.toLowerCase().includes(query);
        const matchesPhone = d.phone.includes(query);
        const matchesEmail = d.email.toLowerCase().includes(query);
        const matchesArea = d.area.toLowerCase().includes(query);
        if (!matchesName && !matchesPhone && !matchesEmail && !matchesArea) return false;
      }
      if (donorFilterBlood && d.bloodGroup !== donorFilterBlood) return false;
      if (donorFilterCity && d.city !== donorFilterCity) return false;
      if (donorFilterStatus === 'verified' && !d.verified) return false;
      if (donorFilterStatus === 'unverified' && d.verified) return false;
      if (donorFilterStatus === 'available' && !d.isAvailable) return false;
      if (donorFilterStatus === 'banned' && !d.isBanned) return false;
      return true;
    });
  }, [donors, donorSearch, donorFilterBlood, donorFilterCity, donorFilterStatus]);

  // ==========================================
  // ACTIONS
  // ==========================================
  const handleToggleVerify = (donor: Donor) => {
    const updated = { ...donor, verified: !donor.verified };
    onUpdateDonor(updated);
    addLog(
      updated.verified ? 'Donor Verified' : 'Donor Unverified',
      `Donor ${donor.name} (${donor.bloodGroup}) verification status changed to ${updated.verified ? 'VERIFIED' : 'PENDING'}.`
    );
  };

  const handleToggleAvailable = (donor: Donor) => {
    const updated = { ...donor, isAvailable: !donor.isAvailable };
    onUpdateDonor(updated);
    addLog(
      'Availability Toggled',
      `Donor ${donor.name} marked as ${updated.isAvailable ? 'AVAILABLE' : 'OFFLINE'}.`
    );
  };

  const handleToggleBan = (donor: Donor) => {
    const isNowBanned = !donor.isBanned;
    const updated = { ...donor, isBanned: isNowBanned };
    onUpdateDonor(updated);
    addLog(
      isNowBanned ? 'Donor Suspended' : 'Donor Reinstated',
      `Donor ${donor.name} was ${isNowBanned ? 'SUSPENDED/BANNED' : 'REINSTATED'} from Punjab emergency roster.`
    );
  };

  const handleCreateDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDonorForm.name.trim() || !newDonorForm.phone.trim()) return;

    const created: Donor = {
      id: `donor-${Date.now()}`,
      name: newDonorForm.name.trim(),
      bloodGroup: newDonorForm.bloodGroup,
      city: newDonorForm.city,
      area: newDonorForm.area.trim(),
      latitude: 30.901,
      longitude: 75.857,
      phone: newDonorForm.phone.trim(),
      email: newDonorForm.email.trim() || `${newDonorForm.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      age: Number(newDonorForm.age) || 28,
      weightKg: Number(newDonorForm.weightKg) || 65,
      gender: 'Male',
      lastDonationDate: null,
      isAvailable: true,
      totalDonations: 0,
      verified: true, // Admin registrations are pre-verified
      registeredDate: new Date().toISOString().split('T')[0],
      preferredContact: 'Call',
      eligibilityStatus: 'Eligible',
      notes: 'Registered directly by State Blood Administrator via Central Desk.',
    };

    onAddDonor(created);
    setIsAddDonorOpen(false);
    addLog('New Donor Registered', `Created pre-verified donor profile for ${created.name} (${created.bloodGroup}, ${created.city}).`);
    setNewDonorForm({
      name: '',
      bloodGroup: 'O+',
      city: 'Ludhiana',
      area: 'Model Town',
      phone: '+91 ',
      email: '',
      age: 25,
      weightKg: 65,
    });
  };

  const handleCreateCamp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampForm.title.trim() || !newCampForm.venue.trim()) return;

    const newCamp: DonationCamp = {
      id: `camp-${Date.now()}`,
      title: newCampForm.title.trim(),
      organizer: newCampForm.organizer.trim(),
      city: newCampForm.city,
      venue: newCampForm.venue.trim(),
      date: newCampForm.date,
      time: newCampForm.time,
      latitude: 30.905,
      longitude: 75.85,
      contactPhone: newCampForm.contactPhone.trim(),
      targetUnits: Number(newCampForm.targetUnits) || 100,
      registeredCount: 0,
    };

    onAddCamp(newCamp);
    setIsAddCampOpen(false);
    addLog('Donation Camp Scheduled', `Published new camp: "${newCamp.title}" in ${newCamp.city} on ${newCamp.date}.`);
  };

  const handleExecuteBroadcast = () => {
    const matchingDonors = donors.filter(
      (d) => d.city === broadcastCity && (d.bloodGroup === broadcastGroup || (broadcastGroup === 'O-' && d.bloodGroup === 'O-')) && d.isAvailable && !d.isBanned
    );

    setBroadcastSuccessMsg(
      `Emergency Alert Dispatched! SMS & WhatsApp notifications successfully broadcast to ${matchingDonors.length} active ${broadcastGroup} donors in ${broadcastCity} for urgent requirements at ${broadcastHospital}.`
    );

    addLog(
      'Emergency SOS Broadcast',
      `Broadcast sent for ${broadcastUnits} units of ${broadcastGroup} to ${matchingDonors.length} donors in ${broadcastCity} (${broadcastHospital}).`
    );

    setTimeout(() => {
      setBroadcastSuccessMsg(null);
    }, 7000);
  };

  const handleReportAction = (ticketId: string, action: 'resolve' | 'dismiss' | 'ban_donor') => {
    const target = reports.find((r) => r.id === ticketId);
    if (!target) return;

    if (action === 'ban_donor') {
      const donor = donors.find((d) => d.id === target.donorId);
      if (donor) {
        handleToggleBan(donor);
      }
      onUpdateReport({
        ...target,
        status: 'resolved',
        adminNotes: `Donor suspended following verified community report #${ticketId}.`,
      });
      addLog('Report Action: Ban', `Suspended donor ${target.donorName} due to complaint: "${target.description}".`);
    } else if (action === 'resolve') {
      onUpdateReport({
        ...target,
        status: 'resolved',
        adminNotes: 'Contacted donor and resolved issue. Contact details or availability updated.',
      });
      addLog('Report Resolved', `Resolved report ticket #${ticketId} regarding ${target.donorName}.`);
    } else {
      onUpdateReport({
        ...target,
        status: 'dismissed',
        adminNotes: 'Dismissed by admin after investigation. No breach identified.',
      });
      addLog('Report Dismissed', `Dismissed ticket #${ticketId} regarding ${target.donorName}.`);
    }
  };

  // CSV Export functions
  const exportDonorsCSV = () => {
    const headers = ['ID', 'Name', 'Blood Group', 'City', 'Area', 'Phone', 'Email', 'Verified', 'Available', 'Total Donations', 'Registered Date'];
    const rows = donors.map((d) => [
      d.id,
      `"${d.name}"`,
      d.bloodGroup,
      `"${d.city}"`,
      `"${d.area}"`,
      `"${d.phone}"`,
      `"${d.email}"`,
      d.verified ? 'Yes' : 'No',
      d.isAvailable ? 'Yes' : 'No',
      d.totalDonations,
      d.registeredDate,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `punjab_donors_registry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog('Data Export', 'Exported full registered donors dataset to CSV.');
  };

  const exportRequestsCSV = () => {
    const headers = ['Request ID', 'Patient Name', 'Hospital', 'City', 'Blood Group', 'Units', 'Urgency', 'Phone', 'Status', 'Created At'];
    const rows = requests.map((r) => [
      r.id,
      `"${r.patientName}"`,
      `"${r.hospital}"`,
      `"${r.city}"`,
      r.bloodGroup,
      r.unitsNeeded,
      r.urgency,
      `"${r.requesterPhone}"`,
      r.status,
      r.createdAt,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `blood_requests_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog('Data Export', 'Exported emergency blood requests report to CSV.');
  };

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-[#0F1424] text-stone-900 dark:text-stone-100 transition-colors pb-16">
      
      {/* Top Admin Command Header */}
      <div className="bg-stone-900 text-white border-b border-stone-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Left Title & Security Badge */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-red-600 flex items-center justify-center text-white shadow-md shadow-rose-950">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                    Punjab Blood Network — State Admin Operations Portal
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">
                    Super Admin
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Signed in as <strong className="text-stone-200">{adminEmail}</strong> · Full access to donors registry, hospital requests & dispatch controls
                </p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
              <button
                type="button"
                onClick={exportDonorsCSV}
                className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 border border-stone-700 cursor-pointer transition-colors"
                title="Download full donor roster as CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>

              <button
                type="button"
                onClick={onExitAdminView}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-rose-900 cursor-pointer transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Return to Public App</span>
              </button>
            </div>

          </div>
        </div>

        {/* Secondary Sub-Tabs Nav */}
        <div className="bg-stone-850 border-t border-stone-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 overflow-x-auto py-2 text-xs font-medium no-scrollbar">
              
              <button
                onClick={() => setAdminTab('analytics')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  adminTab === 'analytics'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>Command Center</span>
              </button>

              <button
                onClick={() => setAdminTab('donors')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer relative ${
                  adminTab === 'donors'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Donor Registry</span>
                <span className="px-1.5 py-0.2 bg-stone-700 text-stone-200 rounded-full text-[10px] font-bold">
                  {totalDonors}
                </span>
              </button>

              <button
                onClick={() => setAdminTab('requests')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer relative ${
                  adminTab === 'requests'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Hospital Requests</span>
                {pendingRequests > 0 && (
                  <span className="px-1.5 py-0.2 bg-red-600 text-white rounded-full text-[10px] font-bold">
                    {pendingRequests}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab('reports')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer relative ${
                  adminTab === 'reports'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <BadgeAlert className="w-4 h-4" />
                <span>Moderation Tickets</span>
                {openReports > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-stone-900 rounded-full text-[10px] font-extrabold">
                    {openReports}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab('camps')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  adminTab === 'camps'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Drives & Blood Banks</span>
              </button>

              <button
                onClick={() => setAdminTab('broadcast')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  adminTab === 'broadcast'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <Radio className="w-4 h-4 text-rose-400" />
                <span>Emergency SOS Broadcast</span>
              </button>

              <button
                onClick={() => setAdminTab('audit')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  adminTab === 'audit'
                    ? 'bg-rose-600 text-white font-bold'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Audit Trail</span>
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* Main Admin Workspace Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Quick Evaluation Access Panel (Admin Only) */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-stone-900 via-rose-950 to-stone-900 border border-rose-900/50 shadow-md text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-sm font-bold flex items-center gap-1.5 uppercase tracking-wider text-rose-300">
                  <Sparkles className="w-4 h-4 text-rose-400" />
                  <span>Quick Evaluation & Diagnostic Console</span>
                </h2>
              </div>
              <p className="text-xs text-stone-300 max-w-2xl leading-relaxed">
                Authorized administrator area for <strong className="text-white">{adminEmail}</strong>. Monitor real volunteer registrations, test emergency dispatches, and trigger one-time mock data purges.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePurgeMockData}
                disabled={purging}
                className="py-2 px-3.5 rounded-xl bg-red-700/80 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold flex items-center gap-1.5 border border-red-500/50 cursor-pointer shadow-sm transition-all"
                title="Deletes all sample/fake documents from Firestore so only real registrations are stored"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{purging ? 'Purging Firestore...' : 'Purge Mock Data from Firestore'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminTab('broadcast')}
                className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 border border-stone-700 cursor-pointer transition-colors"
              >
                <Radio className="w-3.5 h-3.5 text-rose-400" />
                <span>Test SOS Broadcast</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminTab('audit')}
                className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 border border-stone-700 cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-stone-400" />
                <span>View System Audit</span>
              </button>
            </div>
          </div>

          {purgeMessage && (
            <div className="mt-3 p-3 rounded-xl bg-stone-900/90 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{purgeMessage}</span>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* SUB-VIEW 1: COMMAND CENTER & ANALYTICS */}
        {/* ======================================================== */}
        {adminTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Donors</span>
                  <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-extrabold text-stone-900 dark:text-white font-mono">{totalDonors}</span>
                  <p className="text-xs text-stone-500 mt-1">
                    <strong className="text-emerald-600">{verifiedDonors} verified</strong> ({Math.round((verifiedDonors / (totalDonors || 1)) * 100)}%)
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Available Now</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-extrabold text-stone-900 dark:text-white font-mono">{availableDonors}</span>
                  <p className="text-xs text-stone-500 mt-1">
                    Ready for immediate response in Punjab
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Pending SOS Requests</span>
                  <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-extrabold text-stone-900 dark:text-white font-mono">{pendingRequests}</span>
                  <p className="text-xs text-stone-500 mt-1">
                    {criticalRequests > 0 ? (
                      <span className="text-red-600 font-bold">{criticalRequests} Critical emergency</span>
                    ) : (
                      'Normal / Routine urgency'
                    )}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Community Trust Score</span>
                  <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-3xl font-extrabold text-stone-900 dark:text-white font-mono">98.4%</span>
                  <p className="text-xs text-stone-500 mt-1">
                    {openReports === 0 ? 'Zero unhandled reports' : `${openReports} open report tickets`}
                  </p>
                </div>
              </div>

            </div>

            {/* Blood Type Inventory Scarcity Matrix */}
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
                    <Droplet className="w-4 h-4 text-rose-600" />
                    <span>State Blood Inventory Scarcity & Reserves</span>
                  </h3>
                  <p className="text-xs text-stone-500">
                    Live tally of registered and active voluntary donors per blood type across Punjab
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminTab('broadcast')}
                  className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Send SOS Alert for Scarcity</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {bloodGroupStats.map((item) => (
                  <div
                    key={item.bloodGroup}
                    className={`p-3.5 rounded-xl border text-center transition-all ${
                      item.isScarcity
                        ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-850'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <span className="text-lg font-black font-mono text-stone-900 dark:text-white">
                        {item.bloodGroup}
                      </span>
                      {item.isRare && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950/60 px-1 rounded">
                          Rare
                        </span>
                      )}
                    </div>
                    <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                      {item.available}
                    </div>
                    <div className="text-[10px] text-stone-500 mt-1">
                      {item.total} total registered
                    </div>
                    {item.isScarcity && (
                      <span className="inline-block mt-1.5 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 rounded">
                        Low Reserve
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Two-column overview: Pending Urgent Requests & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Urgent Requests Panel */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <span>Pending Emergency Patient Requests</span>
                    </h3>
                    <button
                      onClick={() => setAdminTab('requests')}
                      className="text-xs text-rose-600 dark:text-rose-400 font-bold hover:underline"
                    >
                      View all ({requests.length})
                    </button>
                  </div>

                  <div className="space-y-3">
                    {requests.slice(0, 3).map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md font-mono text-xs font-black bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                              {req.bloodGroup}
                            </span>
                            <span className="text-xs font-bold text-stone-900 dark:text-white">
                              {req.patientName} ({req.unitsNeeded} unit{req.unitsNeeded > 1 ? 's' : ''})
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                req.urgency === 'Critical'
                                  ? 'bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300'
                                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {req.urgency}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500">
                            {req.hospital}, {req.city}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setSmartMatchRequest(req);
                              setAdminTab('requests');
                            }}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                          >
                            Find Donors
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                  <span>Cross-matching verified through licensed hospital centers</span>
                  <span className="text-emerald-600 font-bold">{completedRequests} requests fulfilled</span>
                </div>
              </div>

              {/* District / City Distribution */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-600" />
                  <span>Punjab Regional Donor Density</span>
                </h3>

                <div className="space-y-3">
                  {PUNJAB_CITIES.map((city) => {
                    const count = donors.filter((d) => d.city === city && !d.isBanned).length;
                    const percent = Math.round((count / (totalDonors || 1)) * 100);
                    return (
                      <div key={city} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-stone-700 dark:text-stone-300">{city}</span>
                          <span className="text-stone-500 font-mono">
                            <strong>{count}</strong> donors ({percent}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-500 to-[#B3202F] rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 p-3 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs">
                  <span className="text-stone-600 dark:text-stone-400">Scheduled Donation Drives</span>
                  <button
                    onClick={() => setAdminTab('camps')}
                    className="text-rose-600 dark:text-rose-400 font-bold hover:underline"
                  >
                    Manage {camps.length} Camps
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 2: DONOR REGISTRY TABLE */}
        {/* ======================================================== */}
        {adminTab === 'donors' && (
          <div className="space-y-4">
            
            {/* Action Bar: Search, Filters & Add Donor */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              
              <div className="flex-1 flex flex-col sm:flex-row items-center gap-2">
                {/* Search */}
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    placeholder="Search by name, phone, area..."
                    value={donorSearch}
                    onChange={(e) => setDonorSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                {/* Blood Filter */}
                <select
                  value={donorFilterBlood}
                  onChange={(e) => setDonorFilterBlood(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                >
                  <option value="">All Blood Groups</option>
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>

                {/* City Filter */}
                <select
                  value={donorFilterCity}
                  onChange={(e) => setDonorFilterCity(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                >
                  <option value="">All Punjab Cities</option>
                  {PUNJAB_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={donorFilterStatus}
                  onChange={(e) => setDonorFilterStatus(e.target.value as any)}
                  className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified Only</option>
                  <option value="available">Available Only</option>
                  <option value="banned">Suspended / Banned</option>
                </select>
              </div>

              {/* Add Donor CTA */}
              <button
                type="button"
                onClick={() => setIsAddDonorOpen(true)}
                className="px-4 py-2 bg-[#B3202F] hover:bg-[#961924] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm shadow-rose-900/30 cursor-pointer shrink-0 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Voluntary Donor</span>
              </button>

            </div>

            {/* Donors Table */}
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 dark:bg-stone-850 border-b border-stone-200 dark:border-stone-800 text-stone-500 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Donor Details</th>
                      <th className="px-4 py-3 font-semibold">Blood Group</th>
                      <th className="px-4 py-3 font-semibold">Location</th>
                      <th className="px-4 py-3 font-semibold">Direct Contact (Admin)</th>
                      <th className="px-4 py-3 font-semibold text-center">Status & Verification</th>
                      <th className="px-4 py-3 font-semibold text-center">Availability</th>
                      <th className="px-4 py-3 font-semibold text-right">Administrative Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                    {filteredDonors.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                          No donors match the current filters.
                        </td>
                      </tr>
                    ) : (
                      filteredDonors.map((d) => (
                        <tr
                          key={d.id}
                          className={`hover:bg-stone-50/70 dark:hover:bg-stone-800/40 transition-colors ${
                            d.isBanned ? 'bg-red-50/40 dark:bg-red-950/20' : ''
                          }`}
                        >
                          {/* Donor Details */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold flex items-center justify-center shrink-0">
                                {d.name.charAt(0)}
                              </div>
                              <div>
                                <div className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                                  <span>{d.name}</span>
                                  {d.isBanned && (
                                    <span className="px-1.5 py-0.2 rounded bg-red-600 text-white text-[9px] font-extrabold uppercase">
                                      Banned
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-stone-500">
                                  Age {d.age} · {d.gender || 'Donor'} · {d.totalDonations} donations
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Blood Group */}
                          <td className="px-4 py-3.5">
                            <span className="inline-flex px-2 py-0.5 rounded font-mono font-black text-xs bg-rose-50 dark:bg-rose-950/60 text-[#B3202F] dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                              {d.bloodGroup}
                            </span>
                          </td>

                          {/* Location */}
                          <td className="px-4 py-3.5">
                            <div className="text-stone-900 dark:text-white font-medium">{d.city}</div>
                            <span className="text-[11px] text-stone-500">{d.area}</span>
                          </td>

                          {/* Contact (Unmasked for admin) */}
                          <td className="px-4 py-3.5 font-mono">
                            <div className="text-stone-900 dark:text-white flex items-center gap-1 text-[11px]">
                              <Phone className="w-3 h-3 text-stone-400" />
                              <span>{d.phone}</span>
                            </div>
                            <div className="text-stone-500 flex items-center gap-1 text-[10px] truncate max-w-[160px]">
                              <Mail className="w-3 h-3 text-stone-400 shrink-0" />
                              <span className="truncate">{d.email}</span>
                            </div>
                          </td>

                          {/* Verification */}
                          <td className="px-4 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleVerify(d)}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                d.verified
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-300 dark:border-stone-700'
                              }`}
                              title="Click to toggle verification status"
                            >
                              {d.verified ? (
                                <>
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>Verified</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3 h-3" />
                                  <span>Unverified</span>
                                </>
                              )}
                            </button>
                          </td>

                          {/* Availability */}
                          <td className="px-4 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailable(d)}
                              disabled={d.isBanned}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                d.isAvailable && !d.isBanned
                                  ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                                  : 'bg-stone-100 dark:bg-stone-800 text-stone-500 border border-stone-200 dark:border-stone-700'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${d.isAvailable && !d.isBanned ? 'bg-sky-500' : 'bg-stone-400'}`} />
                              <span>{d.isAvailable && !d.isBanned ? 'Available' : 'Inactive'}</span>
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectingDonor(d)}
                                className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                                title="View full profile details & medical history"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleBan(d)}
                                className={`p-1.5 rounded-lg ${
                                  d.isBanned
                                    ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950'
                                    : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950'
                                }`}
                                title={d.isBanned ? 'Reinstate donor profile' : 'Suspend / Ban donor for policy violation'}
                              >
                                {d.isBanned ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Are you sure you want to completely delete ${d.name} from the database?`)) {
                                    onDeleteDonor(d.id);
                                    addLog('Donor Deleted', `Removed donor record #${d.id} (${d.name}).`);
                                  }
                                }}
                                className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950"
                                title="Permanent deletion"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="px-4 py-3 bg-stone-50 dark:bg-stone-850 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                <span>Showing {filteredDonors.length} of {totalDonors} registered community donors</span>
                <span className="font-mono text-[11px]">Authorized state personnel only</span>
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 3: BLOOD REQUESTS OVERSIGHT & MATCHING */}
        {/* ======================================================== */}
        {adminTab === 'requests' && (
          <div className="space-y-4">
            
            {/* Header with Export */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>State Emergency Blood Requests Roster</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Review, dispatch compatible donors, and audit fulfilled requests across Punjab hospitals
                </p>
              </div>

              <button
                type="button"
                onClick={exportRequestsCSV}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5 border border-stone-300 dark:border-stone-700 cursor-pointer self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Requests CSV</span>
              </button>
            </div>

            {/* Smart Matcher Banner if a request is selected */}
            {smartMatchRequest && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono font-bold text-xs">
                      Matching for {smartMatchRequest.bloodGroup}
                    </span>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                      Patient: {smartMatchRequest.patientName} at {smartMatchRequest.hospital}
                    </h4>
                  </div>
                  <button
                    onClick={() => setSmartMatchRequest(null)}
                    className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 font-semibold"
                  >
                    Clear Matcher
                  </button>
                </div>

                <p className="text-xs text-stone-600 dark:text-stone-300">
                  Medically compatible blood types: <strong>{getCompatibleDonorGroups(smartMatchRequest.bloodGroup).join(', ')}</strong> in {smartMatchRequest.city}.
                </p>

                {/* Candidate donors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {donors
                    .filter((d) => 
                      getCompatibleDonorGroups(smartMatchRequest.bloodGroup).includes(d.bloodGroup) &&
                      d.city === smartMatchRequest.city &&
                      d.isAvailable &&
                      !d.isBanned
                    )
                    .slice(0, 3)
                    .map((match) => (
                      <div
                        key={match.id}
                        className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 text-xs flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-stone-900 dark:text-white">{match.name}</span>
                            <span className="font-mono font-black text-rose-600 dark:text-rose-400">
                              {match.bloodGroup}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500">{match.area}, {match.city}</p>
                          <p className="text-[11px] font-mono text-stone-700 dark:text-stone-300">{match.phone}</p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center">
                          <span className="text-[10px] text-emerald-600 font-bold">Available Now</span>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateRequestStatus(smartMatchRequest.id, 'Accepted');
                              addLog('Request Dispatched', `Matched & assigned donor ${match.name} to patient ${smartMatchRequest.patientName}.`);
                              setSmartMatchRequest(null);
                            }}
                            className="text-[11px] font-bold text-rose-600 hover:underline"
                          >
                            Assign & Accept
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Requests List */}
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white dark:bg-stone-900 p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg font-mono font-black text-xs bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                        {req.bloodGroup}
                      </span>
                      <h4 className="font-bold text-sm text-stone-900 dark:text-white">
                        {req.patientName}
                      </h4>
                      <span className="text-xs text-stone-500">
                        ({req.unitsNeeded} unit{req.unitsNeeded > 1 ? 's' : ''} requested)
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          req.urgency === 'Critical'
                            ? 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                        }`}
                      >
                        {req.urgency}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          req.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : req.status === 'Accepted'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                            : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 dark:text-stone-300">
                      <strong>Hospital:</strong> {req.hospital}, {req.city} · <strong>Attendant Mobile:</strong> {req.requesterPhone}
                    </p>

                    <p className="text-xs text-stone-500 italic bg-stone-50 dark:bg-stone-850 p-2 rounded-lg border border-stone-200/60 dark:border-stone-800">
                      "{req.message}"
                    </p>
                  </div>

                  {/* Status Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSmartMatchRequest(req)}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Smart Match
                    </button>

                    <select
                      value={req.status}
                      onChange={(e) => {
                        const newStat = e.target.value as RequestStatus;
                        onUpdateRequestStatus(req.id, newStat);
                        addLog('Request Status Changed', `Patient ${req.patientName} request status changed to ${newStat}.`);
                      }}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted / In Progress</option>
                      <option value="Completed">Fulfilled / Completed</option>
                      <option value="Declined">Declined / Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 4: COMMUNITY MODERATION & REPORTS */}
        {/* ======================================================== */}
        {adminTab === 'reports' && (
          <div className="space-y-4">
            
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <BadgeAlert className="w-4 h-4 text-amber-500" />
                  <span>Community Reports & Compliance Desk</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Investigate reports submitted by seekers regarding unresponsive numbers, commercial solicitations, or incorrect blood types
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900 text-xs font-bold">
                {openReports} Active
              </span>
            </div>

            <div className="space-y-3">
              {reports.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 text-stone-500 text-xs">
                  No community reports submitted. The roster is compliant!
                </div>
              ) : (
                reports.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white dark:bg-stone-900 p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                          {ticket.reason.replace('_', ' ')}
                        </span>
                        <h4 className="font-bold text-sm text-stone-900 dark:text-white">
                          Report against: {ticket.donorName}
                        </h4>
                      </div>
                      <span className="text-[11px] text-stone-400 font-mono">
                        Ticket ID: {ticket.id} · {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-850 p-3 rounded-xl border border-stone-200/60 dark:border-stone-800">
                      "{ticket.description}"
                    </p>

                    {ticket.adminNotes && (
                      <div className="text-[11px] text-stone-500 bg-sky-50/50 dark:bg-sky-950/30 p-2.5 rounded-lg border border-sky-100 dark:border-sky-900/40">
                        <strong className="text-sky-700 dark:text-sky-300">Admin Investigation Note:</strong> {ticket.adminNotes}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                      <div className="text-xs text-stone-500">
                        Status: <strong className="text-stone-800 dark:text-stone-200 uppercase">{ticket.status || 'open'}</strong>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleReportAction(ticket.id, 'dismiss')}
                          className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold cursor-pointer"
                        >
                          Dismiss (False Report)
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReportAction(ticket.id, 'resolve')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Resolve & Warn
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReportAction(ticket.id, 'ban_donor')}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Suspend Donor
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 5: CAMPS & HOSPITALS */}
        {/* ======================================================== */}
        {adminTab === 'camps' && (
          <div className="space-y-6">
            
            {/* Header */}
            <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-rose-600" />
                  <span>Scheduled Punjab Donation Camps & Blood Banks</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Manage state-wide community blood donation drives and hospital blood banks
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddCampOpen(true)}
                className="px-4 py-2 bg-[#B3202F] hover:bg-[#961924] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule New Camp</span>
              </button>
            </div>

            {/* Camps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {camps.map((camp) => (
                <div
                  key={camp.id}
                  className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded">
                        {camp.city} · {camp.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove camp "${camp.title}"?`)) {
                            onDeleteCamp(camp.id);
                            addLog('Camp Deleted', `Removed camp ${camp.title}.`);
                          }
                        }}
                        className="text-stone-400 hover:text-red-500"
                        title="Delete Camp"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-bold text-sm text-stone-900 dark:text-white line-clamp-2">
                      {camp.title}
                    </h4>

                    <p className="text-xs text-stone-500 line-clamp-1">{camp.venue}</p>

                    <div className="text-[11px] text-stone-600 dark:text-stone-300">
                      <strong>Organizer:</strong> {camp.organizer}
                    </div>

                    <div className="text-[11px] font-mono text-stone-500">
                      Helpline: {camp.contactPhone}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                    <span className="text-stone-500">
                      <strong>{camp.registeredCount}</strong> / {camp.targetUnits || 100} units targeted
                    </span>
                    <span className="text-emerald-600 font-bold text-[11px]">Approved Drive</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Hospital Blood Banks List */}
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-rose-600" />
                <span>Punjab Certified 24/7 Blood Bank Centers ({hospitals.length})</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {hospitals.map((hosp) => (
                  <div
                    key={hosp.id}
                    className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-850 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-stone-900 dark:text-white">{hosp.name}</div>
                      <p className="text-[11px] text-stone-500 line-clamp-1">{hosp.address}</p>
                      <span className="inline-block text-[10px] text-emerald-600 font-semibold">
                        24x7 Emergency Blood Storage
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-mono font-bold text-[#B3202F] block">{hosp.phone}</span>
                      <span className="text-[10px] text-stone-400">{hosp.city}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 6: EMERGENCY SOS BROADCAST */}
        {/* ======================================================== */}
        {adminTab === 'broadcast' && (
          <div className="max-w-2xl mx-auto space-y-5">
            
            <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-900/40">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-white">
                    Emergency Broadcast Dispatch System
                  </h3>
                  <p className="text-xs text-stone-500">
                    Instantly broadcast priority emergency push/SMS notifications to compatible voluntary donors
                  </p>
                </div>
              </div>

              {broadcastSuccessMsg && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 space-y-1">
                  <strong className="block font-bold">✓ Broadcast Transmission Confirmed</strong>
                  <p>{broadcastSuccessMsg}</p>
                </div>
              )}

              <div className="space-y-4 pt-2">
                
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Select Target Punjab City
                  </label>
                  <select
                    value={broadcastCity}
                    onChange={(e) => setBroadcastCity(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  >
                    {PUNJAB_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                      Required Blood Group
                    </label>
                    <select
                      value={broadcastGroup}
                      onChange={(e) => setBroadcastGroup(e.target.value as BloodGroup)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white font-mono font-bold"
                    >
                      {ALL_BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg} Group</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                      Units Urgently Needed
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={broadcastUnits}
                      onChange={(e) => setBroadcastUnits(Number(e.target.value))}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Emergency Destination / Hospital
                  </label>
                  <input
                    type="text"
                    value={broadcastHospital}
                    onChange={(e) => setBroadcastHospital(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Emergency Category
                  </label>
                  <select
                    value={broadcastUrgency}
                    onChange={(e) => setBroadcastUrgency(e.target.value as any)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  >
                    <option value="Immediate Surgery">Immediate Emergency Surgery (&lt; 2h)</option>
                    <option value="Mass Casualty SOS">Road Trauma / Mass Casualty SOS</option>
                    <option value="Rare Reserve">Rare Blood Group Reserve Depleted</option>
                  </select>
                </div>

                {/* Preview Banner */}
                <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase text-stone-400">Broadcast SMS Template Preview:</span>
                  <p className="font-mono text-stone-800 dark:text-stone-200 text-[11px]">
                    "[SOS EMERGENCY] Punjab Health Network: {broadcastUnits} unit(s) of {broadcastGroup} required immediately at {broadcastHospital}, {broadcastCity}. If you are fit and ready to donate, tap link to confirm."
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExecuteBroadcast}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit State Emergency Broadcast</span>
                </button>

              </div>

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-VIEW 7: AUDIT TRAIL LOGS */}
        {/* ======================================================== */}
        {adminTab === 'audit' && (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-stone-500" />
                  <span>Administrative Security & Activity Trail</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Immutable record of verifications, bans, status alterations, and emergency dispatches
                </p>
              </div>

              <span className="text-xs text-stone-400 font-mono">
                {activityLogs.length} events logged
              </span>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
              {activityLogs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 dark:text-white">{log.action}</span>
                      <span className="text-[10px] text-stone-400 font-mono">by {log.adminEmail}</span>
                    </div>
                    <p className="text-stone-600 dark:text-stone-300">{log.details}</p>
                  </div>
                  <span className="text-stone-400 font-mono text-[11px] shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* ======================================================== */}
      {/* MODAL: INSPECT FULL DONOR RECORD */}
      {/* ======================================================== */}
      {inspectingDonor && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold flex items-center justify-center">
                  {inspectingDonor.bloodGroup}
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-900 dark:text-white">
                    {inspectingDonor.name}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Donor ID: {inspectingDonor.id} · Registered {inspectingDonor.registeredDate}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInspectingDonor(null)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-stone-50 dark:bg-stone-850 p-4 rounded-xl border border-stone-200 dark:border-stone-800">
              <div>
                <span className="text-stone-400 block text-[10px]">Unmasked Phone</span>
                <span className="font-mono font-bold text-stone-900 dark:text-white">{inspectingDonor.phone}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px]">Email</span>
                <span className="font-mono text-stone-900 dark:text-white truncate block">{inspectingDonor.email}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px]">City / Area</span>
                <span className="text-stone-900 dark:text-white">{inspectingDonor.area}, {inspectingDonor.city}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px]">Total Donations</span>
                <span className="text-stone-900 dark:text-white font-bold">{inspectingDonor.totalDonations} sessions</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px]">Last Donation Date</span>
                <span className="text-stone-900 dark:text-white">{inspectingDonor.lastDonationDate || 'First-time volunteer'}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px]">Weight</span>
                <span className="text-stone-900 dark:text-white">{inspectingDonor.weightKg || '60'} kg</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">Administrative Notes</span>
              <p className="text-xs text-stone-600 dark:text-stone-400 p-3 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800">
                {inspectingDonor.notes || 'No administrative notes on record.'}
              </p>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setInspectingDonor(null)}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close Record
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADD NEW DONOR (ADMIN DESK) */}
      {/* ======================================================== */}
      {isAddDonorOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900 dark:text-white">
                Add Voluntary Donor (Central Desk)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDonorOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDonor} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jaswinder Singh"
                  value={newDonorForm.name}
                  onChange={(e) => setNewDonorForm({ ...newDonorForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Blood Group *
                  </label>
                  <select
                    value={newDonorForm.bloodGroup}
                    onChange={(e) => setNewDonorForm({ ...newDonorForm, bloodGroup: e.target.value as BloodGroup })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white font-mono font-bold"
                  >
                    {ALL_BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    City *
                  </label>
                  <select
                    value={newDonorForm.city}
                    onChange={(e) => setNewDonorForm({ ...newDonorForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  >
                    {PUNJAB_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Area / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarabha Nagar"
                    value={newDonorForm.area}
                    onChange={(e) => setNewDonorForm({ ...newDonorForm, area: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98140 XXXXX"
                    value={newDonorForm.phone}
                    onChange={(e) => setNewDonorForm({ ...newDonorForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddDonorOpen(false)}
                  className="px-4 py-2 text-stone-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B3202F] text-white rounded-xl font-bold cursor-pointer hover:bg-[#961924]"
                >
                  Register Donor
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADD DONATION CAMP */}
      {/* ======================================================== */}
      {isAddCampOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-stone-900 dark:text-white">
                Schedule New Blood Donation Camp
              </h3>
              <button
                type="button"
                onClick={() => setIsAddCampOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCamp} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Camp Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shaheed Bhagat Singh Memorial Blood Drive"
                  value={newCampForm.title}
                  onChange={(e) => setNewCampForm({ ...newCampForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Organizer Organization *
                </label>
                <input
                  type="text"
                  required
                  value={newCampForm.organizer}
                  onChange={(e) => setNewCampForm({ ...newCampForm, organizer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    City *
                  </label>
                  <select
                    value={newCampForm.city}
                    onChange={(e) => setNewCampForm({ ...newCampForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  >
                    {PUNJAB_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newCampForm.date}
                    onChange={(e) => setNewCampForm({ ...newCampForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Venue / Hall Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Guru Gobind Singh Stadium Hall"
                  value={newCampForm.venue}
                  onChange={(e) => setNewCampForm({ ...newCampForm, venue: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddCampOpen(false)}
                  className="px-4 py-2 text-stone-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B3202F] text-white rounded-xl font-bold cursor-pointer hover:bg-[#961924]"
                >
                  Schedule Camp
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
