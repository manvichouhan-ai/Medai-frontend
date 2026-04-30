export type Role = "patient" | "caregiver" | "doctor" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  memberSince?: string;
  phone?: string;
  timezone?: string;
}

export type DoseStatus = "taken" | "missed" | "pending" | "skipped" | "upcoming";

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  form: "Tablet" | "Capsule" | "Liquid" | "Injection" | "Gummy";
  frequency: "Daily" | "Specific Days" | "As Needed";
  daysOfWeek?: number[]; // 0-6
  times: string[]; // "08:00"
  startDate: string;
  endDate?: string;
  instructions?: string;
  type: "Prescription" | "Supplement" | "OTC";
  tag?: string; // e.g. "Blood Pressure"
  daysLeft: number;
  active: boolean;
}

export interface DoseLog {
  id: string;
  medicationId: string;
  patientId: string;
  scheduledFor: string; // ISO
  takenAt?: string;
  status: DoseStatus;
  note?: string;
}

export type AlertSeverity = "critical" | "warning" | "info" | "success";
export type AlertCategory = "missed-dose" | "refill" | "lab" | "system" | "adherence";

export interface Alert {
  id: string;
  patientId?: string;
  patientName?: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface CaregiverNote {
  id: string;
  patientId: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
}

export interface PatientSummary {
  id: string;
  name: string;
  avatar?: string;
  patientCode: string;
  adherence: number; // 0-100
  lastDoseAt: string;
  unreadAlerts: number;
  riskLevel: "low" | "medium" | "high";
  status: "stable" | "warning" | "high-risk";
  note?: string;
}