import { api } from "@/lib/api";
import type { CaregiverNote, PatientDetailSummary, PatientSummary } from "@/types";

export const CaregiverApi = {
  patients: () => api.get<PatientSummary[]>("/caregiver/patients"),
  patientSummary: (id: string) => api.get<PatientDetailSummary>(`/caregiver/patients/${id}/summary`),
  invite: (patientEmail: string) =>
    api.post<{ inviteId: string; patientEmail: string; status: string }>(
      `/caregiver/invite/${encodeURIComponent(patientEmail)}`
    ),
  acceptInvite: (id: string) => api.patch<void>(`/caregiver/invite/${id}/accept`),
  notes: (patientId: string) => api.get<CaregiverNote[]>(`/caregiver/patients/${patientId}/notes`),
  addNote: (patientId: string, content: string, type: "observation" | "recommendation" | "concern" = "observation") =>
    api.post<CaregiverNote>(`/caregiver/patients/${patientId}/notes`, { content, type }),
};
