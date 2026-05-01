import { Sparkles } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useInsights } from "@/hooks/queries";

export function AIInsightCard() {
  const user = useAuth((s) => s.user);
  const { data, isLoading } = useInsights(user?.id);
  const top = data?.insights?.[0];

  return (
    <div className="card-base relative overflow-hidden bg-gradient-to-br from-primary to-primary-glow p-6 text-primary-foreground">
      <div className="absolute -right-10 -bottom-10 opacity-10">
        <svg width="180" height="180" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
      <div className="relative">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
          <Sparkles className="h-3 w-3" /> AI Care Insight
        </div>
        <h3 className="mt-4 text-2xl font-bold">
          {isLoading ? "Analyzing your routine…" : top?.title ?? "Great job on your morning routine!"}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-white/90">
          {top?.description ??
            top?.recommendation ??
            "You've hit your last 5 morning doses on time. Keep up the consistency!"}
        </p>
        <button className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-semibold text-primary transition-transform hover:scale-[1.02]">
          View Trends
        </button>
      </div>
    </div>
  );
}
