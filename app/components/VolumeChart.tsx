"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationResults } from "@/lib/types";

interface Props {
  results: SimulationResults;
}

export default function VolumeChart({ results }: Props) {
  const combined = results.scenarios.combined;
  const data = combined.years.map((y) => ({
    year: y.year,
    letters: Number(y.letterVolumeMillions.toFixed(2)),
    parcels: Number(y.parcelVolumeThousands.toFixed(0)),
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 28, left: 0, bottom: 0 }}>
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
          yAxisId="letters"
          stroke="#A32D2D"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: "#e2e8f0" }}
          tickFormatter={(v) => `${v}M`}
        />
        <YAxis
          yAxisId="parcels"
          orientation="right"
          stroke="#534AB7"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: "#e2e8f0" }}
          tickFormatter={(v) => `${v}K`}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            fontSize: 12,
          }}
          formatter={(value: number, name: string) => {
            if (name === "letters") return [`${value} M letters/day`, "Letters"];
            return [`${value} K parcels/day`, "Parcels"];
          }}
          labelFormatter={(v) => `Year ${v}`}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          formatter={(v) => (v === "letters" ? "Letters (M/day)" : "Parcels (K/day)")}
        />
        <Line
          yAxisId="letters"
          type="monotone"
          dataKey="letters"
          stroke="#A32D2D"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          yAxisId="parcels"
          type="monotone"
          dataKey="parcels"
          stroke="#534AB7"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
