import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPATIBLE_DONORS_FOR_RECIPIENT,
  COMPATIBLE_RECIPIENTS_FOR_DONOR,
  isEligibleByDate,
  daysUntilEligible,
  filterAndSortDonors,
  maskPhoneNumber,
  calculateAgeFromDob,
  evaluateHealthEligibility
} from './bloodLogic';
import { Donor, SearchFilters } from '../types';

test('compatibility matrix verifies recipient A+ can receive from A+, A-, O+, O-', () => {
  const allowed = COMPATIBLE_DONORS_FOR_RECIPIENT['A+'];
  assert.deepEqual(allowed.sort(), ['A+', 'A-', 'O+', 'O-'].sort());
});

test('compatibility matrix verifies recipient O- can only receive from O-', () => {
  const allowed = COMPATIBLE_DONORS_FOR_RECIPIENT['O-'];
  assert.deepEqual(allowed, ['O-']);
});

test('compatibility matrix verifies universal donor O- can donate to all groups', () => {
  const recipients = COMPATIBLE_RECIPIENTS_FOR_DONOR['O-'];
  assert.equal(recipients.length, 8);
  assert.ok(recipients.includes('AB+'));
  assert.ok(recipients.includes('A-'));
  assert.ok(recipients.includes('O+'));
});

test('eligibility detects donors who donated < 90 days ago', () => {
  const refDate = new Date('2026-11-04');
  // Donated 20 days ago (2026-10-15) -> ineligible
  assert.equal(isEligibleByDate('2026-10-15', refDate), false);
  assert.equal(daysUntilEligible('2026-10-15', refDate), 70);

  // Donated 120 days ago (2026-07-07) -> eligible
  assert.equal(isEligibleByDate('2026-07-07', refDate), true);
  assert.equal(daysUntilEligible('2026-07-07', refDate), 0);

  // Never donated -> eligible
  assert.equal(isEligibleByDate(null, refDate), true);
  assert.equal(daysUntilEligible(null, refDate), 0);
});

test('maskPhoneNumber conceals last 5 digits for privacy protection', () => {
  const masked = maskPhoneNumber('+91 98141 23456');
  assert.equal(masked, '+91 98141 •••••');
  assert.ok(!masked.includes('23456'));
});

test('filterAndSortDonors places exact matches first and flags compatible matches', () => {
  const refDate = new Date('2026-11-04');
  const mockDonors: Donor[] = [
    {
      id: 'd1',
      name: 'Simran Singh',
      age: 28,
      bloodGroup: 'O-', // Compatible for A+
      city: 'Ludhiana',
      area: 'Model Town',
      latitude: 30.892,
      longitude: 75.834,
      phone: '+91 98141 11111',
      email: 'simran@example.com',
      lastDonationDate: '2026-05-01',
      isAvailable: true,
      totalDonations: 4,
      verified: true,
      registeredDate: '2025-01-01'
    },
    {
      id: 'd2',
      name: 'Harpreet Kaur',
      age: 32,
      bloodGroup: 'A+', // Exact match for A+
      city: 'Ludhiana',
      area: 'Sarabha Nagar',
      latitude: 30.901,
      longitude: 75.857,
      phone: '+91 98141 22222',
      email: 'harpreet@example.com',
      lastDonationDate: '2026-06-01',
      isAvailable: true,
      totalDonations: 6,
      verified: true,
      registeredDate: '2024-03-15'
    },
    {
      id: 'd3',
      name: 'Ineligible Donor',
      age: 24,
      bloodGroup: 'A+',
      city: 'Ludhiana',
      area: 'BRS Nagar',
      latitude: 30.912,
      longitude: 75.861,
      phone: '+91 98141 33333',
      email: 'ineligible@example.com',
      lastDonationDate: '2026-10-25', // Donated 10 days ago
      isAvailable: true,
      totalDonations: 1,
      verified: true,
      registeredDate: '2026-01-01'
    }
  ];

  const filters: SearchFilters = {
    bloodGroup: 'A+',
    city: 'Ludhiana',
    availabilityOnly: true,
    hideIneligible: true
  };

  const results = filterAndSortDonors(mockDonors, filters, null, refDate);
  // Ineligible should be excluded
  assert.equal(results.length, 2);
  // Harpreet (A+) should be first because exact match
  assert.equal(results[0].donor.name, 'Harpreet Kaur');
  assert.equal(results[0].matchType, 'exact');
  // Simran (O-) should be second with compatible match
  assert.equal(results[1].donor.name, 'Simran Singh');
  assert.equal(results[1].matchType, 'compatible');
});

test('calculateAgeFromDob calculates correct integer age', () => {
  const refDate = new Date('2026-11-04');
  assert.equal(calculateAgeFromDob('2000-05-15', refDate), 26);
  assert.equal(calculateAgeFromDob('2010-01-01', refDate), 16);
  assert.equal(calculateAgeFromDob('1955-08-10', refDate), 71);
});

test('evaluateHealthEligibility checks weight >= 50kg, age 18-65, and health checks', () => {
  const refDate = new Date('2026-11-04');
  
  // Underweight (< 50kg)
  const underweight = evaluateHealthEligibility({
    age: 25,
    weightKg: 46,
    gender: 'Female',
    lastDonationDate: null,
    healthChecks: {
      recentFeverOrInfection: false,
      onAntibioticsOrMedication: false,
      chronicIllness: false,
      surgeryOrTattooLast6Months: false,
      pregnantOrBreastfeeding: false,
    },
    referenceDate: refDate,
  });
  assert.equal(underweight.status, 'Not eligible');
  assert.ok(underweight.reason.includes('50 kg'));

  // Recent tattoo in last 6 months -> Temporarily not eligible
  const tattoo = evaluateHealthEligibility({
    age: 24,
    weightKg: 65,
    gender: 'Male',
    lastDonationDate: null,
    healthChecks: {
      recentFeverOrInfection: false,
      onAntibioticsOrMedication: false,
      chronicIllness: false,
      surgeryOrTattooLast6Months: true,
      pregnantOrBreastfeeding: false,
    },
    referenceDate: refDate,
  });
  assert.equal(tattoo.status, 'Temporarily not eligible');
  assert.ok(tattoo.reason.includes('6-month deferral'));

  // Fully healthy eligible donor
  const healthy = evaluateHealthEligibility({
    age: 28,
    weightKg: 68,
    gender: 'Male',
    lastDonationDate: '2026-06-01', // > 90 days ago
    healthChecks: {
      recentFeverOrInfection: false,
      onAntibioticsOrMedication: false,
      chronicIllness: false,
      surgeryOrTattooLast6Months: false,
      pregnantOrBreastfeeding: false,
    },
    referenceDate: refDate,
  });
  assert.equal(healthy.status, 'Eligible');
});

