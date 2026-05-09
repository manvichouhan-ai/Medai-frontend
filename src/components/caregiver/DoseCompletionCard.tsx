import { useState } from "react";
import { CheckCircle2, Clock, Pill, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useTakeDose } from "@/hooks/queries";
import { useAuth } from "@/context/AuthContext";
import type { DoseLog } from "@/types";

interface Props {
  dose: DoseLog;
}

export function DoseCompletionCard({ dose }: Props) {
  const { user } = useAuth();
  const take = useTakeDose();
  const [done, setDone] = useState(dose.status === "taken" || dose.status === "delayed");
  const [completedAt, setCompletedAt] = useState<string | undefined>(dose.takenAt);

  const id = (dose as any)._id ?? dose.id ?? "";
  const med = typeof dose.medicationId === "object" ? dose.medicationId : null;
  const name = med?.name ?? "Medication";
  const dosage = med?.dosage ?? "";

  const handleTake = async () => {
    try {
      await take.mutateAsync({ id, notes: `Marked taken by ${user?.fullName || "caregiver"}` });
      const now = new Date().toISOString();
      setDone(true);
      setCompletedAt(now);
      toast.success("Dose marked as taken");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to mark dose");
    }
  };

  return (
    <div className={`flex items-center gap-4 rounded-xl border p-4 transition ${done ? "border-success/30 bg-success/5" : "border-slate-200 bg-white"}`}>
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${done ? "bg-success text-white" : "bg-accent text-primary"}`}>
        {done ? <CheckCircle2 className="h-5 w-5" /> : <Pill className="h-5 w-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{name} <span className="text-slate-500">{dosage}</span></p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3 w-3" /> Scheduled {format(new Date(dose.scheduledTime), "hh:mm a")}
        </p>
        {done && completedAt && (
          <p className="mt-0.5 text-xs text-success">
            ✓ Marked by {user?.fullName || "caregiver"} at {format(new Date(completedAt), "hh:mm a")}
          </p>
        )}
      </div>
      <button
        onClick={handleTake}
        disabled={done || take.isPending}
        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
          done ? "bg-success/20 text-success cursor-not-allowed" : "bg-primary text-primary-foreground hover:bg-primary-glow"
        }`}
      >
        {done ? "Completed" : take.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Mark Dose Taken"}
      </button>
    </div>
  );
}