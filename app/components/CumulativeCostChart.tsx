"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationResults } from "@/lib/types";

const COLORS = {
  statusQuo: "#A32D2D",
  nightOnly: "#0F6E56",
  closureOnly: "#D85A30",
  combined: "#185FA5",
};

interface Props {
  results: SimulationResults;
}

export default function CumulativeCostChart({ results }: Props) {
  const { scenarios } = results;
  const years = scenarios.statusQuo.years.map((y) => y.year);

  const closureFeasibleYear =
    scenarios.closureOnly.closureFeasibleYear ??
    scenarios.combined.closureFeasibleYear;
  const closureOperationalYear =
    scenarios.closureOnly.closureOperationalYear ??
    scenarios.combined.closureOperationalYear;

  const data = years.map((y, idx) => ({
    year: y,
    statusQuo: scenarios.statusQuo.cumulativeSortingCost[idx],
    nightOnly: scenarios.nightOnly.cumulativeSortingCost[idx],
    closureOnly: scenarios.closureOnly.cumulativeSortingCost[idx],
    // Before the center is actually operational, the "closureOnly" line
    // should dash to show it's still theoretical. We mirror the data in
    // `closureOnlySolid` to switch line style on the fly.
    closureOnlyDashed:
      closureOperationalYear === null || y < closureOperationalYear
        ? scenarios.closureOnly.cumulativeSortingCost[idx]
        : null,
    closureOnlySolid:
      closureOperationalYear !== null && y >= closureOperationalYear
        ? scenarios.closureOnly.cumulativeSortingCost[idx]
        : null,
    combined: scenarios.combined.cumulativeSortingCost[idx],
  }));

  // Bridge the dashed and solid segments with one shared point.
  if (closureOperationalYear !== null) {
    const bridgeIdx = closureOperationalYear;
    if (data[bridgeIdx]) {
      data[bridgeIdx].closureOnlyDashed =
        scenarios.closureOnly.cumulativeSortingCost[bridgeIdx];
    }
  }

  return (
    <ResponsiveContainer width="100%" height={360}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="year"
          stroke="#94a3b8"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: "#e2e8f0" }}
          tickFormatter={(v) => `Y${v}`}
        />
        <YAxis
          stroke="#94a3b8"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: "#e2e8f0" }}
          tickFormatter={(v) => `${Math.round(v / 1000)}B`}
          label={{
            value: "Cumulative cost (CHF M)",
            angle: -90,
            position: "insideLeft",
            offset: 10,
            style: { fontSize: 11, fill: "#64748b" },
          }}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            fontSize: 12,
          }}
          formatter={(value, name) => {
            if (value == null) return ["—", labelize(String(name))];
            return [
              `${Math.round(Number(value))} M CHF`,
              labelize(String(name)),
            ];
          }}
          labelFormatter={(v) => `Year ${v}`}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          formatter={(v) => labelize(v)}
          payload={[
            { value: "statusQuo", type: "line", color: COLORS.statusQuo },
            { value: "nightOnly", type: "line", color: COLORS.nightOnly },
            { value: "closureOnly", type: "line", color: COLORS.closureOnly },
            { value: "combined", type: "line", color: COLORS.combined },
          ]}
        />
        {closureOperationalYear !== null ? (
          <ReferenceLine
            x={closureOperationalYear}
            stroke="#D85A30"
            strokeDasharray="3 3"
            label={{
              value: "Closure",
              position: "top",
              fill: "#D85A30",
              fontSize: 10,
            }}
          />
        ) : null}
        <Line
          type="monotone"
          dataKey="statusQuo"
          stroke={COLORS.statusQuo}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="nightOnly"
          stroke={COLORS.nightOnly}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="closureOnlyDashed"
          stroke={COLORS.closureOnly}
          strokeWidth={2.5}
          strokeDasharray="5 4"
          dot={false}
          activeDot={{ r: 4 }}
          connectNulls
          legendType="none"
        />
        <Line
          type="monotone"
          dataKey="closureOnlySolid"
          stroke={COLORS.closureOnly}
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
          connectNulls
          legendType="none"
        />
        <Line
          type="monotone"
          dataKey="combined"
          stroke={COLORS.combined}
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function labelize(v: string): string {
  switch (v) {
    case "statusQuo":
      return "Status quo";
    case "nightOnly":
      return "Night shift elimination";
    case "closureOnly":
      return "Center closure";
    case "closureOnlyDashed":
    case "closureOnlySolid":
      return "Center closure";
    case "combined":
      return "Combined levers";
    default:
      return v;
  }
}
