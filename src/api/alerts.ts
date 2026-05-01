import { api } from "@/lib/api";
import type { Alert, AlertStatus, AlertType } from "@/types";

export const AlertsApi = {
  list: (params?: { status?: AlertStatus; type?: AlertType }) =>
    api.get<Alert[]>("/alerts", params as any),
  acknowledge: (id: string) =>
    api.patch<Alert>(`/alerts/${id}/acknowledge`),
};
