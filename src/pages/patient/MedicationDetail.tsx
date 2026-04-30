import { Link, useParams } from "react-router-dom";
import { ChevronRight, Pencil, CheckCircle2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useData } from "@/store/data";
import { format } from "date-fns";
import { BarChart, Bar, ResponsiveContainer, XAxis, Cell } from "recharts";

export default function MedicationDetail() {
  const { id } = useParams();
  const { medications, doseLogs } = useData();
  const med = medications.find((m) => m.id === id);
  if (!med) return <AppLayout title="Not Found"><p>Medication not found.</p></AppLayout>;

  const logs = doseLogs.filter((l) => l.medicationId === med.id).slice(-15);
  const chartData = Array.from({ length: 15 }).map((_, i) => {
    const log = logs[i];
    const v = log?.status === "missed" ? 30 : log?.status === "skipped" ? 60 : 90 + Math.random() * 10;
    return { day: i, value: v, status: log?.status ?? "taken" };
  });

  return (
    <AppLayout title="MedAI" search="Search medications…">
      <nav className="mb-2 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/patient/medications" className="hover:text-primary">Medications</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-primary">{med.name}</span>
      </nav>

      <div className="mb-6 flex items-end justify-between">
        <h1 className="text-4xl font-bold text-slate-900">{med.name} {med.dosage}</h1>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">
            <CheckCircle2 className="h-4 w-4" /> Log Dose
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-base p-6">
            <div className="flex gap-6">
              <div className="h-32 w-32 shrink-0 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900" />
              <div className="flex-1">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Dosage</p>
                    <p className="text-lg font-bold">{med.dosage}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Frequency</p>
                    <p className="text-lg font-bold">{med.frequency}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Schedule</p>
                    <p className="text-lg font-bold">{med.times[0]}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900">Instructions</p>
                <p className="mt-1 text-sm text-slate-600">{med.instructions}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold uppercase text-success">{med.type}</span>
                  {med.tag && <span className="rounded-full bg-info/10 px-3 py-1 text-xs font-semibold uppercase text-info">{med.tag}</span>}
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">Refill in {med.daysLeft} Days</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold">Adherence Analytics</h3>
                <p className="text-sm text-slate-500">Past 30 days performance</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-primary">94%</p>
                <p className="text-sm font-semibold text-primary">Excellent</p>
              </div>
            </div>
            <div className="mt-6 h-48">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <XAxis dataKey="day" hide />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((d, i) => (
                      <Cell key={i} fill={d.status === "missed" ? "hsl(var(--destructive) / 0.5)" : i % 3 === 0 ? "hsl(var(--primary) / 0.5)" : "hsl(var(--primary))"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-between text-xs font-semibold uppercase text-slate-400">
              <span>Mar 15</span><span>Mar 22</span><span>Today</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Recent Logs</h3>
              <button className="text-sm font-semibold text-primary">View All</button>
            </div>
            <div className="mt-4 space-y-4">
              {logs.slice(-4).reverse().map((l) => (
                <div key={l.id} className="flex items-start gap-3">
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${l.status === "missed" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
                    {l.status === "missed" ? "✕" : <CheckCircle2 className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 text-sm">
                    <p className={`font-semibold ${l.status === "missed" ? "text-destructive" : "text-slate-900"}`}>
                      {l.status === "missed" ? "Missed Dose" : "Taken as scheduled"}
                    </p>
                    <p className="text-xs text-slate-500">{format(new Date(l.scheduledFor), "EEEE, MMM d • hh:mm a")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-5">
            <p className="text-sm font-bold text-warning">ⓘ Next Refill Reminder</p>
            <p className="mt-2 text-sm text-slate-600">
              Your current prescription ends in {med.daysLeft} days. Would you like to request a refill now?
            </p>
            <button className="mt-4 w-full rounded-lg border-2 border-primary py-2 text-sm font-semibold text-primary hover:bg-accent">
              Request Refill
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
