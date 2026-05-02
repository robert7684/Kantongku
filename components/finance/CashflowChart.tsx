"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { formatRupiah } from "@/lib/utils";

const COLORS = [
  "#1f7d54",
  "#4eb583",
  "#7ecda5",
  "#aee2c6",
  "#fbbf24",
  "#fb923c",
  "#f87171",
  "#a78bfa",
];

interface CashflowChartProps {
  data: Record<string, number>;
}

export function CashflowChart({ data }: CashflowChartProps) {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  if (entries.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-500">
        Belum ada data pengeluaran
      </div>
    );
  }
  const chartData = entries.map(([name, value]) => ({ name, value }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={90}
          innerRadius={50}
          paddingAngle={2}
        >
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v: number) => formatRupiah(v)} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
