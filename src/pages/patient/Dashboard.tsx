import { CheckCircle2, Flame, Clock, AlertTriangle, Plus, Bell } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/patient/StatCard";
import { AIInsightCard } from "@/components/patient/AIInsightCard";
import { MedicationCard } from "@/components/patient/MedicationCard";
import { useData } from "@/store/data";
import { Link } from "react-router-dom";
import { format, isToday } from "date-fns";

export default function PatientDashboard() {
  const { medications, doseLogs } = useData();
  const todayLogs = doseLogs.filter((l) => isToday(new Date(l.scheduledFor)));

  const upcoming = todayLogs
    .filter((l) => l.status === "upcoming" || l.status === "pending")
    .sort((a, b) => +new Date(a.scheduledFor) - +new Date(b.scheduledFor));
  const next = upcoming[0];
  const nextMed = next ? medications.find((m) => m.id === next.medicationId) : null;

  return (
    <AppLayout title="Overview">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Adherence Score"
          value="94%"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconBg="bg-success/10"
          iconColor="text-success"
          pill={{ label: "+2% this week", tone: "success" }}
          bar={94}
        />
        <StatCard
          label="Current Streak"
          value="12 Days"
          icon={<Flame className="h-5 w-5" />}
          iconBg="bg-warning/10"
          iconColor="text-warning"
          subline="Personal record is 24 days!"
        />
        <StatCard
          label="Next Dose"
          value={next ? format(new Date(next.scheduledFor), "hh:mm a") : "—"}
          icon={<Clock className="h-5 w-5" />}
          highlight
          pill={{ label: "Upcoming", tone: "success" }}
          subline={nextMed ? `${nextMed.name}, ${nextMed.dosage}` : undefined}
        />
        <StatCard
          label="Missed Doses"
          value={todayLogs.filter((l) => l.status === "missed").length || 1}
          icon={<AlertTriangle className="h-5 w-5" />}
          iconBg="bg-destructive/10"
          iconColor="text-destructive"
          subline={<span className="text-destructive">Missed yesterday at 9:00 PM</span>}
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
              {medications.slice(0, 2).map((m) => (
                <MedicationCard key={m.id} med={m} />
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="card-base p-6">
            <h3 className="text-lg font-bold text-slate-900">Today's Timeline</h3>
            <div className="mt-5 space-y-5">
              {todayLogs.slice(0, 4).map((log, i) => {
                const med = medications.find((m) => m.id === log.medicationId);
                if (!med) return null;
                const time = format(new Date(log.scheduledFor), "hh:mm a");
                const status = log.status;
                const dot =
                  status === "taken"
                    ? "bg-success text-white"
                    : status === "missed"
                    ? "bg-destructive text-white"
                    : "bg-slate-100 text-slate-400";
                return (
                  <div key={log.id} className="relative flex gap-3">
                    {i < todayLogs.slice(0, 4).length - 1 && (
                      <span className="absolute left-3 top-7 h-full w-px bg-slate-200" />
                    )}
                    <div className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${dot} relative z-10`}>
                      {status === "taken" && <CheckCircle2 className="h-4 w-4" />}
                      {status !== "taken" && <Clock className="h-3 w-3" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">{time}</p>
                      <p className="text-sm text-slate-700">{med.name} taken</p>
                      <span
                        className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          status === "taken"
                            ? "bg-success/10 text-success"
                            : status === "missed"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-info/10 text-info"
                        }`}
                      >
                        {status === "taken" ? "ON TIME" : status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                );
              })}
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
                    <p className="text-xs text-slate-500">Alert 15 mins before</p>
                  </div>
                  <Toggle on />
                </div>
              </div>
              <div className="rounded-xl bg-page p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Family Alerts</p>
                    <p className="text-xs text-slate-500">Notify caregiver if missed</p>
                  </div>
                  <button className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-glow">
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <Link
                to="/patient/settings"
                className="block w-full rounded-lg border-2 border-primary py-2.5 text-center text-sm font-semibold text-primary hover:bg-accent"
              >
                Manage All
              </Link>
            </div>
          </div>

          <div className="card-base overflow-hidden">
            <div className="aspect-[16/10] bg-gradient-to-br from-amber-100 via-orange-200 to-amber-300" />
            <div className="p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Weekly Tip</p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                Stay hydrated for better absorption.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Toggle({ on }: { on?: boolean }) {
  return (
    <span
      className={`relative inline-block h-6 w-11 rounded-full transition ${
        on ? "bg-primary" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </span>
  );
}
