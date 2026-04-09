"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationResults } from "@/lib/types";

const COLORS = {
  letter: "#A32D2D",
  parcel: "#534AB7",
  newBusiness: "#BA7517",
  invest: "#94a3b8",
};

interface Props {
  results: SimulationResults;
}

export default function EbitBridgeChart({ results }: Props) {
  const combined = results.scenarios.combined;
  const data = combined.years.map((y) => ({
    year: y.year,
    letter: Math.round(y.letterEbit),
    parcel: Math.round(y.parcelEbit),
    newBusiness: Math.round(y.newBusinessEbit),
    invest: -Math.round(y.investmentCost),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
          tickFormatter={(v) => `${v}`}
          label={{
            value: "EBIT (CHF M)",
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
          formatter={(value: number, name: string) => [
            `${value} M CHF`,
            label(name),
          ]}
          labelFormatter={(v) => `Year ${v}`}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          formatter={(v) => label(v)}
        />
        <Bar
          dataKey="letter"
          stackId="ebit"
          fill={COLORS.letter}
          radius={[0, 0, 0, 0]}
        />
        <Bar dataKey="parcel" stackId="ebit" fill={COLORS.parcel} />
        <Bar
          dataKey="newBusiness"
          stackId="ebit"
          fill={COLORS.newBusiness}
          radius={[4, 4, 0, 0]}
        />
        <Bar dataKey="invest" stackId="ebit" fill={COLORS.invest} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function label(v: string): string {
  switch (v) {
    case "letter":
      return "Letter EBIT";
    case "parcel":
      return "Parcel EBIT";
    case "newBusiness":
      return "New business";
    case "invest":
      return "Investment capex";
    default:
      return v;
  }
}
