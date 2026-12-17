export type ThemeMode = 'light' | 'dark';

export type ActiveView = 'platform' | 'detail';

export type PolicyTierNumber = 1 | 2 | 3;

export type PolicyTierKey = '1st Alert: Non-Penal' | '2nd Alert: 50% Concession' | '3rd+ Violation: Standard Enforcement';

export type AlertStatus = 'Delivered' | 'Acknowledged';

export type TableFilterKey = 'all' | PolicyTierKey | 'Acknowledged';

export interface VehiclePreset {
  plate: string;
  vehicleClass: string;
  contact: string;
  fullContact: string;
}

export interface DeploymentZone {
  name: string;
  limit: number;
  baseFine: number;
  cameraId: string;
  itmsNode: string;
  corridor: string;
}

export interface AuditTimelineStep {
  id: string;
  label: string;
  time: string;
}

export interface DetectionRecord {
  id: string;
  recordCode: string;
  timestamp: string;
  dateStr: string;
  timeStr: string;
  plate: string;
  vehicleClass: string;
  zone: string;
  zoneLimit: number;
  detectedSpeed: number;
  cameraId: string;
  itmsNode: string;
  corridor: string;
  contact: string;
  fullContact: string;
  consentToken: string;
  tier: PolicyTierNumber;
  tierKey: PolicyTierKey;
  status: AlertStatus;
  isNew?: boolean;
  timeline: AuditTimelineStep[];
}
