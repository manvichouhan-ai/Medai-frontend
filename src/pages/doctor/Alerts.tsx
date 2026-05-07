import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader, FilterChip, EmptyState } from "@/features/shared/ui";
import { AlertCard } from "@/features/alerts/components/AlertCard";
import { mockAlerts } from "@/features/shared/mock/patients";
import { BellOff } from "lucide-react";
import { toast } from "sonner";

type Tab = "all" | "active" | "resolved";
type Sev = "all" | "critical" | "high" | "medium" | "low";

export default function DoctorAlerts() {
  const [tab, setTab] = useState<Tab>("active");
  const [sev, setSev] = useState<Sev>("all");
  const [alerts, setAlerts] = useState(mockAlerts);

  const list = useMemo(() => {
    return alerts.filter((a) => {
      if (tab !== "all" && a.status !== tab) return false;
      if (sev !== "all" && a.severity !== sev) return false;
      return true;
    });
  }, [alerts, tab, sev]);

  const update = (id: string, status: "resolved" | "escalated") => {
    setAlerts((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(status === "resolved" ? "Alert resolved" : "Escalated to caregiver");
  };

  return (
    <AppLayout title="Alerts">
      <PageHeader title="Adherence Alerts" subtitle="Centralized alert management for your patient panel" />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
          {(["active", "resolved", "all"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${tab === t ? "bg-primary text-primary-foreground" : "text-slate-500"}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", "critical", "high", "medium", "low"] as Sev[]).map((s) => (
            <FilterChip key={s} active={sev === s} onClick={() => setSev(s)}>
              {s === "all" ? "All severity" : s.charAt(0).toUpperCase() + s.slice(1)}
            </FilterChip>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={BellOff} title="No alerts" description="You're all caught up." />
      ) : (
        <div className="space-y-4">
          {list.map((a) => (
            <AlertCard
              key={a.id}
              alert={a}
              patientPath="/doctor/patients"
              onResolve={() => update(a.id, "resolved")}
              onEscalate={() => update(a.id, "escalated")}
              onContact={() => toast.success(`Reminder sent to ${a.patientName}`)}
            />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
