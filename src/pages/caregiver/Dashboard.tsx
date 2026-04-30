import { Link } from "react-router-dom";
import { Users, AlertTriangle, BarChart3, CheckCheck, MessageSquare, Clock } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { MOCK_PATIENTS } from "@/mock";
import { useData } from "@/store/data";
import { formatDistanceToNow } from "date-fns";

const RISK = {
  high: { border: "border-l-destructive", badge: "bg-destructive/10 text-destructive", label: "HIGH RISK" },
  medium: { border: "border-l-warning", badge: "bg-warning/10 text-warning", label: "WARNING" },
  low: { border: "border-l-success", badge: "bg-success/10 text-success", label: "STABLE" },
} as const;

export default function CaregiverDashboard() {
  const alerts = useData((s) => s.alerts);
  const unread = alerts.filter((a) => !a.read).length;
  return (
    <AppLayout title="Patient Overview" search="Search patients…">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total Patients" value={MOCK_PATIENTS.length} sub="2 new this month" icon={<Users className="h-5 w-5" />} tone="info" />
        <Stat label="Critical Alerts" value={String(unread).padStart(2, "0")} sub="Immediate action required" icon={<AlertTriangle className="h-5 w-5" />} tone="destructive" />
        <Stat label="Avg Adherence" value="84%" sub="Target: 90%" icon={<BarChart3 className="h-5 w-5" />} tone="info" />
        <Stat label="Doses Logged" value="142" sub="Today so far" icon={<CheckCheck className="h-5 w-5" />} tone="success" />
      </div>

      <div className="mt-8 mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Patient Care Grid</h2>
        <div className="flex gap-2">
          <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">Sort by Risk</button>
          <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">Filter</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MOCK_PATIENTS.map((p) => {
          const r = RISK[p.riskLevel];
          return (
            <div key={p.id} className={`card-base border-l-4 ${r.border} p-5`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-200 text-slate-500 font-semibold">
                    {p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">ID: {p.patientCode}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${r.badge}`}>{r.label}</span>
              </div>
              <div className="mt-5 flex justify-between text-sm">
                <div>
                  <p className="text-xs text-slate-500">Adherence</p>
                  <p className={`text-2xl font-bold ${p.adherence < 70 ? "text-destructive" : p.adherence < 85 ? "text-warning" : "text-success"}`}>{p.adherence}%</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Last Dose</p>
                  <p className="text-base font-bold text-slate-900">{formatDistanceToNow(new Date(p.lastDoseAt), { addSuffix: false })} ago</p>
                </div>
              </div>
              {p.note && (
                <div className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-xs ${p.riskLevel === "low" ? "bg-success/10 text-success" : p.riskLevel === "medium" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>{p.note}</span>
                </div>
              )}
              <div className="mt-4 flex gap-2">
                <Link to={`/caregiver/patients/${p.id}`} className="flex-1 rounded-lg bg-primary py-2.5 text-center text-sm font-semibold text-primary-foreground hover:bg-primary-glow">Details</Link>
                <button className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"><MessageSquare className="h-4 w-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}

function Stat({ label, value, sub, icon, tone }: any) {
  const tones: any = { info: "bg-info/10 text-info", destructive: "bg-destructive/10 text-destructive", success: "bg-success/10 text-success", warning: "bg-warning/10 text-warning" };
  return (
    <div className="card-base p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <div className={`grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}>{icon}</div>
      </div>
      <p className={`mt-3 text-3xl font-bold ${tone === "destructive" ? "text-destructive" : "text-slate-900"}`}>{value}</p>
      <p className={`mt-1 text-xs ${tone === "destructive" ? "text-destructive" : "text-slate-500"}`}>{sub}</p>
    </div>
  );
}
