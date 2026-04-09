"use client";

import type { SimulationParameters } from "@/lib/types";

interface ScenarioTogglesProps {
  params: SimulationParameters;
  update: <K extends keyof SimulationParameters>(
    key: K,
    value: SimulationParameters[K],
  ) => void;
}

interface LeverDef {
  key: keyof SimulationParameters;
  title: string;
  description: string;
  requires?: string;
  accent: string;
  extra?: React.ReactNode;
}

export default function ScenarioToggles({
  params,
  update,
}: ScenarioTogglesProps) {
  const levers: LeverDef[] = [
    {
      key: "eliminateNightShifts",
      title: "Eliminate night shifts",
      description:
        "All sorting moves to day shift at lower wages. Biggest single lever.",
      requires: "Regulatory change (relax next-day delivery)",
      accent: "#0F6E56",
      extra: (
        <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
          <span>Start year</span>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={params.eliminateNightShiftsYear}
            onChange={(e) =>
              update("eliminateNightShiftsYear", parseInt(e.target.value, 10))
            }
            className="flex-1"
          />
          <span className="w-8 text-right font-semibold text-slate-700 tabular-nums">
            Y{params.eliminateNightShiftsYear}
          </span>
        </div>
      ),
    },
    {
      key: "closeOneCenter",
      title: "Close 1 letter sorting center",
      description:
        "Triggers once volume fits on 2 centers at target utilization. 3-year lead time from feasibility.",
      requires: "Volume contraction + 3-year lead time",
      accent: "#D85A30",
    },
    {
      key: "stopOverdelivering",
      title: "Stop overdelivering",
      description:
        "Kill Sunday sort and move letterbox pickup earlier. Quick win, no regulator needed.",
      requires: "Available immediately",
      accent: "#185FA5",
    },
    {
      key: "investInParcelInfra",
      title: "Invest in parcel infrastructure",
      description:
        "Accelerated renovation of 3 main parcel centers. Required if parcel growth >6%.",
      requires: "Upfront capex (3×CHF 200M)",
      accent: "#534AB7",
    },
    {
      key: "expandNewBusiness",
      title: "Expand into new fields",
      description:
        "Warehousing, healthcare logistics, digital services. Adjacent revenue.",
      requires: "Linear ramp over 10 years",
      accent: "#BA7517",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
      {levers.map((lever) => {
        const active = params[lever.key] as boolean;
        return (
          <button
            key={String(lever.key)}
            type="button"
            onClick={() =>
              update(lever.key as keyof SimulationParameters, !active as never)
            }
            className={`group relative flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition ${
              active
                ? "border-slate-300 bg-white shadow-sm"
                : "border-slate-200 bg-slate-50/60 hover:bg-white"
            }`}
            style={
              active
                ? {
                    borderColor: lever.accent,
                    boxShadow: `0 0 0 1px ${lever.accent}20, 0 1px 2px rgba(0,0,0,0.04)`,
                  }
                : undefined
            }
          >
            <div className="flex w-full items-center justify-between">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: active ? lever.accent : "#94a3b8" }}
              >
                {active ? "Active" : "Inactive"}
              </span>
              <span
                className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                  active ? "" : "bg-slate-200"
                }`}
                style={{ backgroundColor: active ? lever.accent : undefined }}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                    active ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
            </div>
            <h4 className="text-sm font-semibold leading-tight text-slate-900">
              {lever.title}
            </h4>
            <p className="text-[11px] leading-snug text-slate-500">
              {lever.description}
            </p>
            {lever.requires ? (
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                {lever.requires}
              </p>
            ) : null}
            {active && lever.extra ? (
              <div className="w-full" onClick={(e) => e.stopPropagation()}>
                {lever.extra}
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
