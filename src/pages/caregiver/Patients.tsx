import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader, FilterChip, SearchInput, EmptyState } from "@/features/shared/ui";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { mockPatients, mockTodayDoses } from "@/features/shared/mock/patients";
import { Users } from "lucide-react";
import { toast } from "sonner";

export default function CaregiverPatients() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "needs_help" | "stable">("all");

  const enriched = mockPatients.map((p) => {
    const ds = mockTodayDoses.filter((d) => d.patientId === p.id);
    return {
      ...p,
      doneToday: ds.filter((d) => d.status === "taken").length,
      pendingToday: ds.filter((d) => d.status === "pending").length,
      hasEmergency: p.riskLevel === "high",
    };
  });

  const list = useMemo(
    () =>
      enriched.filter((p) => {
        if (q && !p.fullName.toLowerCase().includes(q.toLowerCase())) return false;
        if (filter === "needs_help" && p.adherenceRate >= 80) return false;
        if (filter === "stable" && p.adherenceRate < 80) return false;
        return true;
      }),
    [enriched, q, filter]
  );

  return (
    <AppLayout title="My Patients">
      <PageHeader title="Assigned Patients" subtitle={`${mockPatients.length} patients in your care`} />

      <div className="card-base mb-6 flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-[200px] flex-1"><SearchInput value={q} onChange={setQ} placeholder="Search patient…" /></div>
        <div className="flex gap-2">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>All</FilterChip>
          <FilterChip active={filter === "needs_help"} onClick={() => setFilter("needs_help")}>Needs help</FilterChip>
          <FilterChip active={filter === "stable"} onClick={() => setFilter("stable")}>Stable</FilterChip>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Users} title="No patients found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="space-y-2">
              <PatientCard
                patient={p}
                basePath="/caregiver/patients"
                onContact={() => toast.success(`Calling ${p.fullName}`)}
                onNotify={() => toast.success("Doctor notified")}
              />
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 text-xs text-slate-500 shadow-sm">
                <span>Today: {p.doneToday} done · {p.pendingToday} pending</span>
                {p.hasEmergency && <span className="font-bold text-destructive">⚠ Emergency flag</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
