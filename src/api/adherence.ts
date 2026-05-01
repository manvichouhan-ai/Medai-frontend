import { api } from "@/lib/api";
import type { AdherenceHistoryEntry, AdherenceSummary } from "@/types";

export const AdherenceApi = {
  summary: (period: "week" | "month" | "quarter" | "year" = "month") =>
    api.get<AdherenceSummary>("/adherence/summary", { period }),
  history: (params?: { startDate?: string; endDate?: string; groupBy?: "day" | "week" | "month" }) =>
    api.get<AdherenceHistoryEntry[]>("/adherence/history", params as any),
};
