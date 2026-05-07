import api from "@/lib/api";
import { normalizeIds } from "@/lib/normalize";
import type { CaregiverNote, PatientDetailSummary, PatientSummary } from "@/types";

export const CaregiverApi = {
  patients: async (): Promise<PatientSummary[]> => {
    const response = await api.get<any>("/caregiver/patients");
    const d = response.data;
    const arr = Array.isArray(d) ? d : Array.isArray(d?.patients) ? d.patients : Array.isArray(d?.data) ? d.data : [];
    return normalizeIds(arr);
  },
  patientSummary: async (id: string) => {
    const response = await api.get<PatientDetailSummary>(`/caregiver/patients/${id}/summary`);
    return response.data;
  },
  invite: async (patientEmail: string) => {
    const response = await api.post<{ inviteId: string; patientEmail: string; status: string }>(
      `/caregiver/invite/${encodeURIComponent(patientEmail)}`
    );
    return response.data;
  },
  acceptInvite: async (id: string) => {
    const response = await api.patch<void>(`/caregiver/invite/${id}/accept`);
    return response.data;
  },
  notes: async (_patientId: string): Promise<CaregiverNote[]> => {
    return [];
  },
  addNote: async (patientId: string, content: string) => {
    const response = await api.post(`/caregiver/patients/${patientId}/notes`, { message: content });
    return response.data;
  },
};
