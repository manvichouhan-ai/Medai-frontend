import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Printer, FilePlus, AlertTriangle, Plus } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PatientHeader } from "@/features/patients/components/PatientHeader";
import { SectionCard, EmptyState } from "@/features/shared/ui";
import { AdherenceChart } from "@/features/adherence/components/AdherenceChart";
import { AdherenceBars } from "@/features/adherence/components/AdherenceBars";
import { RiskPredictionCard } from "@/features/ai/components/RiskPredictionCard";
import { MedicationTimelineRow } from "@/features/medications/components/MedicationTimelineRow";
import {
  useDoctorPatient,
  useDoctorPatientMedications,
  useDoctorPatientDoseLogs,
  useDoctorAlerts,
  useRisk,
  useInsights,
  useDoctorPatientAdherence,
  useCreateIntervention,
  useDoctorInterventions,
} from "@/hooks/queries";
import { Pill, Send, BellRing, CalendarClock, NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import type { MockPatient, MockDose } from "@/features/shared/mock/patients";
import type { Intervention, DoseLog } from "@/types";

export default function DoctorPatientDetail() {
  const { id } = useParams();
  const { data: patientSummary, isLoading } = useDoctorPatient(id);
  const { data: medications = [] } = useDoctorPatientMedications(id);
  const { data: doseLogs = [] } = useDoctorPatientDoseLogs(id);
  const { data: alerts = [] } = useDoctorAlerts();
  const { data: riskData } = useRisk(id);
  const { data: insightsData } = useInsights(id);
  const { data: adherenceHistory } = useDoctorPatientAdherence(id);
  const { data: interventions = [], isLoading: isLoadingInterventions } = useDoctorInterventions(id);
  const createIntervention = useCreateIntervention();

  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<{ at: string; text: string }[]>([]);

  // Adapt patient summary to MockPatient shape for PatientHeader
  // Note: Adapter needed because PatientHeader expects MockPatient interface
  // TODO: Update PatientHeader to accept PatientDetailSummary directly
  // TODO: Backend should provide: age, phone, conditions, caregiver name, doctor name
  const patient: MockPatient | null = patientSummary ? {
    id: patientSummary.patient.id,
    fullName: patientSummary.patient.fullName,
    age: 65,
    email: patientSummary.patient.email || "",
    phone: "",
    avatarColor: "bg-slate-100 text-slate-600",
    adherenceRate: patientSummary.adherenceSummary.weeklyRate,
    riskLevel: patientSummary.adherenceSummary.weeklyRate < 70 ? "high" : patientSummary.adherenceSummary.weeklyRate < 85 ? "medium" : "low",
    riskScore: 100 - patientSummary.adherenceSummary.weeklyRate,
    activeMedications: patientSummary.medications.length,
    missedThisWeek: 0,
    caregiver: "Assigned Caregiver",
    doctor: "Dr. Patel",
    nextDoseAt: "--:--",
    nextMedication: "N/A",
    lastActiveISO: new Date().toISOString(),
    conditions: [],
    emergencyContact: patientSummary.patient.email || "",
  } : null;

  if (isLoading || !patient) {
    return (
      <AppLayout title="Patient">
        <p className="text-sm text-slate-500">Loading…</p>
      </AppLayout>
    );
  }

  // Prepare chart data
  const monthlyAdherence = useMemo(() => {
    const history = Array.isArray(adherenceHistory) ? adherenceHistory : [];
    return history.slice(-30).map((h, i) => ({
      date: `D${i + 1}`,
      rate: h.overallRate || 0,
    }));
  }, [adherenceHistory]);

  const weeklyAdherence = useMemo(() => {
    const history = Array.isArray(adherenceHistory) ? adherenceHistory : [];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, i) => ({
      day,
      rate: history.slice(-7)[i]?.overallRate || 80,
    }));
  }, [adherenceHistory]);

  // Prepare prediction data
  const prediction = riskData ? {
    patientId: id!,
    riskScore: riskData.overallRisk,
    riskLevel: riskData.riskLevel,
    confidence: 0.8,
    factors: riskData.factors,
    insight: riskData.recommendations[0] || "AI analysis complete",
    recommendation: riskData.recommendations.join(" "),
    predictedRate7d: 75,
  } : null;

  // Calculate recent missed doses
  const recentMissedDoses = useMemo(() => {
    return doseLogs
      .filter((d) => d.status === "missed" || d.status === "delayed")
      .slice(0, 5);
  }, [doseLogs]);

  // Handle intervention creation
  const handleSendIntervention = async () => {
    try {
      await createIntervention.mutateAsync({
        patientId: id!,
        data: {
          type: "reminder_sent",
          detail: "Doctor sent intervention reminder",
          notes: note || "Standard intervention",
        },
      });
      toast.success("Intervention sent");
      setNote("");
    } catch (error) {
      toast.error("Failed to send intervention");
    }
  };

  return (
    <AppLayout title={patient.fullName}>
      <PatientHeader patient={patient} backTo="/doctor/patients" />

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => toast.success("Schedule adjustment requested")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">
          <CalendarClock className="h-4 w-4" /> Adjust Schedule
        </button>
        <button onClick={handleSendIntervention} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Send className="h-4 w-4" /> Send Intervention
        </button>
        <button onClick={() => toast.success(`${patient.caregiver} notified`)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <BellRing className="h-4 w-4" /> Notify Caregiver
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="30-Day Adherence Trend">
            <AdherenceChart data={monthlyAdherence} xKey="date" />
          </SectionCard>

          <SectionCard title="Weekly Pattern">
            <AdherenceBars data={weeklyAdherence} />
          </SectionCard>

          <SectionCard title="Active Medications">
            {medications.length === 0 ? (
              <EmptyState icon={Inbox} title="No active medications" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {medications.map((m) => (
                  <li key={m.id} className="flex items-center gap-4 py-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-primary">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{m.name} <span className="text-slate-500">{m.dosage}</span></p>
                      <p className="text-xs text-slate-500">{m.frequency?.times?.join(", ") || "N/A"} · {m.instructions || "N/A"}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${m.adherenceRate !== undefined && m.adherenceRate >= 85 ? "text-success" : m.adherenceRate !== undefined && m.adherenceRate >= 70 ? "text-warning" : "text-destructive"}`}>{m.adherenceRate ?? 0}%</p>
                      <p className="text-xs text-slate-400">Active</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Today's Dose Timeline">
            <div className="space-y-3">
              {doseLogs.length === 0 ? (
                <EmptyState icon={Inbox} title="No doses scheduled today" />
              ) : (
                doseLogs.slice(0, 5).map((d) => (
                  <MedicationTimelineRow key={d.id} dose={{
                    id: d.id || d._id || "",
                    patientId: d.patientId,
                    medicationId: typeof d.medicationId === "string" ? d.medicationId : d.medicationId._id,
                    medicationName: typeof d.medicationId === "object" ? d.medicationId.name : "Unknown",
                    dosage: typeof d.medicationId === "object" ? d.medicationId.dosage : "",
                    scheduledAt: d.scheduledTime,
                    status: d.status,
                    takenAt: d.takenAt,
                  } as MockDose} />
                ))
              )}
            </div>
          </SectionCard>

          <SectionCard title="Recent Missed Doses">
            {recentMissedDoses.length === 0 ? (
              <EmptyState icon={Inbox} title="No recent missed doses" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentMissedDoses.map((d) => (
                  <li key={d.id} className="flex items-center gap-4 py-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-destructive/10 text-destructive">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">
                        {typeof d.medicationId === "object" ? d.medicationId.name : "Medication"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(d.scheduledTime).toLocaleString()} · {d.status}
                      </p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      d.status === "missed" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                    }`}>
                      {d.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Doctor Notes" action={<NotebookPen className="h-4 w-4 text-slate-400" />}>
            <ul className="mb-4 space-y-3">
              {notes.length === 0 ? (
                <EmptyState icon={Inbox} title="No notes yet" />
              ) : (
                notes.map((n, i) => (
                  <li key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
                    <p className="text-slate-700">{n.text}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDistanceToNow(new Date(n.at), { addSuffix: true })}</p>
                  </li>
                ))
              )}
            </ul>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Add a clinical observation…" className="w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <button
              disabled={!note.trim()}
              onClick={() => {
                setNotes((n) => [{ at: new Date().toISOString(), text: note }, ...n]);
                setNote("");
                toast.success("Note added");
              }}
              className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-glow disabled:opacity-50"
            >
              Add Note
            </button>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <RiskPredictionCard prediction={prediction} patientName={patient.fullName} />

          <SectionCard title="Caregiver">
            <p className="font-semibold text-slate-900">{patient.caregiver}</p>
            <p className="text-xs text-slate-500">Primary caregiver</p>
            <p className="mt-3 text-xs text-slate-500">Emergency: {patient.emergencyContact}</p>
          </SectionCard>

          <SectionCard title="Recent Alerts">
            {alerts.length === 0 ? (
              <EmptyState icon={Inbox} title="No recent alerts" />
            ) : (
              <ul className="space-y-3">
                {alerts.slice(0, 4).map((a) => (
                  <li key={a.id} className="rounded-lg border border-slate-100 p-3">
                    <p className="text-sm font-semibold text-slate-900">{a.title || a.type}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Intervention History">
            {isLoadingInterventions ? (
              <p className="text-sm text-slate-500">Loading…</p>
            ) : interventions.length === 0 ? (
              <EmptyState icon={Inbox} title="No interventions recorded" />
            ) : (
              <ul className="space-y-3">
                {interventions.slice(0, 5).map((intervention: Intervention) => (
                  <li key={intervention.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900 capitalize">
                          {intervention.type.replace(/_/g, " ")}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{intervention.detail}</p>
                        {intervention.notes && (
                          <p className="mt-1 text-xs text-slate-500 italic">{intervention.notes}</p>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        {formatDistanceToNow(new Date(intervention.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    {intervention.createdByName && (
                      <p className="mt-2 text-xs text-slate-500">
                        by {intervention.createdByName} {intervention.createdByRole && `(${intervention.createdByRole})`}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </AppLayout>
  );
}