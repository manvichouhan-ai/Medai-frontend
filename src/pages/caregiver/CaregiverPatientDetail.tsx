import { useState } from "react";
import { useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PatientHeader } from "@/features/patients/components/PatientHeader";
import { SectionCard, EmptyState } from "@/features/shared/ui";
import { MedicationTimelineRow } from "@/features/medications/components/MedicationTimelineRow";
import { mockPatients, mockTodayDoses, mockAlerts, MockDose } from "@/features/shared/mock/patients";
import { Phone, Stethoscope, AlertTriangle, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function CaregiverPatientDetail() {
  const { id } = useParams();
  const patient = mockPatients.find((p) => p.id === id);
  const [doses, setDoses] = useState<MockDose[]>(mockTodayDoses.filter((d) => d.patientId === id));

  if (!patient) {
    return (
      <AppLayout title="Patient">
        <EmptyState icon={AlertTriangle} title="Patient not found" />
      </AppLayout>
    );
  }

  const taken = doses.filter((d) => d.status === "taken").length;
  const alerts = mockAlerts.filter((a) => a.patientId === patient.id);

  const assist = (id: string) => {
    setDoses((arr) => arr.map((d) => (d.id === id ? { ...d, status: "taken", takenAt: new Date().toISOString(), assistedBy: "You" } : d)));
    toast.success("Marked as assisted");
  };

  return (
    <AppLayout title={patient.fullName}>
      <PatientHeader patient={patient} backTo="/caregiver/patients" />

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => toast.success("Calling patient…")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">
          <Phone className="h-4 w-4" /> Contact Patient
        </button>
        <button onClick={() => toast.success("Doctor notified")} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Stethoscope className="h-4 w-4" /> Notify Doctor
        </button>
        <button onClick={() => toast.error("Emergency escalated to physician")} className="inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-white hover:bg-destructive/90">
          <AlertTriangle className="h-4 w-4" /> Escalate Emergency
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title={`Today's Medication Schedule (${taken}/${doses.length} done)`}>
            <div className="space-y-3">
              {doses.length === 0 && <p className="text-sm text-slate-500">No doses scheduled today.</p>}
              {doses.map((d) => (
                <MedicationTimelineRow key={d.id} dose={d} canAssist onAssist={() => assist(d.id)} />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Doctor Instructions">
            <ul className="space-y-2 text-sm text-slate-700">
              <li>• Take Metformin with meals to reduce GI side effects.</li>
              <li>• Monitor blood pressure 30 minutes after Lisinopril dose.</li>
              <li>• Contact Dr. Patel if patient reports dizziness or nausea.</li>
            </ul>
            <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500">
              <Lock className="mr-1 inline h-3.5 w-3.5" />
              You cannot prescribe, modify dosages, or change treatment plans.
            </div>
          </SectionCard>

          <SectionCard title="Recent Alerts">
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">No recent alerts.</p>
            ) : (
              <ul className="space-y-3">
                {alerts.slice(0, 5).map((a) => (
                  <li key={a.id} className="rounded-lg border border-slate-100 p-3">
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Adherence Summary">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <p className="text-sm text-slate-500">Today</p>
                <p className="text-lg font-bold text-primary">{doses.length === 0 ? 0 : Math.round((taken / doses.length) * 100)}%</p>
              </div>
              <div className="flex items-baseline justify-between">
                <p className="text-sm text-slate-500">7-day</p>
                <p className="text-lg font-bold text-slate-900">{patient.adherenceRate}%</p>
              </div>
              <div className="flex items-baseline justify-between">
                <p className="text-sm text-slate-500">Missed (7d)</p>
                <p className="text-lg font-bold text-destructive">{patient.missedThisWeek}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Emergency Contact">
            <p className="text-sm font-semibold text-slate-900">{patient.emergencyContact}</p>
            <p className="mt-3 text-xs text-slate-500">Primary doctor: {patient.doctor}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`tel:${patient.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Phone className="h-3.5 w-3.5" /> {patient.phone}
              </a>
              <a href={`mailto:${patient.email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
            </div>
          </SectionCard>
        </div>
      </div>
    </AppLayout>
  );
}
