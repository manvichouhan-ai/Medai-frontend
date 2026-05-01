import { api } from "@/lib/api";
import type { DoseLog, DoseStatus } from "@/types";

export const DosesApi = {
  list: (params?: { startDate?: string; endDate?: string; status?: DoseStatus; medicationId?: string }) =>
    api.get<DoseLog[]>("/dose-logs", params as any),
  take: (id: string, notes?: string) =>
    api.post<DoseLog>(`/dose-logs/${id}/take`, notes ? { notes } : {}),
  skip: (id: string, notes: string) =>
    api.post<DoseLog>(`/dose-logs/${id}/skip`, { notes }),
};
