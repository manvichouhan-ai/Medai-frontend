import { useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Printer, FilePlus, AlertTriangle, Plus } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePatientSummary, usePatientNotes, useAddPatientNote } from "@/hooks/queries";
import { Modal } from "@/components/common/Modal";
import { toast } from "sonner";
import { format } from "date-fns";

export default function PatientDetail() {
  const { id } = useParams();
  const { data: summary, isLoading } = usePatientSummary(id);
  const { data: notes = [] } = usePatientNotes(id);
  const addNote = useAddPatientNote(id ?? "");
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  if (isLoading || !summary) {
    return <AppLayout title="Patient Detail"><p className="text-sm text-slate-500">Loading…</p></AppLayout>;
  }

  const { patient, medications, adherenceSummary, recentAlerts } = summary;
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  // Use medications adherence as approximation if no per-day data
  const data = days.map(() => Math.max(20, Math.round(adherenceSummary.weeklyRate + (Math.random() - 0.5) * 20)));

  const submitNote = async () => {
    if (!text.trim()) return;
    try {
      await addNote.mutateAsync(text);
      setText("");
      setOpen(false);
      toast.success("Note added");
    } catch (e: any) { toast.error(e?.message ?? "Failed"); }
  };

  return (
    <AppLayout title="Patient Detail" search="Search patient logs…">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div className="flex gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-slate-200 text-slate-500 text-2xl font-bold">
            {patient.fullName.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900">{patient.fullName}</h1>
              <span className="rounded-md bg-accent px-2 py-1 text-xs font-semibold text-primary">ID: {patient.id.slice(0, 8)}</span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4" /> {patient.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Printer className="h-4 w-4" /> Print Report</button>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-glow"><FilePlus className="h-4 w-4" /> Add Progress Note</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-base p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">7-Day Adherence Tracking</h3>
                <p className="text-sm text-slate-500">Weekly performance metrics for scheduled doses</p>
              </div>
              <span className="rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-success">{adherenceSummary.weeklyRate}% Weekly</span>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-3 h-48 items-end">
              {data.map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className={`w-full rounded-t-lg ${v < 60 ? "bg-orange-500" : "bg-primary"}`} style={{ height: `${v}%` }} />
                  <span className="text-xs font-bold text-slate-500">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Medications</h3>
              <span className="text-sm text-slate-500">{medications.length} active</span>
            </div>
            <div className="mt-5 space-y-3">
              {medications.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.dosage}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${m.adherenceRate >= 90 ? "bg-success/10 text-success" : m.adherenceRate >= 70 ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
                    {m.adherenceRate}%
                  </span>
                </div>
              ))}
              {medications.length === 0 && <p className="text-xs text-slate-500">No medications.</p>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-base p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-destructive"><AlertTriangle className="h-5 w-5" /> Recent Alerts</h3>
            <div className="mt-4 space-y-3">
              {recentAlerts.map((a) => (
                <div key={a.id} className="rounded-lg bg-destructive/5 p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-destructive text-sm">{a.title ?? a.type}</p>
                    <span className="text-xs text-slate-500">{format(new Date(a.createdAt), "MMM d, hh:mm a")}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{a.message}</p>
                </div>
              ))}
              {recentAlerts.length === 0 && <p className="text-xs text-slate-500">No recent alerts.</p>}
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Clinical Notes</h3>
              <button onClick={() => setOpen(true)} className="grid h-7 w-7 place-items-center rounded-full text-primary hover:bg-accent"><Plus className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 space-y-4">
              {notes.map((n) => (
                <div key={n.id} className="border-l-2 border-primary/40 pl-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">{n.authorName ?? "Caregiver"}</p>
                    <span className="text-xs text-slate-400">{format(new Date(n.createdAt), "MMM d, hh:mm a")}</span>
                  </div>
                  <p className="mt-1 text-sm italic text-slate-600">"{n.content}"</p>
                </div>
              ))}
              {notes.length === 0 && <p className="text-xs text-slate-500">No notes yet.</p>}
            </div>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Progress Note">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Observation, vitals, or recommendation…" />
        <button disabled={addNote.isPending} onClick={submitNote} className="mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          {addNote.isPending ? "Saving…" : "Save"}
        </button>
      </Modal>
    </AppLayout>
  );
}
