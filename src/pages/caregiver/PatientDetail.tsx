import { useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Printer, FilePlus, AlertTriangle, CheckCircle2, X as XIcon, Clock, Plus } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { MOCK_PATIENTS } from "@/mock";
import { useData } from "@/store/data";
import { Modal } from "@/components/common/Modal";
import { toast } from "sonner";

export default function PatientDetail() {
  const { id } = useParams();
  const patient = MOCK_PATIENTS.find((p) => p.id === id) ?? MOCK_PATIENTS[2];
  const { notes, addNote, alerts } = useData();
  const patientNotes = notes.filter((n) => n.patientId === patient.id || n.patientId === "p-8821");
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const data = [82, 95, 45, 100, 88, 92, 86];

  return (
    <AppLayout title="Patient Detail" search="Search patient logs…">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div className="flex gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-slate-200 text-slate-500 text-2xl font-bold">
            {patient.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900">{patient.name}</h1>
              <span className="rounded-md bg-accent px-2 py-1 text-xs font-semibold text-primary">Patient ID: #{patient.patientCode.split("-")[1]}</span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-4 w-4" /> South Wing, Room 402B</p>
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
              <span className="rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-success">↗ 94% Stability</span>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-3 h-48 items-end">
              {data.map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className={`w-full rounded-t-lg ${i === 2 ? "bg-orange-500" : "bg-primary"}`} style={{ height: `${v}%` }} />
                  <span className={`text-xs font-bold ${i === 2 ? "text-destructive" : "text-slate-500"}`}>{days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Medication Timeline</h3>
              <span className="text-sm text-slate-500">Today</span>
            </div>
            <div className="mt-5 space-y-5">
              {[
                { icon: CheckCircle2, color: "bg-success text-white", t: "Lisinopril 10mg", s: "Scheduled for 08:00 AM • Morning Dose", b: "Taken at 08:12 AM", bc: "bg-success/10 text-success" },
                { icon: XIcon, color: "bg-destructive text-white", t: "Atorvastatin 20mg", s: "Scheduled for 12:00 PM • Lunch Dose", b: "Missed at 01:00 PM", bc: "bg-destructive/10 text-destructive" },
                { icon: Clock, color: "bg-slate-200 text-slate-500", t: "Metformin 500mg", s: "Scheduled for 06:00 PM • Evening Dose", b: "Pending", bc: "bg-slate-200 text-slate-600" },
              ].map((r, i) => {
                const Icon = r.icon;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`grid h-8 w-8 place-items-center rounded-full ${r.color}`}><Icon className="h-4 w-4" /></div>
                    <div className="flex-1">
                      <p className="font-semibold">{r.t}</p>
                      <p className="text-xs text-slate-500">{r.s}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.bc}`}>{r.b}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-base p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-destructive"><AlertTriangle className="h-5 w-5" /> Critical Alerts</h3>
            <div className="mt-4 space-y-3">
              {alerts.slice(0, 2).map((a) => (
                <div key={a.id} className="rounded-lg bg-destructive/5 p-3">
                  <div className="flex items-center justify-between"><p className="font-bold text-destructive text-sm">{a.title}</p><span className="text-xs text-slate-500">2h ago</span></div>
                  <p className="mt-1 text-xs text-slate-600">{a.message.slice(0, 100)}…</p>
                </div>
              ))}
            </div>
            <button className="mt-3 w-full text-center text-sm font-semibold text-primary">View All Alert History</button>
          </div>

          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Clinical Notes</h3>
              <button onClick={() => setOpen(true)} className="grid h-7 w-7 place-items-center rounded-full text-primary hover:bg-accent"><Plus className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 space-y-4">
              {patientNotes.map((n) => (
                <div key={n.id} className="border-l-2 border-primary/40 pl-3">
                  <div className="flex items-center justify-between"><p className="text-sm font-semibold">{n.authorName}</p><span className="text-xs text-slate-400">Today, 09:15 AM</span></div>
                  <p className="mt-1 text-sm italic text-slate-600">"{n.text}"</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase text-slate-400">Quick Note</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Type your observation here…" className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <button onClick={() => { if (text.trim()) { addNote({ id: `n-${Date.now()}`, patientId: patient.id, authorName: "You", authorRole: "Caregiver", text, createdAt: new Date().toISOString() }); setText(""); toast.success("Note saved"); } }} className="mt-3 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">Save Note</button>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Progress Note">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Observation, vitals, or recommendation…" />
        <button onClick={() => { if (text.trim()) { addNote({ id: `n-${Date.now()}`, patientId: patient.id, authorName: "You", authorRole: "Caregiver", text, createdAt: new Date().toISOString() }); setText(""); setOpen(false); toast.success("Note added"); } }} className="mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground">Save</button>
      </Modal>
    </AppLayout>
  );
}
