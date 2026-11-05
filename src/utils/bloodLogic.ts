import { 
  BloodGroup, 
  Donor, 
  SearchFilters, 
  EligibilityResultType, 
  DonorHealthChecks,
  UserLocation 
} from '../types';
import { calculateDistanceKm } from './geoUtils';

export const ALL_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const PUNJAB_CITIES = [
  'Ludhiana',
  'Chandigarh',
  'Amritsar',
  'Jalandhar',
  'Patiala',
  'Bathinda',
  'Mohali',
  'Hoshiarpur'
] as const;

/**
 * Which donor blood types can a patient (recipient) of type X receive from?
 */
export const COMPATIBLE_DONORS_FOR_RECIPIENT: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'], // Universal Recipient
};

export function getCompatibleDonorGroups(recipientGroup: BloodGroup): BloodGroup[] {
  return COMPATIBLE_DONORS_FOR_RECIPIENT[recipientGroup] || [recipientGroup];
}

/**
 * Which recipient blood types can a donor of type X give blood to?
 */
export const COMPATIBLE_RECIPIENTS_FOR_DONOR: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal Donor
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

export const MIN_DONATION_INTERVAL_DAYS = 90;

/**
 * Calculate age in years from date of birth string (YYYY-MM-DD)
 */
export function calculateAgeFromDob(dob: string, referenceDate = new Date()): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return 0;

  let age = referenceDate.getFullYear() - birth.getFullYear();
  const m = referenceDate.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && referenceDate.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/**
 * Comprehensive health & biological eligibility assessment (Step 2)
 */
export function evaluateHealthEligibility(params: {
  age: number;
  weightKg: number;
  gender: string;
  lastDonationDate: string | null;
  healthChecks: DonorHealthChecks;
  referenceDate?: Date;
}): {
  status: EligibilityResultType;
  reason: string;
  nextEligibleDate?: string | null;
} {
  const refDate = params.referenceDate || new Date();
  const { age, weightKg, gender, lastDonationDate, healthChecks } = params;

  // 1. Hard Age Restrictions
  if (age < 18) {
    return {
      status: 'Not eligible',
      reason: 'Under legal donor age. Blood donors in India must be at least 18 years old.'
    };
  }
  if (age > 65) {
    return {
      status: 'Not eligible',
      reason: 'Upper age limit exceeded. First-time/routine voluntary donors must be under 65 years old.'
    };
  }

  // 2. Minimum Weight (50 kg required under National Blood Transfusion Council guidelines)
  if (weightKg < 50) {
    return {
      status: 'Not eligible',
      reason: 'Weight is under 50 kg. Whole blood donation requires a minimum body weight of 50 kg.'
    };
  }

  // 3. Chronic illness
  if (healthChecks.chronicIllness) {
    return {
      status: 'Not eligible',
      reason: 'Chronic medical conditions (e.g. insulin-dependent diabetes, cardiovascular disease, blood-borne pathogens) disqualify voluntary whole blood donation for donor and patient safety.'
    };
  }

  // 4. Temporary: Recent surgery, tattoo, or piercing in last 6 months
  if (healthChecks.surgeryOrTattooLast6Months) {
    const returnDate = new Date(refDate);
    returnDate.setMonth(returnDate.getMonth() + 6);
    return {
      status: 'Temporarily not eligible',
      reason: 'Tattoos, piercings, or surgery require a 6-month deferral window to prevent transfusion-transmitted viral window infections.',
      nextEligibleDate: returnDate.toISOString().split('T')[0]
    };
  }

  // 5. Temporary: Pregnancy or breastfeeding
  if (gender.toLowerCase().includes('female') && healthChecks.pregnantOrBreastfeeding) {
    return {
      status: 'Temporarily not eligible',
      reason: 'Pregnancy and lactation require iron reserve conservation. You can donate 6 months post-delivery/lactation.'
    };
  }

  // 6. Temporary: Antibiotics / active medication
  if (healthChecks.onAntibioticsOrMedication) {
    const returnDate = new Date(refDate);
    returnDate.setDate(returnDate.getDate() + 7);
    return {
      status: 'Temporarily not eligible',
      reason: 'Currently on antibiotics or acute therapeutic medication. Please wait 7 days after finishing your medication course.',
      nextEligibleDate: returnDate.toISOString().split('T')[0]
    };
  }

  // 7. Temporary: Recent fever or infection
  if (healthChecks.recentFeverOrInfection) {
    const returnDate = new Date(refDate);
    returnDate.setDate(returnDate.getDate() + 14);
    return {
      status: 'Temporarily not eligible',
      reason: 'Recent fever or acute infection. Please allow 14 symptom-free days to ensure complete immune recovery.',
      nextEligibleDate: returnDate.toISOString().split('T')[0]
    };
  }

  // 8. 90-day cooldown between whole blood donations
  if (lastDonationDate && !isEligibleByDate(lastDonationDate, refDate)) {
    const daysLeft = daysUntilEligible(lastDonationDate, refDate);
    const nextDate = getNextEligibleDate(lastDonationDate);
    return {
      status: 'Temporarily not eligible',
      reason: `Biological cooldown active. You donated blood recently; ${daysLeft} days remaining for full red cell replenishment.`,
      nextEligibleDate: nextDate
    };
  }

  // All clear!
  return {
    status: 'Eligible',
    reason: 'Congratulations! You meet all preliminary clinical donor eligibility guidelines.'
  };
}

/**
 * Check if a donor is currently eligible based on last donation date (>= 90 days interval)
 */
export function isEligibleByDate(lastDonationDate: string | null, referenceDate = new Date()): boolean {
  if (!lastDonationDate) return true;
  const lastDate = new Date(lastDonationDate);
  if (isNaN(lastDate.getTime())) return true;
  
  const diffTime = referenceDate.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= MIN_DONATION_INTERVAL_DAYS;
}

/**
 * Calculate remaining days until eligible to donate again
 */
export function daysUntilEligible(lastDonationDate: string | null, referenceDate = new Date()): number {
  if (!lastDonationDate) return 0;
  const lastDate = new Date(lastDonationDate);
  if (isNaN(lastDate.getTime())) return 0;

  const diffTime = referenceDate.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const remaining = MIN_DONATION_INTERVAL_DAYS - diffDays;
  return remaining > 0 ? remaining : 0;
}

/**
 * Get date string when donor becomes eligible again
 */
export function getNextEligibleDate(lastDonationDate: string | null): string | null {
  if (!lastDonationDate) return null;
  const lastDate = new Date(lastDonationDate);
  if (isNaN(lastDate.getTime())) return null;

  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + MIN_DONATION_INTERVAL_DAYS);
  return nextDate.toISOString().split('T')[0];
}

export interface DonorSearchResult {
  donor: Donor;
  matchType: 'exact' | 'compatible';
  isEligible: boolean;
  daysRemaining: number;
  distanceKm?: number;
}

/**
 * Filter and sort donors based on search criteria:
 * - Exact matches appear first
 * - Compatible matches appear next with 'compatible' badge
 * - Donors who donated within last 90 days are filtered out if hideIneligible is true
 * - If userLocation is provided, distance in km is calculated and used in ranking
 */
export function filterAndSortDonors(
  donors: Donor[],
  filters: SearchFilters,
  userLocation?: UserLocation | null,
  referenceDate = new Date()
): DonorSearchResult[] {
  const { bloodGroup, city, availabilityOnly, hideIneligible, maxDistanceKm } = filters;
  const normalizedCity = city.trim().toLowerCase();

  const results: DonorSearchResult[] = [];

  for (const donor of donors) {
    const isEligible = isEligibleByDate(donor.lastDonationDate, referenceDate);
    const daysRemaining = daysUntilEligible(donor.lastDonationDate, referenceDate);

    // Hide ineligible if filter active
    if (hideIneligible && !isEligible) {
      continue;
    }

    // Availability filter
    if (availabilityOnly && !donor.isAvailable) {
      continue;
    }

    // Distance calculation if userLocation is present
    let distanceKm: number | undefined = undefined;
    if (userLocation && donor.latitude && donor.longitude) {
      distanceKm = calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        donor.latitude,
        donor.longitude
      );

      // Max distance filter if set
      if (maxDistanceKm && distanceKm > maxDistanceKm) {
        continue;
      }
    }

    // City filter (fallback or manual filter)
    if (normalizedCity) {
      const matchCity = donor.city.toLowerCase().includes(normalizedCity);
      const matchArea = donor.area.toLowerCase().includes(normalizedCity);
      if (!matchCity && !matchArea) {
        continue;
      }
    }

    // Blood compatibility filter
    let matchType: 'exact' | 'compatible' | null = null;
    if (!bloodGroup) {
      matchType = 'exact';
    } else if (donor.bloodGroup === bloodGroup) {
      matchType = 'exact';
    } else {
      const allowedGroups = COMPATIBLE_DONORS_FOR_RECIPIENT[bloodGroup] || [];
      if (allowedGroups.includes(donor.bloodGroup)) {
        matchType = 'compatible';
      }
    }

    if (matchType !== null) {
      results.push({
        donor: { ...donor, distanceKm },
        matchType,
        isEligible,
        daysRemaining,
        distanceKm
      });
    }
  }

  // Sort: Exact matches first, compatible next.
  // Within matchType: If distanceKm exists, sort by distance asc! Otherwise available first.
  return results.sort((a, b) => {
    if (a.matchType === 'exact' && b.matchType === 'compatible') return -1;
    if (a.matchType === 'compatible' && b.matchType === 'exact') return 1;

    // If both have distance, closer donor comes first
    if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
      if (Math.abs(a.distanceKm - b.distanceKm) > 0.1) {
        return a.distanceKm - b.distanceKm;
      }
    }

    // Available first
    if (a.donor.isAvailable !== b.donor.isAvailable) {
      return a.donor.isAvailable ? -1 : 1;
    }
    
    // Eligible first
    if (a.isEligible !== b.isEligible) {
      return a.isEligible ? -1 : 1;
    }

    return a.donor.name.localeCompare(b.donor.name);
  });
}

/**
 * Mask phone number for privacy before donor accepts a request
 * E.g., "+91 98141 23456" -> "+91 98141 •••••"
 */
export function maskPhoneNumber(phone: string): string {
  const cleaned = phone.trim();
  if (cleaned.length <= 5) return '••••••••••';
  const visiblePart = cleaned.slice(0, cleaned.length - 5);
  return `${visiblePart}•••••`;
}
