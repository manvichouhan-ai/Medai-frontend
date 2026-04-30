import { useState } from "react";
import { CheckCircle2, Clock, AlertTriangle, Pill, Lock, Sparkles, Pencil, Plus } from "lucide-react";
import { format, isToday } from "date-fns";
import { AppLayout } from "@/components/layout/AppLayout";
import { useData } from "@/store/data";
import { Modal } from "@/components/common/Modal";
import { toast } from "sonner";

const REASONS = ["Side Effects", "Forgot", "Illness", "Other"];

export default function Today() {
  const { medications, doseLogs, updateDose } = useData();
  const [tab, setTab] = useState<"Daily" | "Weekly">("Daily");
  const [skipping, setSkipping] = useState<string | null>(null);
  const [reason, setReason] = useState("Side Effects");
  const [note, setNote] = useState("");

  const todayLogs = doseLogs
    .filter((l) => isToday(new Date(l.scheduledFor)))
    .sort((a, b) => +new Date(a.scheduledFor) - +new Date(b.scheduledFor));

  const remaining = todayLogs.filter((l) => l.status === "upcoming" || l.status === "pending").length;

  const markTaken = (id: string) => {
    updateDose(id, { status: "taken", takenAt: new Date().toISOString() });
    toast.success("Dose logged");
  };

  const confirmSkip = () => {
    if (!skipping || !note.trim()) return;
    updateDose(skipping, { status: "skipped", note: `${reason}: ${note}` });
    toast.success("Dose skipped");
    setSkipping(null);
    setNote("");
  };

  return (
    <AppLayout title="Today's Timeline">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Today's Timeline</h2>
          <p className="mt-1 text-sm text-slate-500">
            {format(new Date(), "EEEE, MMM d")} • {remaining} Doses Remaining
          </p>
        </div>
        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
          {(["Daily", "Weekly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                tab === t ? "bg-primary text-primary-foreground" : "text-slate-500"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="relative space-y-4">
        {todayLogs.map((log, i) => {
          const med = medications.find((m) => m.id === log.medicationId);
          if (!med) return null;
          const time = format(new Date(log.scheduledFor), "hh:mm a");
          const isPending = log.status === "upcoming" || log.status === "pending";
          const isMissed = log.status === "missed";
          const isTaken = log.status === "taken";
          const isSkipped = log.status === "skipped";
          const isFuture = new Date(log.scheduledFor).getTime() > Date.now();
          const isDueNow =
            isPending && !isFuture &&
            Math.abs(Date.now() - +new Date(log.scheduledFor)) < 1000 * 60 * 90;

          return (
            <div key={log.id} className="relative flex items-start gap-4">
              {i < todayLogs.length - 1 && (
                <span className="absolute left-[18px] top-12 bottom-[-1rem] w-px bg-slate-200" />
              )}
              <div
                className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 ${
                  isTaken
                    ? "border-success bg-success text-white"
                    : isMissed
                    ? "border-destructive bg-destructive text-white"
                    : isDueNow
                    ? "border-primary bg-white text-primary"
                    : "border-slate-200 bg-white text-slate-300"
                }`}
              >
                {isTaken && <CheckCircle2 className="h-5 w-5" />}
                {isMissed && <AlertTriangle className="h-5 w-5" />}
                {isPending && !isMissed && <Clock className="h-4 w-4" />}
                {isSkipped && <Clock className="h-4 w-4" />}
              </div>

              <div
                className={`flex-1 rounded-xl border p-4 ${
                  isMissed
                    ? "border-destructive/30 bg-destructive/5"
                    : isDueNow
                    ? "border-2 border-primary bg-accent/30"
                    : isTaken
                    ? "border-slate-100 bg-white shadow-sm"
                    : "border-slate-100 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${
                      isMissed ? "bg-destructive/10 text-destructive" : "bg-accent text-primary"
                    }`}
                  >
                    <Pill className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isMissed ? "text-destructive" : isDueNow ? "text-primary" : "text-slate-400"
                      }`}
                    >
                      {time}{" "}
                      {isMissed && "• MISSED"}
                      {isDueNow && "• DUE NOW"}
                    </p>
                    <h4 className="mt-0.5 text-base font-bold text-slate-900">{med.name}</h4>
                    <p className="text-xs text-slate-500">
                      {med.dosage} {med.form} • {med.tag ?? "General"}
                    </p>
                  </div>

                  {isFuture && isPending && <Lock className="h-4 w-4 text-slate-300" />}

                  {isTaken && (
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-success px-3 py-1.5 text-xs font-semibold text-white">
                        Taken at {format(new Date(log.takenAt ?? log.scheduledFor), "hh:mm a")}
                      </span>
                      <button className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {isMissed && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => markTaken(log.id)}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Log Late Dose
                      </button>
                      <button className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        Dismiss
                      </button>
                    </div>
                  )}

                  {isPending && !isFuture && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => markTaken(log.id)}
                        className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-glow"
                      >
                        Mark Taken
                      </button>
                      <button
                        onClick={() => setSkipping(log.id)}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Skip
                      </button>
                    </div>
                  )}

                  {isSkipped && (
                    <span className="rounded-full bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      Skipped
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => toast.success("Quick log opened")}
        className="fixed bottom-8 right-8 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary-glow"
      >
        <Plus className="h-6 w-6" />
      </button>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card-base p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Weekly Adherence Rate</p>
              <p className="text-4xl font-bold text-primary">
                94% <span className="text-sm font-medium text-slate-500">Excellent Progress</span>
              </p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2 h-24 items-end">
            {[80, 95, 100, 90, 85, 100, 94].map((h, i) => (
              <div key={i} className="rounded-t-lg bg-primary/80" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
        <div className="card-base bg-info p-6 text-white">
          <Sparkles className="h-6 w-6" />
          <h3 className="mt-3 text-lg font-bold">Pro Tip</h3>
          <p className="mt-2 text-sm text-white/90">
            Setting a reminder 5 minutes before your lunch helps maintain consistency with Metformin.
          </p>
          <button className="mt-3 text-sm font-semibold underline">View More Insights</button>
        </div>
      </div>

      <Modal
        open={!!skipping}
        onClose={() => setSkipping(null)}
        title="Reason for Skipping"
        size="md"
      >
        <p className="text-sm text-slate-600">
          Provide a reason for skipping this dose to help your physician monitor your progress.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                reason === r
                  ? "border-primary bg-accent text-primary"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Describe any symptoms or reasons…"
          className="mt-4 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <div className="mt-5 flex gap-3">
          <button
            disabled={!note.trim()}
            onClick={confirmSkip}
            className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-glow disabled:opacity-50"
          >
            Confirm Skip
          </button>
          <button
            onClick={() => setSkipping(null)}
            className="flex-1 rounded-lg bg-slate-100 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
