"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/utils";
import type { DailyExpensePoint } from "@/lib/transactions";

interface ExpenseForecastChartProps {
  data: DailyExpensePoint[];
}

export function ExpenseForecastChart({ data }: ExpenseForecastChartProps) {
  if (data.length === 0 || data.every((point) => point.amount === 0)) {
    return (
      <div className="flex h-72 items-center justify-center rounded-md border border-dashed border-gray-200 text-sm text-gray-500">
        Belum ada transaksi pengeluaran bulan ini.
      </div>
    );
  }

  const chartData = data.map((point) => ({
    date: new Date(`${point.date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    }),
    amount: point.amount,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={8} />
        <YAxis
          tick={{ fontSize: 12 }}
          tickFormatter={(value: number) =>
            value >= 1_000_000 ? `${Math.round(value / 1_000_000)}jt` : `${Math.round(value / 1000)}rb`
          }
          width={44}
        />
        <Tooltip
          formatter={(value: number) => formatRupiah(value)}
          labelClassName="text-gray-700"
        />
        <Bar dataKey="amount" name="Pengeluaran" fill="#1f7d54" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
