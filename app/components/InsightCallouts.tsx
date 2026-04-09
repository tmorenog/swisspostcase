"use client";

import type { SimulationResults } from "@/lib/types";

interface Props {
  results: SimulationResults;
}

interface Insight {
  tone: "info" | "warning" | "success";
  title: string;
  body: string;
}

export default function InsightCallouts({ results }: Props) {
  const insights: Insight[] = [];
  const { statusQuo, nightOnly, closureOnly, combined } = results.scenarios;
  const lastIdx = results.horizonYears;

  const nightSavings =
    statusQuo.cumulativeSortingCost[lastIdx] -
    nightOnly.cumulativeSortingCost[lastIdx];
  const closureSavings =
    statusQuo.cumulativeSortingCost[lastIdx] -
    closureOnly.cumulativeSortingCost[lastIdx];

  if (nightSavings > closureSavings && closureSavings > 0) {
    const ratio = (nightSavings / closureSavings).toFixed(1);
    insights.push({
      tone: "info",
      title: "Night shift beats closure",
      body: `Eliminating night shifts saves ${ratio}× more than closing a center over 10 years (${Math.round(nightSavings)} vs ${Math.round(closureSavings)} M CHF).`,
    });
  }

  if (closureOnly.closureFeasibleYear !== null) {
    insights.push({
      tone: "info",
      title: "Center closure feasible",
      body: `Remaining 2 centers can absorb letter volume starting year ${closureOnly.closureFeasibleYear}. With 3-yr lead time, closure is operational in year ${closureOnly.closureFeasibleYear + 3}.`,
    });
  } else {
    insights.push({
      tone: "warning",
      title: "Closure not feasible in horizon",
      body: "Letter volume doesn't decline enough for 2 centers to absorb it within 10 years at the current utilization target.",
    });
  }

  if (combined.letterEbitTurnsNegativeYear !== null) {
    insights.push({
      tone: "warning",
      title: "Letter business becomes unprofitable",
      body: `Letter EBIT turns negative in year ${combined.letterEbitTurnsNegativeYear}. Price increases or cost cuts are required.`,
    });
  }

  if (combined.parcelCapacityCrunchYear !== null) {
    insights.push({
      tone: "warning",
      title: "Parcel capacity crunch triggered",
      body: `Parcel growth >6% without infrastructure investment costs ~5% of parcel revenue from year ${combined.parcelCapacityCrunchYear}.`,
    });
  }

  const combinedSavings =
    statusQuo.cumulativeSortingCost[lastIdx] -
    combined.cumulativeSortingCost[lastIdx];
  if (combinedSavings > 1500) {
    insights.push({
      tone: "success",
      title: "Strong combined effect",
      body: `Your selected lever mix saves ${Math.round(combinedSavings)} M CHF in cumulative sorting costs over 10 years.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      tone: "info",
      title: "Adjust levers to see insights",
      body: "Toggle strategic levers above or pick a preset to explore how the 10-year outlook changes.",
    });
  }

  return (
    <div className="space-y-2">
      {insights.map((ins, i) => (
        <Callout key={i} insight={ins} />
      ))}
    </div>
  );
}

function Callout({ insight }: { insight: Insight }) {
  const tone = insight.tone;
  const styles =
    tone === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
        : "border-slate-200 bg-slate-50 text-slate-800";
  const dot =
    tone === "warning"
      ? "bg-amber-500"
      : tone === "success"
        ? "bg-emerald-500"
        : "bg-slate-400";
  return (
    <div
      className={`flex gap-3 rounded-xl border p-3 text-xs leading-snug ${styles}`}
    >
      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${dot}`} />
      <div>
        <div className="font-bold">{insight.title}</div>
        <div className="mt-0.5 opacity-80">{insight.body}</div>
      </div>
    </div>
  );
}
