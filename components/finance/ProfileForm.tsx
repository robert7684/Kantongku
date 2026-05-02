"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FinancialProfile } from "@/types/finance";

interface ProfileFormProps {
  initial?: Partial<FinancialProfile>;
  onSubmit: (profile: FinancialProfile) => void | Promise<void>;
  submitLabel?: string;
  disabled?: boolean;
}

export function ProfileForm({
  initial,
  onSubmit,
  submitLabel = "Simpan & Analisis",
  disabled,
}: ProfileFormProps) {
  const [income, setIncome] = useState(initial?.monthlyIncome ?? 0);
  const [debt, setDebt] = useState(initial?.totalDebt ?? 0);
  const [assets, setAssets] = useState(initial?.totalAssets ?? 0);
  const [dependents, setDependents] = useState(initial?.dependents ?? 0);
  const [age, setAge] = useState<number | "">(initial?.age ?? "");
  const [employment, setEmployment] = useState(initial?.employmentType ?? "swasta");

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      monthlyIncome: income,
      monthlyExpenses: initial?.monthlyExpenses ?? {},
      totalDebt: debt,
      totalAssets: assets,
      dependents,
      age: age === "" ? undefined : Number(age),
      employmentType: employment as FinancialProfile["employmentType"],
    });
  };

  return (
    <form onSubmit={handle} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Penghasilan & Profil</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="income">Penghasilan bulanan</Label>
            <RupiahInput value={income} onChange={setIncome} />
          </div>
          <div>
            <Label htmlFor="employment">Status pekerjaan</Label>
            <Select
              id="employment"
              value={employment}
              onChange={(e) => setEmployment(e.target.value as never)}
            >
              <option value="swasta">Karyawan Swasta</option>
              <option value="pns">PNS / ASN</option>
              <option value="wiraswasta">Wiraswasta</option>
              <option value="freelance">Freelance</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="dependents">Jumlah tanggungan</Label>
            <Input
              id="dependents"
              type="number"
              min={0}
              value={dependents}
              onChange={(e) => setDependents(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="age">Usia (opsional)</Label>
            <Input
              id="age"
              type="number"
              min={15}
              max={100}
              value={age}
              onChange={(e) =>
                setAge(e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aset & Utang</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Total aset (tabungan + investasi)</Label>
            <RupiahInput value={assets} onChange={setAssets} />
          </div>
          <div>
            <Label>Total utang aktif (KPR/KTA/kartu kredit)</Label>
            <RupiahInput value={debt} onChange={setDebt} />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" disabled={disabled}>
        {submitLabel}
      </Button>
    </form>
  );
}
