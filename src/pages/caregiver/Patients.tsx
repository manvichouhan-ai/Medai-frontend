import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader, FilterChip, SearchInput, EmptyState } from "@/features/shared/ui";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { usePatients, useTodayDoses } from "@/hooks/queries";
import { Users } from "lucide-react";
import { toast } from "sonner";
import type { TodayMedicationDose } from "@/types";

export default function CaregiverPatients() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "needs_help" | "stable">("all");

  const { data: patients = [], isLoading: patientsLoading, error: patientsError } = usePatients();
  const { data: dosesData = [], isLoading: dosesLoading, error: dosesError } = useTodayDoses();

  // Transform today's doses data to match expected structure
  const doses = dosesData.flatMap((item: TodayMedicationDose) => 
    item.scheduledDoses.map((dose, index) => ({
      id: `${item.medication.id}-${index}`,
      patientId: "", // Will be populated if medication has patientId
      medicationId: item.medication.id,
      medicationName: item.medication.name,
      dosage: item.medication.dosage,
      scheduledAt: dose.time,
      status: dose.taken ? "taken" : "pending",
      takenAt: dose.taken ? dose.time : undefined,
      assistedBy: undefined,
    }))
  );

  const enriched = patients.map((p) => {
    const ds = doses.filter((d) => d.patientId === p.id);
    return {
      ...p,
      // Add missing MockPatient properties with default values
      age: 65, // Default age
      email: p.email || "patient@example.com", // Required property
      phone: p.phone || "+1 (555) 000-0000", // Required property
      avatarColor: "bg-slate-100 text-slate-700", // Default avatar color
      riskLevel: p.adherenceRate < 60 ? "high" : p.adherenceRate < 80 ? "medium" : "low" as "low" | "medium" | "high",
      riskScore: 100 - p.adherenceRate, // Simple risk calculation
      activeMedications: ds.length,
      missedThisWeek: ds.filter((d) => d.status === "missed").length,
      caregiver: "You", // Will be updated with actual caregiver name
      doctor: "Dr. Patel", // Default doctor
      nextDoseAt: ds.find((d) => d.status === "pending") ? 
        new Date(ds.find((d) => d.status === "pending")!.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A",
      nextMedication: ds.find((d) => d.status === "pending")?.medicationName || "N/A",
      lastActiveISO: p.lastActive || new Date().toISOString(),
      conditions: [], // Empty array for now
      emergencyContact: "N/A",
      // Add our computed properties
      doneToday: ds.filter((d) => d.status === "taken").length,
      pendingToday: ds.filter((d) => d.status === "pending").length,
      hasEmergency: p.adherenceRate < 60, // Consider low adherence as emergency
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

  if (patientsLoading || dosesLoading) {
    return (
      <AppLayout title="My Patients">
        <PageHeader title="Assigned Patients" subtitle="Loading patients..." />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-slate-500">Loading patient data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (patientsError || dosesError) {
    return (
      <AppLayout title="My Patients">
        <PageHeader title="Assigned Patients" subtitle="Error loading data" />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-sm text-destructive mb-2">Failed to load patient data</p>
            <p className="text-xs text-slate-500">Please try refreshing the page</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="My Patients">
      <PageHeader title="Assigned Patients" subtitle={`${patients.length} patients in your care`} />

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
