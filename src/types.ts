export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UrgencyLevel = 'Normal' | 'Urgent' | 'Critical';

export type RequestStatus = 'Pending' | 'Accepted' | 'Declined' | 'Completed';

export type EligibilityResultType = 'Eligible' | 'Temporarily not eligible' | 'Not eligible';

export interface UserAuth {
  id: string;
  email: string;
  name: string;
  provider: 'email' | 'google';
  onboardingStep: 1 | 2 | 3 | 'completed';
  createdAt: string;
  isAdmin?: boolean;
  role?: 'donor' | 'admin' | 'super_admin';
}

export interface DonorHealthChecks {
  recentFeverOrInfection: boolean;
  onAntibioticsOrMedication: boolean;
  chronicIllness: boolean;
  surgeryOrTattooLast6Months: boolean;
  pregnantOrBreastfeeding: boolean;
}

export interface DonorDetails {
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup: BloodGroup;
  phone: string;
  email: string;
  weightKg: number;
  lastDonationDate: string | null;
  healthChecks: DonorHealthChecks;
  isAvailable: boolean;
  preferredContact: 'Call' | 'WhatsApp' | 'Email';
  consentShareDetails: boolean;
  acceptPrivacyPolicy: boolean;
  eligibilityStatus: EligibilityResultType;
  eligibilityReason?: string;
  nextEligibleDate?: string | null;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  state: string;
  city: string;
  area: string;
  pincode?: string;
  travelRadiusKm: number; // 2 to 50 km
  isApproximate: boolean;
}

export interface Donor {
  id: string;
  name: string;
  age: number;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup: BloodGroup;
  city: string;
  area: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  lastDonationDate: string | null; // ISO YYYY-MM-DD
  isAvailable: boolean;
  totalDonations: number;
  verified: boolean;
  registeredDate: string;
  preferredContact?: 'Call' | 'WhatsApp' | 'Email';
  weightKg?: number;
  eligibilityStatus?: EligibilityResultType;
  eligibilityReason?: string;
  notes?: string;
  distanceKm?: number;
  isBanned?: boolean;
}

export interface BloodRequest {
  id: string;
  requesterId?: string;
  donorId: string;
  donorName: string;
  donorPhone?: string;
  patientName: string;
  hospital: string;
  city: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  urgency: UrgencyLevel;
  requesterPhone: string;
  requesterEmail?: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
  resolvedAt?: string;
}

export interface ReportTicket {
  id: string;
  donorId: string;
  donorName: string;
  reason: 'wrong_number' | 'unresponsive' | 'commercial_solicitation' | 'ineligible' | 'other';
  description: string;
  createdAt: string;
  status?: 'open' | 'investigating' | 'resolved' | 'dismissed';
  adminNotes?: string;
}

export interface AdminActivityLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  adminEmail: string;
}

export interface SearchFilters {
  bloodGroup: BloodGroup | '';
  city: string;
  availabilityOnly: boolean;
  hideIneligible: boolean;
  maxDistanceKm?: number;
}

export interface HospitalBloodBank {
  id: string;
  name: string;
  type: 'Hospital' | 'Government Blood Bank' | 'Red Cross Blood Bank';
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  phone: string;
  isOpen24x7: boolean;
  availableBloodGroups?: BloodGroup[];
  distanceKm?: number;
}

export interface DonationCamp {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  latitude: number;
  longitude: number;
  contactPhone: string;
  targetUnits?: number;
  registeredCount: number;
  distanceKm?: number;
  isUserRegistered?: boolean;
}
