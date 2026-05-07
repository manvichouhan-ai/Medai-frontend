import api from "@/lib/api";
import type { Alert } from "@/types";

export const AlertsApi = {
  list: async (params?: { unread?: boolean }): Promise<Alert[]> => {
    const response = await api.get<any>("/alerts", { params: params?.unread ? { unread: "true" } : {} });
    const d = response.data;
    const arr = Array.isArray(d?.alerts) ? d.alerts : Array.isArray(d) ? d : [];
    return arr;
  },
  acknowledge: async (id: string) => {
    const response = await api.patch(`/alerts/${id}/acknowledge`);
    return response.data;
  },
};
