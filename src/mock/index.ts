import { Alert, CaregiverNote, DoseLog, Medication, PatientSummary, User } from "@/types";

const today = new Date();
const iso = (d: Date) => d.toISOString();
const dayOffset = (n: number, hour = 8, min = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  d.setHours(hour, min, 0, 0);
  return iso(d);
};

export const MOCK_USERS: Record<string, { user: User; password: string }> = {
  "patient@medai.com": {
    password: "patient123",
    user: {
      id: "u-patient",
      name: "Alex Johnson",
      email: "patient@medai.com",
      role: "patient",
      memberSince: "2023",
      timezone: "Pacific Time (PT)",
    },
  },
  "caregiver@medai.com": {
    password: "care123",
    user: {
      id: "u-caregiver",
      name: "Maria Lopez",
      email: "caregiver@medai.com",
      role: "caregiver",
      timezone: "Pacific Time (PT)",
    },
  },
  "doctor@medai.com": {
    password: "doc123",
    user: {
      id: "u-doctor",
      name: "Dr. Sarah Chen",
      email: "doctor@medai.com",
      role: "doctor",
      timezone: "Pacific Time (PT)",
    },
  },
  "admin@medai.com": {
    password: "admin123",
    user: {
      id: "u-admin",
      name: "Jordan Reyes",
      email: "admin@medai.com",
      role: "admin",
      timezone: "Pacific Time (PT)",
    },
  },
};

export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: "med-1",
    patientId: "u-patient",
    name: "Lisinopril",
    dosage: "10mg",
    form: "Tablet",
    frequency: "Daily",
    times: ["08:00"],
    startDate: dayOffset(-30),
    instructions:
      "Take one tablet by mouth every morning with a full glass of water. Can be taken with or without food. Avoid potassium supplements unless directed.",
    type: "Prescription",
    tag: "Blood Pressure",
    daysLeft: 14,
    active: true,
  },
  {
    id: "med-2",
    patientId: "u-patient",
    name: "Metformin",
    dosage: "500mg",
    form: "Capsule",
    frequency: "Daily",
    times: ["12:00", "21:00"],
    startDate: dayOffset(-60),
    instructions: "Take with meals to reduce stomach upset.",
    type: "Prescription",
    tag: "Diabetes Management",
    daysLeft: 8,
    active: true,
  },
  {
    id: "med-3",
    patientId: "u-patient",
    name: "Vitamin D3",
    dosage: "2000 IU",
    form: "Capsule",
    frequency: "Daily",
    times: ["12:00"],
    startDate: dayOffset(-90),
    instructions: "Take with a fatty meal for better absorption.",
    type: "Supplement",
    tag: "Wellness",
    daysLeft: 45,
    active: true,
  },
];

function buildLogs(): DoseLog[] {
  const logs: DoseLog[] = [];
  let id = 1;
  for (let dayBack = 13; dayBack >= 0; dayBack--) {
    for (const med of MOCK_MEDICATIONS) {
      for (const time of med.times) {
        const [h, m] = time.split(":").map(Number);
        const scheduled = dayOffset(-dayBack, h, m);
        const sDate = new Date(scheduled);
        const isFuture = sDate.getTime() > Date.now();
        let status: DoseLog["status"] = "taken";
        if (isFuture) status = "upcoming";
        else {
          // 90% taken, 7% missed, 3% skipped
          const r = Math.random();
          if (r < 0.07) status = "missed";
          else if (r < 0.1) status = "skipped";
        }
        // Force a missed yesterday at 21:00 for realism
        if (dayBack === 1 && med.id === "med-2" && time === "21:00") status = "missed";
        logs.push({
          id: `log-${id++}`,
          medicationId: med.id,
          patientId: med.patientId,
          scheduledFor: scheduled,
          takenAt: status === "taken" ? scheduled : undefined,
          status,
          note: status === "skipped" ? "Felt nauseous" : undefined,
        });
      }
    }
  }
  return logs;
}

export const MOCK_DOSE_LOGS: DoseLog[] = buildLogs();

export const MOCK_ALERTS: Alert[] = [
  {
    id: "a-1",
    patientId: "u-patient",
    patientName: "Alex Johnson",
    category: "missed-dose",
    severity: "critical",
    title: "Missed Dosage: Lisinopril",
    message:
      "You missed your scheduled 10mg dose of Lisinopril at 8:00 AM. Failure to take blood pressure medication consistently can lead to hypertension spikes. Please log your dose or state the reason.",
    createdAt: dayOffset(0, new Date().getHours(), Math.max(0, new Date().getMinutes() - 12)),
    read: false,
  },
  {
    id: "a-2",
    patientId: "u-patient",
    patientName: "Alex Johnson",
    category: "lab",
    severity: "info",
    title: "Lab Results Ready",
    message:
      "Your comprehensive metabolic panel (CMP) results have been uploaded from Central Laboratory. Your doctor has flagged them for your review.",
    createdAt: dayOffset(-1, 16, 30),
    read: true,
  },
  {
    id: "a-3",
    patientId: "u-patient",
    patientName: "Alex Johnson",
    category: "refill",
    severity: "warning",
    title: "Low Supply: Atorvastatin",
    message:
      "You have 5 days of Atorvastatin remaining based on your current adherence logs. We recommend requesting a refill now to avoid interruption in your treatment.",
    createdAt: dayOffset(0, new Date().getHours() - 3, 0),
    read: false,
  },
  {
    id: "a-4",
    patientId: "u-patient",
    patientName: "Alex Johnson",
    category: "adherence",
    severity: "success",
    title: "5-day adherence streak!",
    message: "You've taken every dose on time for 5 days. Keep it up!",
    createdAt: dayOffset(-2, 9, 0),
    read: true,
  },
  {
    id: "a-5",
    patientId: "u-patient",
    patientName: "Alex Johnson",
    category: "missed-dose",
    severity: "warning",
    title: "Evening dose missed",
    message: "Metformin 500mg evening dose was not logged.",
    createdAt: dayOffset(-1, 22, 0),
    read: false,
  },
];

export const MOCK_PATIENTS: PatientSummary[] = [
  {
    id: "p-4920",
    name: "Eleanor Vance",
    patientCode: "MED-4920",
    adherence: 62,
    lastDoseAt: dayOffset(0, new Date().getHours() - 4, 0),
    unreadAlerts: 2,
    riskLevel: "high",
    status: "high-risk",
    note: "Missed 2 doses of Lisinopril yesterday.",
  },
  {
    id: "p-1108",
    name: "Robert Chen",
    patientCode: "MED-1108",
    adherence: 98,
    lastDoseAt: dayOffset(0, new Date().getHours(), Math.max(0, new Date().getMinutes() - 15)),
    unreadAlerts: 0,
    riskLevel: "low",
    status: "stable",
    note: "No alerts. Patient is on track for all medications.",
  },
  {
    id: "p-8821",
    name: "Sarah Jenkins",
    patientCode: "MED-8821",
    adherence: 78,
    lastDoseAt: dayOffset(0, new Date().getHours() - 12, 0),
    unreadAlerts: 1,
    riskLevel: "medium",
    status: "warning",
    note: "Morning dose overdue by 2 hours.",
  },
  {
    id: "p-3310",
    name: "Arthur Miller",
    patientCode: "MED-3310",
    adherence: 88,
    lastDoseAt: dayOffset(0, 8, 12),
    unreadAlerts: 1,
    riskLevel: "medium",
    status: "warning",
  },
  {
    id: "p-2210",
    name: "Linda Park",
    patientCode: "MED-2210",
    adherence: 91,
    lastDoseAt: dayOffset(0, 7, 50),
    unreadAlerts: 0,
    riskLevel: "low",
    status: "stable",
  },
  {
    id: "p-7762",
    name: "Marcus Reed",
    patientCode: "MED-7762",
    adherence: 45,
    lastDoseAt: dayOffset(-1, 9, 0),
    unreadAlerts: 3,
    riskLevel: "high",
    status: "high-risk",
  },
];

export const MOCK_NOTES: CaregiverNote[] = [
  {
    id: "n-1",
    patientId: "p-8821",
    authorName: "Nurse Sarah Jenkins",
    authorRole: "Nurse",
    text: "Patient was more alert this morning. Vital signs within normal range after Lisinopril administration.",
    createdAt: dayOffset(0, 9, 15),
  },
  {
    id: "n-2",
    patientId: "p-8821",
    authorName: "Dr. Robert Chen",
    authorRole: "Physician",
    text: "Monitor for side effects of increased Metformin dosage over the next 48 hours.",
    createdAt: dayOffset(-1, 14, 0),
  },
];

export const MOCK_ACTIVITY = [
  { id: 1, text: "Dr. Chen acknowledged 3 alerts", time: "2m ago" },
  { id: 2, text: "New patient onboarded: Linda Park", time: "1h ago" },
  { id: 3, text: "System sent 142 reminders today", time: "3h ago" },
  { id: 4, text: "Caregiver Maria added a note for Sarah Jenkins", time: "5h ago" },
  { id: 5, text: "Refill request submitted by Arthur Miller", time: "yesterday" },
];