import { DoseLog } from "@/types";

export function calcAdherence(logs: DoseLog[]): number {
  const considered = logs.filter((l) => l.status === "taken" || l.status === "missed");
  if (considered.length === 0) return 0;
  const taken = considered.filter((l) => l.status === "taken").length;
  return Math.round((taken / considered.length) * 100);
}

export function calcStreak(logs: DoseLog[]): number {
  // Count consecutive days from most recent where all doses were taken.
  const byDay = new Map<string, DoseLog[]>();
  logs.forEach((l) => {
    const day = l.scheduledFor.slice(0, 10);
    byDay.set(day, [...(byDay.get(day) ?? []), l]);
  });
  const days = Array.from(byDay.keys()).sort().reverse();
  let streak = 0;
  for (const d of days) {
    const dayLogs = byDay.get(d)!;
    const considered = dayLogs.filter((l) => l.status !== "upcoming" && l.status !== "pending");
    if (considered.length === 0) continue;
    const allGood = considered.every((l) => l.status === "taken" || l.status === "skipped");
    if (allGood) streak++;
    else break;
  }
  return streak;
}