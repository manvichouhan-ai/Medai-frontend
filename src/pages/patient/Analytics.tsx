import { AppLayout } from "@/components/layout/AppLayout";
import { useData } from "@/store/data";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Flame, Trophy } from "lucide-react";

export default function Analytics() {
  const { medications } = useData();
  const trend = Array.from({ length: 30 }).map((_, i) => ({ day: i + 1, adherence: 70 + Math.round(Math.random() * 28) }));
  const heat = Array.from({ length: 12 * 7 }).map(() => Math.random());

  return (
    <AppLayout title="Analytics">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-base p-6 flex items-center gap-5">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-warning/10 text-warning"><Flame className="h-6 w-6" /></div>
          <div><p className="text-xs uppercase font-semibold text-slate-400">Current Streak</p><p className="text-3xl font-bold text-slate-900">12 days</p></div>
        </div>
        <div className="card-base p-6 flex items-center gap-5">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-success/10 text-success"><Trophy className="h-6 w-6" /></div>
          <div><p className="text-xs uppercase font-semibold text-slate-400">Longest Streak</p><p className="text-3xl font-bold text-slate-900">24 days</p></div>
        </div>
        <div className="card-base p-6">
          <p className="text-xs uppercase font-semibold text-slate-400">30-Day Adherence</p>
          <p className="text-3xl font-bold text-primary">93%</p>
          <p className="text-sm text-success mt-1">▲ 4% vs last month</p>
        </div>
      </div>

      <div className="mt-6 card-base p-6">
        <h3 className="text-lg font-bold text-slate-900">12-Week Heatmap</h3>
        <p className="text-sm text-slate-500">Each cell = a day. Greener = higher adherence.</p>
        <div className="mt-4 grid grid-cols-12 gap-1.5">
          {heat.map((v, i) => (
            <div key={i} className="aspect-square rounded" style={{ backgroundColor: `hsl(173 80% ${85 - v * 50}%)` }} />
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-base p-6">
          <h3 className="text-lg font-bold">Trend (30 days)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="adherence" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-base p-6">
          <h3 className="text-lg font-bold">Per Medication</h3>
          <table className="mt-4 w-full text-sm">
            <thead className="text-xs text-slate-500 uppercase">
              <tr><th className="text-left py-2">Name</th><th className="text-right">Total</th><th className="text-right">Taken</th><th className="text-right">Missed</th><th className="text-right">%</th></tr>
            </thead>
            <tbody>
              {medications.map((m) => {
                const total = 30 * m.times.length;
                const missed = Math.floor(Math.random() * 4);
                const taken = total - missed;
                return (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="py-3 font-medium">{m.name}</td>
                    <td className="text-right">{total}</td>
                    <td className="text-right text-success">{taken}</td>
                    <td className="text-right text-destructive">{missed}</td>
                    <td className="text-right font-bold text-primary">{Math.round((taken/total)*100)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
