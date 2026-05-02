"use client";

import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseForecastChart } from "@/components/finance/ExpenseForecastChart";
import { formatRupiah } from "@/lib/utils";
import type { ExpenseForecast } from "@/lib/transactions";

interface ExpenseForecastPanelProps {
  forecast: ExpenseForecast;
  expenseBreakdown: Record<string, number>;
}

export function ExpenseForecastPanel({
  forecast,
  expenseBreakdown,
}: ExpenseForecastPanelProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Forecast Pengeluaran</CardTitle>
          <p className="mt-1 text-sm text-gray-500">
            Proyeksi dihitung dari transaksi pengeluaran bulan berjalan.
          </p>
        </div>
        <Link href="/transaksi">
          <Button variant="outline" size="sm">
            <ReceiptText className="h-4 w-4" />
            Catat Transaksi
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-4">
          <ForecastStat
            label="Aktual bulan ini"
            value={formatRupiah(forecast.actualExpenses)}
          />
          <ForecastStat
            label="Forecast akhir bulan"
            value={formatRupiah(forecast.forecastExpenses)}
          />
          <ForecastStat
            label="Rata-rata harian"
            value={formatRupiah(forecast.averageDailyExpense)}
          />
          <ForecastStat
            label="Proyeksi net"
            value={formatRupiah(forecast.projectedNet)}
            tone={forecast.projectedNet >= 0 ? "positive" : "negative"}
          />
        </div>

        <ExpenseForecastChart data={forecast.dailyExpenses} />

        {Object.keys(expenseBreakdown).length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(expenseBreakdown).map(([category, amount]) => (
              <div
                key={category}
                className="rounded-md border border-gray-100 bg-gray-50 p-3"
              >
                <p className="truncate text-xs uppercase text-gray-500">
                  {category}
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatRupiah(amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ForecastStat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const color =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-rose-700"
        : "text-gray-900";

  return (
    <div className="rounded-md border border-gray-100 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-2 text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}
