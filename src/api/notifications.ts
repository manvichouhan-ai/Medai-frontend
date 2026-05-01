import { api } from "@/lib/api";
export const NotificationsApi = {
  test: () => api.post<{ message: string }>("/notifications/test"),
};
