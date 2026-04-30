import { useState } from "react";
import { Search, Download, FileSpreadsheet } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { MOCK_PATIENTS } from "@/mock";
import { toast } from "sonner";

const RISK: any = {
  low: "bg-success/10 text-success",
  medium: "bg-warning/10 text-warning",
  high: "bg-destructive/10 text-destructive",
};

export default function DoctorReport() {
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState<"all" | "low" | "medium" | "high">("all");
  const rows = MOCK_PATIENTS.filter((p) => (risk === "all" || p.riskLevel === risk) && p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <AppLayout title="Clinical Reports">
      <div className="mb-6 flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Patient Adherence Report</h2>
          <p className="text-sm text-slate-500">7-day adherence summary across your panel</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => toast.success("PDF exported")} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-glow"><Download className="h-4 w-4" /> Export PDF</button>
          <button onClick={() => toast.success("CSV exported")} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><FileSpreadsheet className="h-4 w-4" /> Export CSV</button>
        </div>
      </div>

      <div className="card-base overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 p-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients…" className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
          <select value={risk} onChange={(e) => setRisk(e.target.value as any)} className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm">
            <option value="all">All Risk</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr><th className="text-left px-6 py-3">Patient</th><th className="text-left px-6 py-3">ID</th><th className="text-right px-6 py-3">7-Day Adherence</th><th className="text-right px-6 py-3">Missed Doses</th><th className="text-center px-6 py-3">Risk</th></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-6 py-4 font-semibold text-slate-900">{p.name}</td>
                <td className="px-6 py-4 text-slate-500">{p.patientCode}</td>
                <td className="px-6 py-4 text-right font-bold">{p.adherence}%</td>
                <td className="px-6 py-4 text-right">{Math.max(0, Math.round((100 - p.adherence) / 5))}</td>
                <td className="px-6 py-4 text-center"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase ${RISK[p.riskLevel]}`}>{p.riskLevel}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppLayout>
  );
}
