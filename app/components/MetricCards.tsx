"use client";

import type { SimulationResults } from "@/lib/types";
import { computeSummary } from "@/lib/simulation";

interface Props {
  results: SimulationResults;
}

function fmtCHFM(v: number): string {
  if (Math.abs(v) >= 1000) {
    return `${(v / 1000).toFixed(2)} B CHF`;
  }
  return `${Math.round(v)} M CHF`;
}

function Card({
  label,
  value,
  tone = "default",
  sub,
}: {
  label: string;
  value: string;
  tone?: "default" | "positive" | "negative" | "warning";
  sub?: string;
}) {
  const toneCls =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-rose-700"
        : tone === "warning"
          ? "text-amber-700"
          : "text-slate-900";
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className={`mt-1 text-xl font-bold tabular-nums ${toneCls}`}>
        {value}
      </div>
      {sub ? (
        <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
      ) : null}
    </div>
  );
}

export default function MetricCards({ results }: Props) {
  const s = computeSummary(results);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      <Card
        label="10-yr savings vs status quo"
        value={fmtCHFM(s.cumulativeSavingsVsStatusQuo)}
        tone={s.cumulativeSavingsVsStatusQuo > 0 ? "positive" : "negative"}
      />
      <Card
        label="Closure feasible"
        value={
          s.closureFeasibleYear !== null ? `Year ${s.closureFeasibleYear}` : "—"
        }
        sub={
          s.closureFeasibleYear !== null
            ? "Operational after 3-yr lead"
            : "Not within horizon"
        }
      />
      <Card
        label="Workforce reduction"
        value={`${Math.round(s.workforceReduction).toLocaleString()}`}
        sub="Sorting & building staff"
      />
      <Card
        label="10-yr cumulative EBIT"
        value={fmtCHFM(s.cumulativeEbit)}
        tone={s.cumulativeEbit >= 0 ? "positive" : "negative"}
      />
      <Card
        label="Break-even year"
        value={s.breakEvenYear !== null ? `Year ${s.breakEvenYear}` : "—"}
        sub="Savings offset capex"
      />
      <Card
        label="Letter vol. Y10"
        value={`${s.letterVolumeYear10.toFixed(2)} M/day`}
      />
      <Card
        label="Parcel vol. Y10"
        value={`${Math.round(s.parcelVolumeYear10)} K/day`}
      />
    </div>
  );
}
