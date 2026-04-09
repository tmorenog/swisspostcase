"use client";

import { ReactNode } from "react";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
  hint?: ReactNode;
}

export default function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  hint,
}: SliderProps) {
  const display = format ? format(value) : String(value);
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3">
        <label className="text-xs font-medium text-slate-600">{label}</label>
        <span className="text-xs font-semibold text-slate-900 tabular-nums">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
      {hint ? (
        <p className="text-[11px] leading-snug text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
