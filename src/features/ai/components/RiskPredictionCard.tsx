import { Sparkles, AlertTriangle } from "lucide-react";
import type { MockAIPrediction } from "@/features/shared/mock/patients";

export function RiskPredictionCard({ prediction, patientName }: { prediction: MockAIPrediction; patientName: string }) {
  const tone =
    prediction.riskLevel === "high"
      ? "from-destructive to-destructive/80"
      : prediction.riskLevel === "medium"
      ? "from-warning to-warning/80"
      : "from-success to-success/80";
  return (
    <div className={`card-base overflow-hidden`}>
      <div className={`bg-gradient-to-br ${tone} p-5 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-wider">AI Risk Prediction</p>
          </div>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase">
            {prediction.riskLevel}
          </span>
        </div>
        <p className="mt-3 text-sm opacity-90">{patientName}</p>
        <div className="mt-2 flex items-end gap-2">
          <p className="text-5xl font-bold">{prediction.riskScore}</p>
          <p className="pb-2 text-sm opacity-80">/ 100</p>
        </div>
        <p className="mt-1 text-xs opacity-80">
          Confidence {Math.round(prediction.confidence * 100)}% · Predicted 7d adherence {prediction.predictedRate7d}%
        </p>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Top factors</p>
          <ul className="mt-2 space-y-2">
            {prediction.factors.slice(0, 3).map((f) => (
              <li key={f.factor} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{f.factor}</p>
                  <p className="truncate text-xs text-slate-500">{f.description}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  {Math.round(f.weight * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-accent/40 p-3 text-xs text-primary">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5" /> Recommendation
          </p>
          <p className="mt-1 text-primary/90">{prediction.recommendation}</p>
        </div>
      </div>
    </div>
  );
}
