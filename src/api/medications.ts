import { api } from "@/lib/api";
import type { Medication, TodayMedicationDose } from "@/types";

export interface MedicationCreateInput {
  name: string;
  dosage: string;
  frequency: { times: string[]; days: string[] };
  startDate: string;
  endDate?: string;
  instructions?: string;
  patientId?: string;
  prescribedBy?: string;
}

export const MedicationsApi = {
  list: () => api.get<Medication[]>("/medications"),
  today: () => api.get<TodayMedicationDose[]>("/medications/today"),
  byId: (id: string) => api.get<Medication>(`/medications/${id}`),
  create: (input: MedicationCreateInput) => api.post<Medication>("/medications", input),
  update: (id: string, patch: Partial<MedicationCreateInput>) =>
    api.patch<Medication>(`/medications/${id}`, patch),
  remove: (id: string) => api.delete<void>(`/medications/${id}`),
};
