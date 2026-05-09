import api from "@/lib/api";
import { normalizeIds } from "@/lib/normalize";
import type { PatientSummary, Alert, DoseLog, Medication, RiskScore, AIInsightsResponse, AdherenceHistoryEntry } from "@/types";

/**
 * Doctor API Service
 * 
 * Note: This service reuses existing endpoints where possible.
 * If the backend implements doctor-specific endpoints, update accordingly.
 * 
 * Current assumptions:
 * - /caregiver/patients can be used for doctor's patient list (or backend adds /doctor/patients)
 * - /alerts supports filtering by patientId or doctorId
 * - /medications supports filtering by patientId
 * - /dose-logs supports filtering by patientId
 * - /ai/risk/:patientId and /ai/insights/:patientId work for any patient
 */

export const DoctorApi = {
  /**
   * Get list of patients assigned to the doctor
   * Currently reuses caregiver endpoint - backend should implement /doctor/patients
   */
  patients: async (): Promise<PatientSummary[]> => {
    const response = await api.get<any>("/doctor/patients");
    const d = response.data;
    const arr = Array.isArray(d) ? d : Array.isArray(d?.patients) ? d.patients : Array.isArray(d?.data) ? d.data : [];
    return normalizeIds(arr);
  },

  /**
   * Get detailed patient information
   * Currently reuses caregiver endpoint - backend should implement /doctor/patients/:id
   */
  patientDetail: async (id: string) => {
    const response = await api.get<any>(`/doctor/patients/${id}`);
    return response.data;
  },

  /**
   * Get medications for a specific patient
   * Reuses medications endpoint with patientId filter
   */
  patientMedications: async (patientId: string): Promise<Medication[]> => {
    const response = await api.get<any>("/medications", { params: { patientId } });
    const d = response.data;
    const arr = Array.isArray(d) ? d : Array.isArray(d?.medications) ? d.medications : Array.isArray(d?.data) ? d.data : [];
    return normalizeIds(arr);
  },

  /**
   * Get dose logs for a specific patient
   * Reuses dose-logs endpoint with patientId filter
   */
  patientDoseLogs: async (patientId: string, params?: { from?: string; to?: string; status?: string }): Promise<DoseLog[]> => {
    const response = await api.get<any>("/dose-logs", { params: { ...params, patientId } });
    const d = response.data;
    const arr = Array.isArray(d) ? d : Array.isArray(d?.doseLogs) ? d.doseLogs : Array.isArray(d?.logs) ? d.logs : Array.isArray(d?.data) ? d.data : [];
    return normalizeIds(arr);
  },

  /**
   * Get alerts for doctor's patients
   * Reuses alerts endpoint - may need doctor-specific filtering
   */
  alerts: async (params?: { status?: string; severity?: string }): Promise<Alert[]> => {
    const response = await api.get<any>("/doctor/alerts", { params });
    const d = response.data;
    const arr = Array.isArray(d?.alerts) ? d.alerts : Array.isArray(d) ? d : [];
    return arr;
  },

  /**
   * Get AI risk score for a patient
   * Reuses existing AI endpoint
   */
  risk: async (patientId: string): Promise<RiskScore> => {
    const response = await api.get<RiskScore>(`/ai/risk/${patientId}`);
    return response.data;
  },

  /**
   * Get AI insights for a patient
   * Reuses existing AI endpoint
   */
  insights: async (patientId: string): Promise<AIInsightsResponse> => {
    const response = await api.get<AIInsightsResponse>(`/ai/insights/${patientId}`);
    return response.data;
  },

  /**
   * Get adherence history for a patient
   * Reuses adherence endpoint
   */
  adherenceHistory: async (patientId: string, params?: { startDate?: string; endDate?: string; groupBy?: "day" | "week" | "month" }): Promise<AdherenceHistoryEntry[]> => {
    const response = await api.get<any>("/adherence/history", { params: { ...params, patientId } });
    const d = response.data;
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.history)) return d.history;
    if (Array.isArray(d?.data)) return d.data;
    return [];
  },

  /**
   * Create an intervention record
   * Backend endpoint: POST /doctor/interventions
   */
  createIntervention: async (patientId: string, data: { type: string; detail: string; notes?: string }) => {
    const response = await api.post(`/doctor/intatentions`, { patientId, ...data });
    return response.data;
  },

  /**
   * Get intervention history for a patient
   * Backend endpoint: GET /doctor/interventions/:patientId
   */
  interventions: async (patientId: string) => {
    const response = await api.get(`/doctor/interventions/${patientId}`);
    const d = response.data;
    const arr = Array.isArray(d) ? d : Array.isArray(d?.interventions) ? d.interventions : Array.isArray(d?.data) ? d.data : [];
    return arr;
  },

  /**
   * Acknowledge an alert
   * Reuses existing alerts endpoint
   */
  acknowledgeAlert: async (id: string) => {
    const response = await api.patch(`/alerts/${id}/acknowledge`);
    return response.data;
  },

  /**
   * Resolve an alert (doctor-specific action)
   */
  resolveAlert: async (id: string, notes?: string) => {
    const response = await api.patch(`/alerts/${id}/resolve`, { notes });
    return response.data;
  },

  /**
   * Escalate an alert to caregiver
   */
  escalateAlert: async (id: string, notes?: string) => {
    const response = await api.patch(`/alerts/${id}/escalate`, { notes });
    return response.data;
  },
};
