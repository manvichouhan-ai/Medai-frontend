import api from "@/lib/api";
import type { Alert, AlertStatus } from "@/types";

export const AlertsApi = {
  list: async (params?: { unread?: boolean; status?: AlertStatus }): Promise<Alert[]> => {
    const response = await api.get<any>("/alerts", { params: { ...(params?.unread ? { unread: "true" } : {}), ...(params?.status ? { status: params.status } : {}) } });
    const d = response.data;
    const arr = Array.isArray(d?.alerts) ? d.alerts : Array.isArray(d) ? d : [];
    return arr;
  },
  acknowledge: async (id: string) => {
    const response = await api.patch(`/alerts/${id}/acknowledge`);
    return response.data;
  },
};
