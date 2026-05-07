import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader, FilterChip, SearchInput, EmptyState } from "@/features/shared/ui";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { mockPatients } from "@/features/shared/mock/patients";
import { Users } from "lucide-react";
import { toast } from "sonner";

type RiskFilter = "all" | "high" | "medium" | "low";

export default function DoctorPatients() {
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState<RiskFilter>("all");
  const [adhFilter, setAdhFilter] = useState<"all" | "lt70" | "70-85" | "gt85">("all");

  const list = useMemo(() => {
    return mockPatients.filter((p) => {
      if (q && !p.fullName.toLowerCase().includes(q.toLowerCase())) return false;
      if (risk !== "all" && p.riskLevel !== risk) return false;
      if (adhFilter === "lt70" && p.adherenceRate >= 70) return false;
      if (adhFilter === "70-85" && (p.adherenceRate < 70 || p.adherenceRate > 85)) return false;
      if (adhFilter === "gt85" && p.adherenceRate <= 85) return false;
      return true;
    });
  }, [q, risk, adhFilter]);

  return (
    <AppLayout title="Patients">
      <PageHeader
        title="My Patients"
        subtitle={`${mockPatients.length} monitored patients · ${mockPatients.filter((p) => p.riskLevel === "high").length} high-risk`}
      />

      <div className="card-base mb-6 flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-[200px] flex-1"><SearchInput value={q} onChange={setQ} placeholder="Search patient name…" /></div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={risk === "all"} onClick={() => setRisk("all")}>All risk</FilterChip>
          <FilterChip active={risk === "high"} onClick={() => setRisk("high")}>High</FilterChip>
          <FilterChip active={risk === "medium"} onClick={() => setRisk("medium")}>Medium</FilterChip>
          <FilterChip active={risk === "low"} onClick={() => setRisk("low")}>Low</FilterChip>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={adhFilter === "all"} onClick={() => setAdhFilter("all")}>All adherence</FilterChip>
          <FilterChip active={adhFilter === "lt70"} onClick={() => setAdhFilter("lt70")}>&lt; 70%</FilterChip>
          <FilterChip active={adhFilter === "70-85"} onClick={() => setAdhFilter("70-85")}>70–85%</FilterChip>
          <FilterChip active={adhFilter === "gt85"} onClick={() => setAdhFilter("gt85")}>&gt; 85%</FilterChip>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Users} title="No patients match your filters" description="Try clearing search or filter chips." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <PatientCard
              key={p.id}
              patient={p}
              basePath="/doctor/patients"
              onContact={() => toast.success(`Reminder sent to ${p.fullName}`)}
              onNotify={() => toast.success(`${p.caregiver} notified`)}
            />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
