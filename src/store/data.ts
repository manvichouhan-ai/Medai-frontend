import { create } from "zustand";
import { Alert, CaregiverNote, DoseLog, Medication } from "@/types";
import { MOCK_ALERTS, MOCK_DOSE_LOGS, MOCK_MEDICATIONS, MOCK_NOTES } from "@/mock";

interface DataState {
  medications: Medication[];
  doseLogs: DoseLog[];
  alerts: Alert[];
  notes: CaregiverNote[];
  addMedication: (m: Medication) => void;
  updateDose: (logId: string, patch: Partial<DoseLog>) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  acknowledgeAlert: (id: string) => void;
  addNote: (n: CaregiverNote) => void;
}

export const useData = create<DataState>((set) => ({
  medications: MOCK_MEDICATIONS,
  doseLogs: MOCK_DOSE_LOGS,
  alerts: MOCK_ALERTS,
  notes: MOCK_NOTES,
  addMedication: (m) => set((s) => ({ medications: [...s.medications, m] })),
  updateDose: (logId, patch) =>
    set((s) => ({
      doseLogs: s.doseLogs.map((l) => (l.id === logId ? { ...l, ...patch } : l)),
    })),
  markAlertRead: (id) =>
    set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)) })),
  markAllAlertsRead: () =>
    set((s) => ({ alerts: s.alerts.map((a) => ({ ...a, read: true })) })),
  acknowledgeAlert: (id) =>
    set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)) })),
  addNote: (n) => set((s) => ({ notes: [n, ...s.notes] })),
}));
