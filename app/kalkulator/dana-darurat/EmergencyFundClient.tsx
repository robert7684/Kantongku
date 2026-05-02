"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { calculateEmergencyFund } from "@/lib/finance-calculator";
import { formatRupiah } from "@/lib/utils";

export function EmergencyFundClient() {
  const [expenses, setExpenses] = useState(5_000_000);
  const [dependents, setDependents] = useState(0);
  const [current, setCurrent] = useState(0);

  const result = useMemo(
    () => calculateEmergencyFund(expenses, dependents),
    [expenses, dependents]
  );
  const remaining = Math.max(0, result.targetAmount - current);
  const monthsAt500k = remaining > 0 ? Math.ceil(remaining / 500_000) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Pengeluaran bulanan</Label>
            <RupiahInput value={expenses} onChange={setExpenses} />
          </div>
          <div>
            <Label>Jumlah tanggungan</Label>
            <Input
              type="number"
              min={0}
              value={dependents}
              onChange={(e) => setDependents(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Sudah punya dana darurat</Label>
            <RupiahInput value={current} onChange={setCurrent} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Target Dana Darurat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg bg-brand-50 p-4">
            <p className="text-sm text-brand-700">Target ideal kamu</p>
            <p className="text-2xl font-bold text-brand-800">
              {formatRupiah(result.targetAmount)}
            </p>
            <p className="text-xs text-brand-700">
              Setara {result.recommendedMonths} bulan pengeluaran
            </p>
          </div>
          <Row label="Sudah terkumpul" value={formatRupiah(current)} />
          <Row label="Sisa kebutuhan" value={formatRupiah(remaining)} />
          {remaining > 0 && (
            <p className="text-sm text-gray-600">
              Jika sisihkan Rp 500.000/bulan, bisa tercapai dalam{" "}
              <strong>{monthsAt500k} bulan</strong>.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
