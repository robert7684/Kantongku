"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { calculateRetirement } from "@/lib/finance-calculator";
import { formatRupiah } from "@/lib/utils";

export function RetirementSimulator({
  monthlyIncome,
  monthlyExpenses,
}: {
  monthlyIncome: number;
  monthlyExpenses: number;
}) {
  const [age, setAge] = useState(30);
  const [retireAge, setRetireAge] = useState(55);
  const [expenses, setExpenses] = useState(monthlyExpenses || 5_000_000);

  const result = useMemo(
    () =>
      calculateRetirement({
        currentAge: age,
        retirementAge: retireAge,
        monthlyExpenses: expenses,
      }),
    [age, retireAge, expenses]
  );

  const ratioOfIncome =
    monthlyIncome > 0 ? (result.monthlyInvestmentNeeded / monthlyIncome) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Usia saat ini</Label>
            <Input
              type="number"
              min={18}
              max={70}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Target usia pensiun</Label>
            <Input
              type="number"
              min={age + 1}
              max={70}
              value={retireAge}
              onChange={(e) => setRetireAge(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Pengeluaran per bulan saat ini</Label>
            <RupiahInput value={expenses} onChange={setExpenses} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Roadmap Pensiun</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Row label="Sisa waktu menabung" value={`${result.yearsToRetire} tahun`} />
          <Row
            label="Kebutuhan bulanan saat pensiun (inflasi 6%)"
            value={formatRupiah(result.futureMonthlyExpenses)}
          />
          <Row
            label="Total dana pensiun yang dibutuhkan"
            value={formatRupiah(result.totalRetirementNeed)}
          />
          <Row
            label="Investasi rutin yang harus disisihkan"
            value={formatRupiah(result.monthlyInvestmentNeeded)}
            highlight
          />
          {monthlyIncome > 0 && (
            <p className="text-sm text-gray-600">
              Setara <span className="font-semibold">{ratioOfIncome.toFixed(1)}%</span>{" "}
              dari penghasilan bulanan kamu.
            </p>
          )}
          <p className="text-[11px] text-gray-400">
            Asumsi return investasi 8%/tahun, inflasi 6%/tahun, ekspektasi hidup 75 tahun.
            Edukasi, bukan saran investasi resmi.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={highlight ? "text-lg font-bold text-brand-700" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
