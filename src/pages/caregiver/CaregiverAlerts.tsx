import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader, FilterChip, EmptyState } from "@/features/shared/ui";
import { AlertCard } from "@/features/alerts/components/AlertCard";
import { mockAlerts } from "@/features/shared/mock/patients";
import { BellOff } from "lucide-react";
import { toast } from "sonner";

type Tab = "all" | "active" | "resolved" | "escalated";

export default function CaregiverAlerts() {
  const [tab, setTab] = useState<Tab>("active");
  const [alerts, setAlerts] = useState(mockAlerts);

  const list = useMemo(() => alerts.filter((a) => (tab === "all" ? true : a.status === tab)), [alerts, tab]);

  const update = (id: string, status: "resolved" | "escalated") => {
    setAlerts((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(status === "resolved" ? "Alert resolved" : "Escalated to doctor");
  };

  return (
    <AppLayout title="Alerts">
      <PageHeader title="Care Alerts" subtitle="Missed medications, escalations, and doctor messages" />

      <div className="mb-4 flex flex-wrap gap-2">
        {(["active", "escalated", "resolved", "all"] as Tab[]).map((t) => (
          <FilterChip key={t} active={tab === t} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </FilterChip>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={BellOff} title="No alerts" description="You're all caught up." />
      ) : (
        <div className="space-y-4">
          {list.map((a) => (
            <AlertCard
              key={a.id}
              alert={a}
              patientPath="/caregiver/patients"
              onResolve={() => update(a.id, "resolved")}
              onEscalate={() => update(a.id, "escalated")}
              onContact={() => toast.success(`Calling ${a.patientName}…`)}
            />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
