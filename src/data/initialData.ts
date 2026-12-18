import { DeploymentZone, DetectionRecord, PolicyTierKey, PolicyTierNumber, VehiclePreset } from '../types/fas';

export const VEHICLE_PRESETS: VehiclePreset[] = [
  {
    plate: 'UP 32 AB 1234',
    vehicleClass: 'Private Sedan',
    contact: '+91 ••••• 4821',
    fullContact: '+91 98390 14821',
  },
  {
    plate: 'MH 01 DE 8842',
    vehicleClass: 'Compact SUV',
    contact: '+91 ••••• 7309',
    fullContact: '+91 98204 57309',
  },
  {
    plate: 'DL 04 CA 5910',
    vehicleClass: 'Hatchback',
    contact: '+91 ••••• 2194',
    fullContact: '+91 98112 32194',
  },
  {
    plate: 'KA 05 MN 3021',
    vehicleClass: 'Two-Wheeler',
    contact: '+91 ••••• 6512',
    fullContact: '+91 99001 86512',
  },
];

export const DEPLOYMENT_ZONES: DeploymentZone[] = [
  {
    name: 'Urban Arterial Road',
    limit: 60,
    baseFine: 2000,
    cameraId: 'ANPR-CAM-04',
    itmsNode: 'ITMS-UP-LKO-04',
    corridor: 'Gomti Nagar Corridor, Lucknow',
  },
  {
    name: 'School & Hospital Zone',
    limit: 30,
    baseFine: 2000,
    cameraId: 'ANPR-CAM-11',
    itmsNode: 'ITMS-MH-MUM-11',
    corridor: 'Dadar Civic Hospital Precinct, Mumbai',
  },
  {
    name: 'City Entry/Exit Point',
    limit: 50,
    baseFine: 1500,
    cameraId: 'ANPR-CAM-07',
    itmsNode: 'ITMS-DL-NCR-07',
    corridor: 'DND Flyway Approach, New Delhi',
  },
  {
    name: 'Accident-Prone Stretch',
    limit: 40,
    baseFine: 2000,
    cameraId: 'ANPR-CAM-19',
    itmsNode: 'ITMS-KA-BLR-19',
    corridor: 'Outer Ring Junction, Bengaluru',
  },
];

export const INITIAL_DETECTIONS: DetectionRecord[] = [
  {
    id: 'det-1',
    recordCode: 'FAS-2026-094218',
    timestamp: '2026-12-17 09:42:18',
    dateStr: '2026-12-17',
    timeStr: '09:42:18',
    plate: 'UP 32 AB 1234',
    vehicleClass: 'LMV · Private Sedan',
    zone: 'Urban Arterial Road',
    zoneLimit: 60,
    detectedSpeed: 74,
    cameraId: 'ANPR-CAM-04',
    itmsNode: 'ITMS-UP-LKO-04',
    corridor: 'Gomti Nagar Corridor, Lucknow',
    contact: '+91 ••••• 4821',
    fullContact: '+91 98390 14821',
    consentToken: 'VHN-OPT-88412',
    tier: 1,
    tierKey: '1st Alert: Non-Penal',
    status: 'Delivered',
    timeline: [
      { id: 't1', label: '1. Speed Camera Captured (ANPR-CAM-04)', time: '09:42:18.104' },
      { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: '09:42:18.412' },
      { id: 't3', label: '3. Opt-In Family Consent Verified (VHN-OPT-88412)', time: '09:42:18.690' },
      { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: '09:42:19.018' },
    ],
  },
  {
    id: 'det-2',
    recordCode: 'FAS-2026-091804',
    timestamp: '2026-12-17 09:18:04',
    dateStr: '2026-12-17',
    timeStr: '09:18:04',
    plate: 'MH 01 DE 8842',
    vehicleClass: 'LMV · Compact SUV',
    zone: 'School & Hospital Zone',
    zoneLimit: 30,
    detectedSpeed: 44,
    cameraId: 'ANPR-CAM-11',
    itmsNode: 'ITMS-MH-MUM-11',
    corridor: 'Dadar Civic Hospital Precinct, Mumbai',
    contact: '+91 ••••• 7309',
    fullContact: '+91 98204 57309',
    consentToken: 'VHN-OPT-54109',
    tier: 2,
    tierKey: '2nd Alert: 50% Concession',
    status: 'Acknowledged',
    timeline: [
      { id: 't1', label: '1. Speed Camera Captured (ANPR-CAM-11)', time: '09:18:04.112' },
      { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: '09:18:04.398' },
      { id: 't3', label: '3. Opt-In Family Consent Verified (VHN-OPT-54109)', time: '09:18:04.671' },
      { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: '09:18:04.940' },
    ],
  },
  {
    id: 'det-3',
    recordCode: 'FAS-2026-085149',
    timestamp: '2026-12-17 08:51:49',
    dateStr: '2026-12-17',
    timeStr: '08:51:49',
    plate: 'DL 04 CA 5910',
    vehicleClass: 'LMV · Hatchback',
    zone: 'City Entry/Exit Point',
    zoneLimit: 50,
    detectedSpeed: 64,
    cameraId: 'ANPR-CAM-07',
    itmsNode: 'ITMS-DL-NCR-07',
    corridor: 'DND Flyway Approach, New Delhi',
    contact: '+91 ••••• 2194',
    fullContact: '+91 98112 32194',
    consentToken: 'VHN-OPT-39201',
    tier: 1,
    tierKey: '1st Alert: Non-Penal',
    status: 'Acknowledged',
    timeline: [
      { id: 't1', label: '1. Speed Camera Captured (ANPR-CAM-07)', time: '08:51:49.088' },
      { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: '08:51:49.360' },
      { id: 't3', label: '3. Opt-In Family Consent Verified (VHN-OPT-39201)', time: '08:51:49.644' },
      { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: '08:51:49.912' },
    ],
  },
  {
    id: 'det-4',
    recordCode: 'FAS-2026-082711',
    timestamp: '2026-12-17 08:27:11',
    dateStr: '2026-12-17',
    timeStr: '08:27:11',
    plate: 'KA 05 MN 3021',
    vehicleClass: '2WN · Two-Wheeler',
    zone: 'Accident-Prone Stretch',
    zoneLimit: 40,
    detectedSpeed: 56,
    cameraId: 'ANPR-CAM-19',
    itmsNode: 'ITMS-KA-BLR-19',
    corridor: 'Outer Ring Junction, Bengaluru',
    contact: '+91 ••••• 6512',
    fullContact: '+91 99001 86512',
    consentToken: 'VHN-OPT-77318',
    tier: 2,
    tierKey: '2nd Alert: 50% Concession',
    status: 'Delivered',
    timeline: [
      { id: 't1', label: '1. Speed Camera Captured (ANPR-CAM-19)', time: '08:27:11.140' },
      { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: '08:27:11.425' },
      { id: 't3', label: '3. Opt-In Family Consent Verified (VHN-OPT-77318)', time: '08:27:11.710' },
      { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: '08:27:12.004' },
    ],
  },
  {
    id: 'det-5',
    recordCode: 'FAS-2026-075436',
    timestamp: '2026-12-17 07:54:36',
    dateStr: '2026-12-17',
    timeStr: '07:54:36',
    plate: 'TN 09 BQ 4418',
    vehicleClass: 'LMV · Utility Van',
    zone: 'Urban Arterial Road',
    zoneLimit: 60,
    detectedSpeed: 82,
    cameraId: 'ANPR-CAM-04',
    itmsNode: 'ITMS-TN-CHN-04',
    corridor: 'Anna Salai Arterial, Chennai',
    contact: '+91 ••••• 9043',
    fullContact: '+91 98401 79043',
    consentToken: 'VHN-OPT-61920',
    tier: 3,
    tierKey: '3rd+ Violation: Standard Enforcement',
    status: 'Acknowledged',
    timeline: [
      { id: 't1', label: '1. Speed Camera Captured (ANPR-CAM-04)', time: '07:54:36.095' },
      { id: 't2', label: '2. Vehicle Database (VAHAN) Lookup Completed', time: '07:54:36.382' },
      { id: 't3', label: '3. Opt-In Family Consent Verified (VHN-OPT-61920)', time: '07:54:36.665' },
      { id: 't4', label: '4. Gentle SMS Dispatched to Trusted Contact', time: '07:54:36.988' },
    ],
  },
];

export function getTierFromViolationCount(existingCount: number): {
  tier: PolicyTierNumber;
  tierKey: PolicyTierKey;
} {
  if (existingCount === 0) {
    return { tier: 1, tierKey: '1st Alert: Non-Penal' };
  }
  if (existingCount === 1) {
    return { tier: 2, tierKey: '2nd Alert: 50% Concession' };
  }
  return { tier: 3, tierKey: '3rd+ Violation: Standard Enforcement' };
}

export function buildSmsParts(hhmm: string, zone: string): {
  prefix: string;
  highlight: string;
  suffix: string;
} {
  return {
    prefix: 'This is a road safety alert. ',
    highlight: `Your family member exceeded the speed limit today at ${hhmm} near ${zone}.`,
    suffix:
      ' Overspeeding puts their life and others at risk. Your care can help them drive safer. For safety resources: fas-safety.in/care',
  };
}

export function buildSmsBody(hhmm: string, zone: string): string {
  const parts = buildSmsParts(hhmm, zone);
  return `${parts.prefix}${parts.highlight}${parts.suffix}`;
}
