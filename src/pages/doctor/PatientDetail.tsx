import { useState } from "react";
import { useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PatientHeader } from "@/features/patients/components/PatientHeader";
import { SectionCard, EmptyState } from "@/features/shared/ui";
import { AdherenceChart } from "@/features/adherence/components/AdherenceChart";
import { AdherenceBars } from "@/features/adherence/components/AdherenceBars";
import { RiskPredictionCard } from "@/features/ai/components/RiskPredictionCard";
import { MedicationTimelineRow } from "@/features/medications/components/MedicationTimelineRow";
import {
  mockPatients,
  mockMedications,
  mockTodayDoses,
  mockAlerts,
  mockInterventions,
  mockPredictions,
  mockMonthlyAdherence,
  mockWeeklyAdherence,
} from "@/features/shared/mock/patients";
import { Pill, Send, BellRing, CalendarClock, NotebookPen, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function DoctorPatientDetail() {
  const { id } = useParams();
  const patient = mockPatients.find((p) => p.id === id);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<{ at: string; text: string }[]>([
    { at: new Date(Date.now() - 3600_000 * 6).toISOString(), text: "Patient reports occasional dizziness in the evening." },
  ]);

  if (!patient) {
    return (
      <AppLayout title="Patient">
        <EmptyState icon={AlertTriangle} title="Patient not found" />
      </AppLayout>
    );
  }

  const meds = mockMedications.filter((m) => m.patientId === patient.id);
  const doses = mockTodayDoses.filter((d) => d.patientId === patient.id);
  const alerts = mockAlerts.filter((a) => a.patientId === patient.id);
  const interventions = mockInterventions.filter((i) => i.patientId === patient.id);
  const prediction = mockPredictions.find((p) => p.patientId === patient.id)!;

  return (
    <AppLayout title={patient.fullName}>
      <PatientHeader patient={patient} backTo="/doctor/patients" />

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => toast.success("Schedule adjustment requested")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">
          <CalendarClock className="h-4 w-4" /> Adjust Schedule
        </button>
        <button onClick={() => toast.success("Intervention sent")} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Send className="h-4 w-4" /> Send Intervention
        </button>
        <button onClick={() => toast.success(`${patient.caregiver} notified`)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <BellRing className="h-4 w-4" /> Notify Caregiver
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="30-Day Adherence Trend">
            <AdherenceChart data={mockMonthlyAdherence} xKey="date" />
          </SectionCard>

          <SectionCard title="Weekly Pattern">
            <AdherenceBars data={mockWeeklyAdherence} />
          </SectionCard>

          <SectionCard title="Active Medications">
            {meds.length === 0 ? (
              <p className="text-sm text-slate-500">No active medications.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {meds.map((m) => (
                  <li key={m.id} className="flex items-center gap-4 py-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-primary">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{m.name} <span className="text-slate-500">{m.dosage}</span></p>
                      <p className="text-xs text-slate-500">{m.schedule.join(", ")} · {m.instructions}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${m.adherenceRate >= 85 ? "text-success" : m.adherenceRate >= 70 ? "text-warning" : "text-destructive"}`}>{m.adherenceRate}%</p>
                      <p className="text-xs text-slate-400">{m.daysLeft}d supply</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Today's Dose Timeline">
            <div className="space-y-3">
              {doses.length === 0 && <p className="text-sm text-slate-500">No doses scheduled today.</p>}
              {doses.map((d) => (
                <MedicationTimelineRow key={d.id} dose={d} />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Doctor Notes" action={<NotebookPen className="h-4 w-4 text-slate-400" />}>
            <ul className="mb-4 space-y-3">
              {notes.map((n, i) => (
                <li key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
                  <p className="text-slate-700">{n.text}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDistanceToNow(new Date(n.at), { addSuffix: true })}</p>
                </li>
              ))}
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
              <p className="text-sm text-slate-500">No recent alerts.</p>
            ) : (
              <ul className="space-y-3">
                {alerts.slice(0, 4).map((a) => (
                  <li key={a.id} className="rounded-lg border border-slate-100 p-3">
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Intervention History">
            {interventions.length === 0 ? (
              <p className="text-sm text-slate-500">No interventions yet.</p>
            ) : (
              <ul className="space-y-3">
                {interventions.map((i) => (
                  <li key={i.id} className="text-sm">
                    <p className="font-medium text-slate-900">{i.detail}</p>
                    <p className="text-xs text-slate-500">
                      {formatDistanceToNow(new Date(i.at), { addSuffix: true })} · {i.by}
                    </p>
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
