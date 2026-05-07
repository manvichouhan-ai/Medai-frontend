import { Link, useParams } from "react-router-dom";
import { ChevronRight, Pencil, CheckCircle2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useMedication,
  useDoseLogs,
  useDeleteMedication,
} from "@/hooks/queries";
import { safeFormat } from "@/lib/date";
import { BarChart, Bar, ResponsiveContainer, XAxis, Cell } from "recharts";
import { calcAdherence } from "@/utils/adherence";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function MedicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: med, isLoading } = useMedication(id);
  const { data: logs = [] } = useDoseLogs({ medicationId: id });
  const remove = useDeleteMedication();

  if (isLoading)
    return (
      <AppLayout title="Loading">
        <p>Loading…</p>
      </AppLayout>
    );
  if (!med)
    return (
      <AppLayout title="Not Found">
        <p>Medication not found.</p>
      </AppLayout>
    );

  const recent = [...logs]
    .sort((a, b) => +new Date(b.scheduledTime) - +new Date(a.scheduledTime))
    .slice(0, 15);
  const chartData = recent
    .slice(0, 15)
    .reverse()
    .map((l, i) => {
      const v =
        l.status === "missed"
          ? 25
          : l.status === "skipped"
            ? 50
            : l.status === "delayed"
              ? 75
              : 95;
      return { day: i, value: v, status: l.status };
    });
  const pct = calcAdherence(logs);

  const handleDelete = async () => {
    if (!confirm("Delete this medication?")) return;
    try {
      await remove.mutateAsync((med as any)._id ?? med.id);
      toast.success("Deleted");
      navigate("/patient/medications");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed");
    }
  };

  return (
    <AppLayout title={med?.name ?? "Medication"} search="Search medications…">
      <nav className="mb-2 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/patient/medications" className="hover:text-primary">
          Medications
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-primary">{med.name}</span>
      </nav>

      <div className="mb-6 flex items-end justify-between">
        <h1 className="text-4xl font-bold text-slate-900">
          {med.name} {med.dosage}
        </h1>
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" /> Delete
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
                    <p className="text-slate-500">Times</p>
                    <p className="text-lg font-bold">
                      {med.frequency?.times?.join(", ") || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Days</p>
                    <p className="text-lg font-bold capitalize">
                      {med.frequency?.days?.join(", ") || "—"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900">
                  Instructions
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {med.instructions || "—"}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold uppercase text-success">
                    {med.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                    Started {safeFormat(med.startDate, "MMM d, yyyy")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold">Adherence Analytics</h3>
                <p className="text-sm text-slate-500">Recent dose history</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-primary">{pct}%</p>
                <p className="text-sm font-semibold text-primary">
                  {pct >= 90 ? "Excellent" : pct >= 75 ? "Good" : "Needs work"}
                </p>
              </div>
            </div>
            <div className="mt-6 h-48">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <XAxis dataKey="day" hide />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((d, i) => (
                      <Cell
                        key={i}
                        fill={
                          d.status === "missed"
                            ? "hsl(var(--destructive) / 0.7)"
                            : d.status === "skipped"
                              ? "hsl(var(--warning) / 0.7)"
                              : "hsl(var(--primary))"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Recent Logs</h3>
            </div>
            <div className="mt-4 space-y-4">
              {recent.slice(0, 6).map((l) => (
                <div key={(l as any)._id ?? l.id ?? Math.random()} className="flex items-start gap-3">
                  <div
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${l.status === "missed" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}
                  >
                    {l.status === "missed" ? (
                      "✕"
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 text-sm">
                    <p
                      className={`font-semibold ${l.status === "missed" ? "text-destructive" : "text-slate-900"}`}
                    >
                      {l.status === "missed"
                        ? "Missed Dose"
                        : l.status === "skipped"
                          ? "Skipped"
                          : l.status === "delayed"
                            ? `Late by ${l.delayMinutes ?? 0}m`
                            : "Taken on time"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {safeFormat(l.scheduledTime, "EEEE, MMM d • hh:mm a")}
                    </p>
                  </div>
                </div>
              ))}
              {recent.length === 0 && (
                <p className="text-xs text-slate-500">No logs yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
