import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pill, Plus } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useMedications } from "@/hooks/queries";
import { MedicationCard } from "@/components/patient/MedicationCard";
import { AddMedicationModal } from "@/components/patient/AddMedicationModal";
import { EmptyState } from "@/components/common/EmptyState";

export default function Medications() {
  const { data: meds = [], isLoading, isError, error } = useMedications();
  const [open, setOpen] = useState(false);
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    if (params.get("add") === "1") {
      setOpen(true);
      params.delete("add");
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  return (
    <AppLayout title="Medications" search="Search medications…">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Manage your prescriptions</h2>
          <p className="text-sm text-slate-500">All your active medications and supplements</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="hidden md:inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-glow"
        >
          <Plus className="h-4 w-4" /> New Prescription
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading medications…</p>
      ) : isError ? (
        <p className="text-sm text-destructive">{(error as Error)?.message}</p>
      ) : meds.length === 0 ? (
        <EmptyState
          icon={<Pill className="h-6 w-6" />}
          title="No medications added yet"
          description="Track schedules, get reminders, and visualize your adherence over time."
          action={
            <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
              <Plus className="h-4 w-4" /> Add Medication
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {meds.map((m) => (
            <MedicationCard key={(m as any)._id ?? m.id} med={m} />
          ))}
        </div>
      )}

      <AddMedicationModal open={open} onClose={() => setOpen(false)} />
    </AppLayout>
  );
}
