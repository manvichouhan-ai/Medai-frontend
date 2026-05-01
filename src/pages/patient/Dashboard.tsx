import { CheckCircle2, Flame, Clock, AlertTriangle, Plus, Bell } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/patient/StatCard";
import { AIInsightCard } from "@/components/patient/AIInsightCard";
import { MedicationCard } from "@/components/patient/MedicationCard";
import { useMedications, useTodayDoses, useAdherenceSummary, useDoseLogs } from "@/hooks/queries";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { calcStreak } from "@/utils/adherence";

export default function PatientDashboard() {
  const { data: meds = [] } = useMedications();
  const { data: today = [] } = useTodayDoses();
  const { data: summary } = useAdherenceSummary("week");
  const { data: logs = [] } = useDoseLogs();

  // Flatten today's scheduled doses
  const flat = today.flatMap((m) =>
    m.scheduledDoses.map((d) => ({ ...d, medication: m.medication }))
  );
  const upcoming = flat.filter((d) => !d.taken);
  const next = upcoming[0];

  const adherenceRate = summary?.adherenceRate ?? 0;
  const streak = calcStreak(logs);
  const missedToday = logs.filter((l) => {
    const d = new Date(l.scheduledTime);
    const t = new Date();
    return l.status === "missed" && d.toDateString() === t.toDateString();
  }).length;

  return (
    <AppLayout title="Overview">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Adherence Score"
          value={`${adherenceRate}%`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconBg="bg-success/10"
          iconColor="text-success"
          pill={{ label: "This week", tone: "success" }}
          bar={adherenceRate}
        />
        <StatCard
          label="Current Streak"
          value={`${streak} Days`}
          icon={<Flame className="h-5 w-5" />}
          iconBg="bg-warning/10"
          iconColor="text-warning"
          subline="Keep it going!"
        />
        <StatCard
          label="Next Dose"
          value={next ? next.time : "—"}
          icon={<Clock className="h-5 w-5" />}
          highlight
          pill={{ label: "Upcoming", tone: "success" }}
          subline={next ? `${next.medication.name}` : undefined}
        />
        <StatCard
          label="Missed Doses"
          value={missedToday}
          icon={<AlertTriangle className="h-5 w-5" />}
          iconBg="bg-destructive/10"
          iconColor="text-destructive"
          subline={missedToday ? <span className="text-destructive">Action needed</span> : "All on track"}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <AIInsightCard />

          <div>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Active Medications</h2>
                <p className="text-sm text-slate-500">Your current prescriptions and supplements</p>
              </div>
              <Link to="/patient/medications" className="text-sm font-semibold text-primary hover:underline">
                See All →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {meds.slice(0, 2).map((m) => (
                <MedicationCard key={m.id} med={m} />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-base p-6">
            <h3 className="text-lg font-bold text-slate-900">Today's Timeline</h3>
            <div className="mt-5 space-y-5">
              {flat.slice(0, 4).map((d, i) => {
                const dot = d.taken ? "bg-success text-white" : "bg-slate-100 text-slate-400";
                return (
                  <div key={`${d.medication.id}-${d.time}-${i}`} className="relative flex gap-3">
                    {i < flat.slice(0, 4).length - 1 && (
                      <span className="absolute left-3 top-7 h-full w-px bg-slate-200" />
                    )}
                    <div className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${dot} relative z-10`}>
                      {d.taken ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-3 w-3" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">{d.time}</p>
                      <p className="text-sm text-slate-700">
                        {d.medication.name} {d.taken ? "taken" : "scheduled"}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          d.taken ? "bg-success/10 text-success" : "bg-info/10 text-info"
                        }`}
                      >
                        {d.taken ? "ON TIME" : "PENDING"}
                      </span>
                    </div>
                  </div>
                );
              })}
              {flat.length === 0 && <p className="text-sm text-slate-500">No doses today.</p>}
            </div>
          </div>

          <div className="card-base p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Bell className="h-5 w-5 text-primary" /> Reminders
              </h3>
            </div>
            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-page p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Push Notifications</p>
                    <p className="text-xs text-slate-500">Configure in settings</p>
                  </div>
                  <Link to="/patient/settings" className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-glow">
                    <Plus className="h-5 w-5" />
                  </Link>
                </div>
              </div>
              <Link to="/patient/settings" className="block w-full rounded-lg border-2 border-primary py-2.5 text-center text-sm font-semibold text-primary hover:bg-accent">
                Manage All
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
