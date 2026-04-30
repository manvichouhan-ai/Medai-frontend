import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useData } from "@/store/data";
import { AlertTriangle, FlaskConical, Pill, HeadphonesIcon, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

const ICONS: any = { "missed-dose": AlertTriangle, refill: Pill, lab: FlaskConical, system: AlertTriangle, adherence: TrendingUp };
const SEV: any = {
  critical: { label: "CRITICAL SEVERITY", text: "text-destructive", border: "border-l-destructive", bg: "bg-destructive/10" },
  warning: { label: "REFILL WARNING", text: "text-warning", border: "border-l-warning", bg: "bg-warning/10" },
  info: { label: "HEALTH RECORD", text: "text-info", border: "border-l-info", bg: "bg-info/10" },
  success: { label: "GOOD NEWS", text: "text-success", border: "border-l-success", bg: "bg-success/10" },
};

export default function Alerts() {
  const { alerts, acknowledgeAlert } = useData();
  const [filter, setFilter] = useState<"all" | "unread" | "high">("all");
  const filtered = alerts.filter((a) => filter === "all" ? true : filter === "unread" ? !a.read : a.severity === "critical");

  return (
    <AppLayout title="Alerts">
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Alerts Inbox</h2>
          <p className="text-sm text-slate-500">Manage your health notifications and adherence updates.</p>
        </div>
        <div className="flex gap-2">
          {(["all", "unread", "high"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === f ? "bg-primary text-primary-foreground" : "border border-slate-200 bg-white text-slate-600"}`}>
              {f === "all" ? "All Alerts" : f === "unread" ? "Unread" : "Severity: High"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((a) => {
          const Icon = ICONS[a.category] ?? AlertTriangle;
          const s = SEV[a.severity];
          return (
            <div key={a.id} className={`card-base border-l-4 ${s.border} ${!a.read ? "bg-white" : "bg-white/60"} p-5`}>
              <div className="flex gap-4">
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${s.bg} ${s.text}`}><Icon className="h-5 w-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-xs font-bold uppercase tracking-wider ${s.text}`}>{s.label}</p>
                      <h4 className="mt-1 text-lg font-bold text-slate-900">{a.title}</h4>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm text-slate-500">{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</span>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${a.read ? "bg-slate-100 text-slate-500" : "bg-destructive/10 text-destructive"}`}>● {a.read ? "Read" : "Unread"}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{a.message}</p>
                  <div className="mt-4 flex gap-3">
                    <button onClick={() => { acknowledgeAlert(a.id); toast.success("Acknowledged"); }} className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-glow">
                      {a.category === "lab" ? "View Results" : a.category === "refill" ? "Request Refill" : "Acknowledge"}
                    </button>
                    <button className="rounded-lg border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700">{a.category === "refill" ? "Find Pharmacy" : "Details"}</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card-base bg-gradient-to-br from-primary to-primary-glow p-6 text-white">
          <h3 className="text-xl font-bold">Adherence Analysis</h3>
          <p className="mt-2 text-sm text-white/85">Your alert frequency for missed doses has decreased by 14% this week. Keep up the great routine!</p>
          <button className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-primary">View detailed trends</button>
        </div>
        <div className="card-base p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-100"><HeadphonesIcon className="h-6 w-6" /></div>
          <h3 className="mt-3 font-bold">Need help?</h3>
          <p className="mt-1 text-sm text-slate-500">Chat with our 24/7 care support team about your alerts.</p>
          <button className="mt-3 text-sm font-semibold text-primary">Start Consultation →</button>
        </div>
      </div>
    </AppLayout>
  );
}
