"use client";

import type { PresetKey } from "@/lib/types";

interface ScenarioPresetsProps {
  active: PresetKey;
  onChange: (preset: PresetKey) => void;
}

const LABELS: Record<PresetKey, string> = {
  statusQuo: "Status quo",
  conservative: "Conservative",
  moderate: "Moderate",
  aggressive: "Aggressive",
  custom: "Custom",
};

const DESCRIPTIONS: Record<PresetKey, string> = {
  statusQuo: "Business as usual. All levers off.",
  conservative: "Stop overdelivering only.",
  moderate: "Overdelivering + 2% price + night shift (Y3).",
  aggressive: "All levers on, night shift Y1, 5% price.",
  custom: "Your own lever mix.",
};

export default function ScenarioPresets({
  active,
  onChange,
}: ScenarioPresetsProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        Scenario preset
      </span>
      <select
        value={active}
        onChange={(e) => onChange(e.target.value as PresetKey)}
        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900 focus:border-slate-400 focus:outline-none"
      >
        {(
          [
            "statusQuo",
            "conservative",
            "moderate",
            "aggressive",
            "custom",
          ] as PresetKey[]
        ).map((key) => (
          <option key={key} value={key}>
            {LABELS[key]}
          </option>
        ))}
      </select>
      <p className="text-[11px] leading-snug text-slate-500">
        {DESCRIPTIONS[active]}
      </p>
    </div>
  );
}
