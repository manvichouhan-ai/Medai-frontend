import { Users, BarChart3, Bell, AlertTriangle } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { MOCK_ACTIVITY } from "@/mock";

export default function AdminMetrics() {
  const data = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => ({ d, v: 70 + Math.round(Math.random() * 25) }));
  return (
    <AppLayout title="Platform Metrics">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Active Users", v: "1,284", i: Users, t: "info" },
          { l: "Platform Adherence", v: "87%", i: BarChart3, t: "success" },
          { l: "Alerts Today", v: "342", i: Bell, t: "warning" },
          { l: "High-Risk Patients", v: "27", i: AlertTriangle, t: "destructive" },
        ].map((s, i) => {
          const Icon = s.i;
          const tones: any = { info: "bg-info/10 text-info", success: "bg-success/10 text-success", warning: "bg-warning/10 text-warning", destructive: "bg-destructive/10 text-destructive" };
          return (
            <div key={i} className="card-base p-5">
              <div className="flex items-start justify-between">
                <p className="text-sm text-slate-600">{s.l}</p>
                <div className={`grid h-9 w-9 place-items-center rounded-lg ${tones[s.t]}`}><Icon className="h-5 w-5" /></div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{s.v}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card-base p-6">
          <h3 className="text-lg font-bold">Adherence by Day</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="d" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip />
                <Bar dataKey="v" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-base p-6">
          <h3 className="text-lg font-bold">Recent Activity</h3>
          <div className="mt-4 space-y-4">
            {MOCK_ACTIVITY.map((a) => (
              <div key={a.id} className="border-l-2 border-primary/40 pl-3">
                <p className="text-sm text-slate-700">{a.text}</p>
                <p className="text-xs text-slate-400">{a.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
