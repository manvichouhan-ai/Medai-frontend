import { api } from "@/lib/api";
import type { AdminMetrics } from "@/types";
export const AdminApi = {
  metrics: () => api.get<AdminMetrics>("/admin/metrics"),
};
