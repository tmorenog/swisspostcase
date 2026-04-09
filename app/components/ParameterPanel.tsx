"use client";

import type { SimulationParameters } from "@/lib/types";
import Slider from "./Slider";

interface ParameterPanelProps {
  params: SimulationParameters;
  update: <K extends keyof SimulationParameters>(
    key: K,
    value: SimulationParameters[K],
  ) => void;
  onReset: () => void;
}

const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;
const fmtPctInt = (v: number) => `${Math.round(v * 100)}%`;
const fmtCHF = (v: number) => `${v.toFixed(2)} CHF`;
const fmtMillion = (v: number) => `${v.toFixed(1)}M`;
const fmtK = (v: number) => `${v.toFixed(0)}K`;
const fmtCHFM = (v: number) => `${v.toFixed(0)} M CHF`;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 border-b border-slate-100 pb-5">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export default function ParameterPanel({
  params,
  update,
  onReset,
}: ParameterPanelProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Parameters</h2>
        <button
          onClick={onReset}
          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
        >
          Reset to defaults
        </button>
      </div>

      <Section title="Volume">
        <Slider
          label="Letters per day"
          value={params.lettersPerDay}
          min={1}
          max={6}
          step={0.1}
          format={fmtMillion}
          onChange={(v) => update("lettersPerDay", v)}
        />
        <Slider
          label="Letter decline rate / year"
          value={params.letterDeclineRate}
          min={0.01}
          max={0.1}
          step={0.005}
          format={fmtPct}
          onChange={(v) => update("letterDeclineRate", v)}
        />
        <Slider
          label="Parcels per day"
          value={params.parcelsPerDay}
          min={300}
          max={1500}
          step={10}
          format={fmtK}
          onChange={(v) => update("parcelsPerDay", v)}
        />
        <Slider
          label="Parcel growth rate / year"
          value={params.parcelGrowthRate}
          min={0}
          max={0.08}
          step={0.005}
          format={fmtPct}
          onChange={(v) => update("parcelGrowthRate", v)}
        />
        <Slider
          label="Working days / year"
          value={params.workingDaysPerYear}
          min={240}
          max={320}
          step={1}
          onChange={(v) => update("workingDaysPerYear", v)}
        />
      </Section>

      <Section title="Labor">
        <Slider
          label="Night shift wage"
          value={params.nightShiftWage}
          min={40}
          max={70}
          step={1}
          format={(v) => `${v} CHF/h`}
          onChange={(v) => update("nightShiftWage", v)}
        />
        <Slider
          label="Day shift wage"
          value={params.dayShiftWage}
          min={25}
          max={50}
          step={1}
          format={(v) => `${v} CHF/h`}
          onChange={(v) => update("dayShiftWage", v)}
        />
        <Slider
          label="Night shift workers (3 centers)"
          value={params.nightShiftWorkers}
          min={200}
          max={1500}
          step={10}
          onChange={(v) => update("nightShiftWorkers", v)}
        />
        <Slider
          label="Day shift workers (sorting)"
          value={params.dayShiftWorkers}
          min={200}
          max={1200}
          step={10}
          onChange={(v) => update("dayShiftWorkers", v)}
        />
        <Slider
          label="Manual sorting cost / year"
          value={params.manualSortingCost}
          min={15}
          max={35}
          step={1}
          format={fmtCHFM}
          onChange={(v) => update("manualSortingCost", v)}
        />
      </Section>

      <Section title="Infrastructure">
        <Slider
          label="Building cost per center"
          value={params.buildingCostPerCenter}
          min={5}
          max={40}
          step={1}
          format={fmtCHFM}
          onChange={(v) => update("buildingCostPerCenter", v)}
        />
        <Slider
          label="Building staff per center"
          value={params.buildingStaffPerCenter}
          min={20}
          max={150}
          step={5}
          onChange={(v) => update("buildingStaffPerCenter", v)}
        />
        <Slider
          label="Current capacity utilization"
          value={params.currentUtilization}
          min={0.6}
          max={0.95}
          step={0.01}
          format={fmtPctInt}
          onChange={(v) => update("currentUtilization", v)}
        />
        <Slider
          label="Closure feasibility target"
          value={params.closureUtilizationTarget}
          min={0.7}
          max={0.95}
          step={0.01}
          format={fmtPctInt}
          onChange={(v) => update("closureUtilizationTarget", v)}
          hint="Max utilization on the 2 remaining centers after closure"
        />
      </Section>

      <Section title="Revenue & EBIT">
        <Slider
          label="Letter price / unit"
          value={params.letterPricePerUnit}
          min={0.8}
          max={1.5}
          step={0.05}
          format={fmtCHF}
          onChange={(v) => update("letterPricePerUnit", v)}
        />
        <Slider
          label="Parcel price / unit"
          value={params.parcelPricePerUnit}
          min={3}
          max={8}
          step={0.25}
          format={fmtCHF}
          onChange={(v) => update("parcelPricePerUnit", v)}
        />
        <Slider
          label="Letter EBIT margin"
          value={params.letterEbitMargin}
          min={0.05}
          max={0.25}
          step={0.01}
          format={fmtPctInt}
          onChange={(v) => update("letterEbitMargin", v)}
        />
        <Slider
          label="Parcel EBIT margin"
          value={params.parcelEbitMargin}
          min={0.02}
          max={0.15}
          step={0.01}
          format={fmtPctInt}
          onChange={(v) => update("parcelEbitMargin", v)}
        />
      </Section>

      <Section title="Price lever & new business">
        <Slider
          label="Annual letter price increase"
          value={params.letterPriceIncrease}
          min={0}
          max={0.1}
          step={0.005}
          format={fmtPct}
          onChange={(v) => update("letterPriceIncrease", v)}
          hint="Each 1% adds ~0.3% to volume decline (elasticity)"
        />
        <Slider
          label="New business revenue target"
          value={params.newBusinessTargetRevenue}
          min={50}
          max={200}
          step={10}
          format={fmtCHFM}
          onChange={(v) => update("newBusinessTargetRevenue", v)}
          hint="Ramp-up over 10 years if 'Expand' lever active"
        />
        <Slider
          label="New business EBIT margin"
          value={params.newBusinessEbitMargin}
          min={0.05}
          max={0.2}
          step={0.01}
          format={fmtPctInt}
          onChange={(v) => update("newBusinessEbitMargin", v)}
        />
        <Slider
          label="Parcel renovation cost / center"
          value={params.parcelRenovationCost}
          min={100}
          max={400}
          step={10}
          format={fmtCHFM}
          onChange={(v) => update("parcelRenovationCost", v)}
        />
      </Section>
    </div>
  );
}
