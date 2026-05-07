import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdherenceApi } from "@/api/adherence";
import { AdminApi } from "@/api/admin";
import { AiApi } from "@/api/ai";
import { AlertsApi } from "@/api/alerts";
import { CaregiverApi } from "@/api/caregiver";
import { DosesApi } from "@/api/doses";
import { MedicationsApi, type MedicationCreateInput } from "@/api/medications";
import { ReportsApi } from "@/api/reports";
import type { AlertStatus } from "@/types";

export const qk = {
  me: ["me"] as const,
  meds: ["medications"] as const,
  med: (id: string) => ["medications", id] as const,
  today: ["medications", "today"] as const,
  doses: (params?: any) => ["dose-logs", params] as const,
  alerts: (params?: any) => ["alerts", params] as const,
  adherenceSummary: (period: string) => ["adherence", "summary", period] as const,
  adherenceHistory: (params?: any) => ["adherence", "history", params] as const,
  patients: ["caregiver", "patients"] as const,
  patient: (id: string) => ["caregiver", "patients", id] as const,
  notes: (id: string) => ["caregiver", "patients", id, "notes"] as const,
  metrics: ["admin", "metrics"] as const,
  risk: (id: string) => ["ai", "risk", id] as const,
  insights: (id: string) => ["ai", "insights", id] as const,
  report: (id: string, p?: any) => ["reports", "patient", id, p] as const,
};

// ---------- Medications ----------
export const useMedications = () =>
  useQuery({
    queryKey: qk.meds,
    queryFn: async () => {
      const res = await MedicationsApi.list();
      return (res as any)?.medications ?? res ?? [];
    },
  });

export const useMedication = (id: string | undefined) =>
  useQuery({
    queryKey: qk.med(id ?? ""),
    queryFn: async () => {
      const res = await MedicationsApi.byId(id!);
      return (res as any)?.medication ?? res;
    },
    enabled: !!id,
  });

export const useTodayDoses = () =>
  useQuery({
    queryKey: qk.today,
    queryFn: async () => {
      const res = await MedicationsApi.today();
      return (res as any)?.doses ?? res ?? [];
    },
  });

export function useCreateMedication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: MedicationCreateInput) => MedicationsApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.meds });
      qc.invalidateQueries({ queryKey: qk.today });
    },
  });
}

export function useDeleteMedication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => MedicationsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.meds });
      qc.invalidateQueries({ queryKey: qk.today });
    },
  });
}

// ---------- Doses ----------
export const useDoseLogs = (params?: Parameters<typeof DosesApi.list>[0]) =>
  useQuery({
    queryKey: qk.doses(params),
    queryFn: async () => {
      const res = await DosesApi.list(params);
      return (res as any)?.logs ?? res ?? [];
    },
  });

export function useTakeDose() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) => DosesApi.take(id, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dose-logs"] });
      qc.invalidateQueries({ queryKey: qk.today });
      qc.invalidateQueries({ queryKey: ["adherence"] });
    },
  });
}

export function useSkipDose() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) => DosesApi.skip(id, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dose-logs"] });
      qc.invalidateQueries({ queryKey: qk.today });
    },
  });
}

// ---------- Adherence ----------
export const useAdherenceSummary = (period: "week" | "month" | "quarter" | "year" = "month") =>
  useQuery({ queryKey: qk.adherenceSummary(period), queryFn: () => AdherenceApi.summary(period) });

export const useAdherenceHistory = (params?: Parameters<typeof AdherenceApi.history>[0]) =>
  useQuery({ queryKey: qk.adherenceHistory(params), queryFn: () => AdherenceApi.history(params) });

// ---------- Alerts ----------
export const useAlerts = (params?: { status?: AlertStatus }) =>
  useQuery({ queryKey: qk.alerts(params), queryFn: () => AlertsApi.list(params) });

export function useAcknowledgeAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => AlertsApi.acknowledge(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

// ---------- Caregiver ----------
export const usePatients = () =>
  useQuery({ queryKey: qk.patients, queryFn: CaregiverApi.patients });

export const usePatientSummary = (id: string | undefined) =>
  useQuery({
    queryKey: qk.patient(id ?? ""),
    queryFn: () => CaregiverApi.patientSummary(id!),
    enabled: !!id,
  });

export const usePatientNotes = (id: string | undefined) =>
  useQuery({
    queryKey: qk.notes(id ?? ""),
    queryFn: () => CaregiverApi.notes(id!),
    enabled: !!id,
  });

export function useAddPatientNote(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => CaregiverApi.addNote(patientId, content),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notes(patientId) }),
  });
}

// ---------- Admin ----------
export const useAdminMetrics = () =>
  useQuery({ queryKey: qk.metrics, queryFn: AdminApi.metrics });

// ---------- AI ----------
export const useRisk = (patientId: string | undefined) =>
  useQuery({ queryKey: qk.risk(patientId ?? ""), queryFn: () => AiApi.risk(patientId!), enabled: !!patientId });

export const useInsights = (patientId: string | undefined) =>
  useQuery({ queryKey: qk.insights(patientId ?? ""), queryFn: () => AiApi.insights(patientId!), enabled: !!patientId });

// ---------- Reports ----------
export const usePatientReport = (
  id: string | undefined,
  params?: Parameters<typeof ReportsApi.patient>[1]
) =>
  useQuery({
    queryKey: qk.report(id ?? "", params),
    queryFn: () => ReportsApi.patient(id!, params),
    enabled: !!id,
  });
