"use client";

import { useMemo, useState } from "react";
import type { PresetKey, SimulationParameters } from "@/lib/types";
import { DEFAULT_PARAMETERS, PRESETS } from "@/lib/defaults";
import { simulate } from "@/lib/simulation";
import ParameterPanel from "./components/ParameterPanel";
import ScenarioToggles from "./components/ScenarioToggles";
import ScenarioPresets from "./components/ScenarioPresets";
import ChartCard from "./components/ChartCard";
import CumulativeCostChart from "./components/CumulativeCostChart";
import EbitBridgeChart from "./components/EbitBridgeChart";
import VolumeChart from "./components/VolumeChart";
import WorkforceChart from "./components/WorkforceChart";
import MetricCards from "./components/MetricCards";
import InsightCallouts from "./components/InsightCallouts";

export default function Page() {
  const [params, setParams] = useState<SimulationParameters>(
    () => ({ ...DEFAULT_PARAMETERS }),
  );
  const [preset, setPreset] = useState<PresetKey>("statusQuo");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const results = useMemo(() => simulate(params), [params]);

  const updateParam = <K extends keyof SimulationParameters>(
    key: K,
    value: SimulationParameters[K],
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    // Any manual adjustment flips the preset dropdown to "custom".
    setPreset("custom");
  };

  const applyPreset = (next: PresetKey) => {
    setPreset(next);
    if (next === "custom") return;
    setParams({ ...DEFAULT_PARAMETERS, ...PRESETS[next] });
  };

  const resetDefaults = () => {
    setParams({ ...DEFAULT_PARAMETERS });
    setPreset("statusQuo");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50 lg:flex-row">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } w-full shrink-0 border-b border-slate-200 bg-white lg:block lg:w-[340px] lg:border-b-0 lg:border-r`}
      >
        <div className="sidebar-scroll sticky top-0 max-h-screen overflow-y-auto px-5 py-6">
          <div className="mb-5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Swiss Post
            </div>
            <h1 className="mt-1 text-lg font-bold leading-tight text-slate-900">
              Reinventing Logistics
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Case simulator — 10-year outlook
            </p>
          </div>
          <div className="mb-5">
            <ScenarioPresets active={preset} onChange={applyPreset} />
          </div>
          <ParameterPanel
            params={params}
            update={updateParam}
            onReset={resetDefaults}
          />
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold leading-tight text-slate-900 md:text-3xl">
              Swiss Post: Reinventing Logistics —{" "}
              <span className="text-slate-500">Case Simulator</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Interactive teaching tool for MBA case discussion. Toggle levers
              and watch the 10-year financial outlook update live.
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 lg:hidden"
          >
            {sidebarOpen ? "Hide" : "Show"} parameters
          </button>
        </header>

        {/* Strategic toggles */}
        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Strategic levers
            </h3>
          </div>
          <ScenarioToggles params={params} update={updateParam} />
        </section>

        {/* Metric cards */}
        <section className="mb-6">
          <MetricCards results={results} />
        </section>

        {/* Main chart */}
        <section className="mb-6">
          <ChartCard
            title="Cumulative sorting + infrastructure costs"
            subtitle="Status quo vs. individual levers vs. your combined mix, CHF M"
          >
            <CumulativeCostChart results={results} />
          </ChartCard>
        </section>

        <section className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard
            title="Annual EBIT bridge"
            subtitle="Letter + parcel + new business − investment capex, combined scenario"
          >
            <EbitBridgeChart results={results} />
          </ChartCard>
          <ChartCard
            title="Volume evolution"
            subtitle="Letters declining vs. parcels growing"
          >
            <VolumeChart results={results} />
          </ChartCard>
        </section>

        <section className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <ChartCard
            title="Workforce composition"
            subtitle="Headcount by role over time (combined scenario)"
            className="lg:col-span-2"
          >
            <WorkforceChart results={results} />
          </ChartCard>
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h3 className="mb-3 text-sm font-bold text-slate-900">
                Key insights
              </h3>
              <InsightCallouts results={results} />
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-4 text-[11px] text-slate-400">
          Model, parameters, and levers are illustrative and meant for classroom
          discussion. All figures in CHF unless otherwise noted.
        </footer>
      </main>
    </div>
  );
}
