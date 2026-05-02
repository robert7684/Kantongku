"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { Badge } from "@/components/ui/badge";
import { calculateKPR } from "@/lib/finance-calculator";
import { formatPercent, formatRupiah } from "@/lib/utils";

export function KPRSimulator({ monthlyIncome }: { monthlyIncome: number }) {
  const [price, setPrice] = useState(500_000_000);
  const [dpPct, setDpPct] = useState(20);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(8.5);
  const [income, setIncome] = useState(monthlyIncome || 10_000_000);

  const result = useMemo(
    () =>
      calculateKPR({
        propertyPrice: price,
        downPaymentPercent: dpPct,
        loanTermYears: years,
        annualInterestRate: rate,
        monthlyIncome: income,
      }),
    [price, dpPct, years, rate, income]
  );

  const statusBadge =
    result.affordabilityStatus === "mampu"
      ? { variant: "success" as const, label: "Mampu" }
      : result.affordabilityStatus === "batas"
      ? { variant: "warning" as const, label: "Batas (DTI tinggi)" }
      : { variant: "danger" as const, label: "Berat" };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Input Simulasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Harga properti</Label>
            <RupiahInput value={price} onChange={setPrice} />
          </div>
          <div>
            <Label>DP ({dpPct}%)</Label>
            <Input
              type="range"
              min={10}
              max={50}
              value={dpPct}
              onChange={(e) => setDpPct(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Tenor: {years} tahun</Label>
            <Input
              type="range"
              min={5}
              max={30}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Bunga per tahun (%)</Label>
            <Input
              type="number"
              step={0.1}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Penghasilan bulanan</Label>
            <RupiahInput value={income} onChange={setIncome} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hasil Perhitungan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Row label="DP yang dibutuhkan" value={formatRupiah(result.downPayment)} />
          <Row label="Plafon kredit" value={formatRupiah(result.loanAmount)} />
          <Row
            label="Cicilan / bulan"
            value={formatRupiah(result.monthlyInstallment)}
            highlight
          />
          <Row
            label="Total bayar selama tenor"
            value={formatRupiah(result.totalPayment)}
          />
          <Row label="Total bunga" value={formatRupiah(result.totalInterest)} />
          <div className="flex items-center justify-between border-t pt-3">
            <div>
              <p className="text-sm text-gray-500">Rasio cicilan / income</p>
              <p className="text-base font-semibold">{formatPercent(result.dtiRatio)}</p>
            </div>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
          </div>
          <p className="text-xs text-gray-500">
            Estimasi waktu menabung DP (asumsi sisihkan 20% income):{" "}
            <span className="font-medium">
              {Number.isFinite(result.yearsToSaveDP)
                ? `${result.yearsToSaveDP.toFixed(1)} tahun`
                : "—"}
            </span>
          </p>
          <p className="text-[11px] text-gray-400">
            Edukasi keuangan, bukan saran investasi resmi. DTI sehat &lt; 30%.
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
