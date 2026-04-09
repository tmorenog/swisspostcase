"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationResults } from "@/lib/types";

interface Props {
  results: SimulationResults;
}

const COLORS = {
  day: "#0F6E56",
  night: "#A32D2D",
  delivery: "#185FA5",
  building: "#BA7517",
};

export default function WorkforceChart({ results }: Props) {
  const combined = results.scenarios.combined;
  const data = combined.years.map((y) => ({
    year: y.year,
    day: y.dayShiftHeadcount,
    night: y.nightShiftHeadcount,
    delivery: y.deliveryStaff,
    building: y.buildingStaffHeadcount,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
          tickFormatter={(v) =>
            v >= 1000 ? `${(v / 1000).toFixed(0)}K` : `${v}`
          }
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            fontSize: 12,
          }}
          formatter={(value: number, name: string) => [
            `${Math.round(value).toLocaleString()} staff`,
            label(name),
          ]}
          labelFormatter={(v) => `Year ${v}`}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
          formatter={(v) => label(v)}
        />
        <Area
          type="monotone"
          dataKey="delivery"
          stackId="1"
          fill={COLORS.delivery}
          stroke={COLORS.delivery}
          fillOpacity={0.75}
        />
        <Area
          type="monotone"
          dataKey="day"
          stackId="1"
          fill={COLORS.day}
          stroke={COLORS.day}
          fillOpacity={0.75}
        />
        <Area
          type="monotone"
          dataKey="night"
          stackId="1"
          fill={COLORS.night}
          stroke={COLORS.night}
          fillOpacity={0.75}
        />
        <Area
          type="monotone"
          dataKey="building"
          stackId="1"
          fill={COLORS.building}
          stroke={COLORS.building}
          fillOpacity={0.75}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function label(v: string): string {
  switch (v) {
    case "day":
      return "Day shift sorting";
    case "night":
      return "Night shift sorting";
    case "delivery":
      return "Delivery staff";
    case "building":
      return "Building / facility";
    default:
      return v;
  }
}
