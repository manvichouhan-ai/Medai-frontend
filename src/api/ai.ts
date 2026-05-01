import { api } from "@/lib/api";
import type { AIInsightsResponse, RiskScore } from "@/types";
export const AiApi = {
  risk: (patientId: string) => api.get<RiskScore>(`/ai/risk/${patientId}`),
  insights: (patientId: string) => api.get<AIInsightsResponse>(`/ai/insights/${patientId}`),
  runPredictions: () => api.post<{ message: string }>("/ai/run-predictions"),
};
