"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoalCard } from "@/components/finance/GoalCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { RupiahInput } from "@/components/ui/rupiah-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import type { FinancialGoal, GoalType } from "@/types/finance";
import { calculateGoalTimeline } from "@/lib/finance-calculator";
import { Plus } from "lucide-react";

const GOAL_TYPES: { value: GoalType; label: string }[] = [
  { value: "dana_darurat", label: "Dana Darurat" },
  { value: "rumah", label: "Rumah / KPR" },
  { value: "pensiun", label: "Pensiun" },
  { value: "liburan", label: "Liburan" },
  { value: "menikah", label: "Menikah" },
  { value: "pendidikan", label: "Pendidikan" },
  { value: "lainnya", label: "Lainnya" },
];

export function GoalsClient({ initialGoals }: { initialGoals: FinancialGoal[] }) {
  const router = useRouter();
  const [goals, setGoals] = useState(initialGoals);
  const [showForm, setShowForm] = useState(initialGoals.length === 0);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<GoalType>("dana_darurat");
  const [target, setTarget] = useState(0);
  const [current, setCurrent] = useState(0);
  const [contribution, setContribution] = useState(0);
  const [busy, setBusy] = useState(false);

  const timeline = calculateGoalTimeline({
    targetAmount: target,
    currentAmount: current,
    monthlyContribution: contribution,
  });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title || target <= 0) return;
    setBusy(true);
    const supabase = createSupabaseBrowser();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return;
    }
    const { data, error } = await supabase
      .from("financial_goals")
      .insert({
        user_id: user.id,
        title,
        type,
        target_amount: target,
        current_amount: current,
        monthly_contribution: contribution || null,
      })
      .select("*")
      .single();
    setBusy(false);
    if (!error && data) {
      setGoals([data as FinancialGoal, ...goals]);
      setTitle("");
      setTarget(0);
      setCurrent(0);
      setContribution(0);
      setShowForm(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{goals.length} target aktif</p>
        <Button size="sm" onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" /> Tambah Target
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Target Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Nama target</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Dana liburan ke Bali"
                  required
                />
              </div>
              <div>
                <Label>Kategori</Label>
                <Select value={type} onChange={(e) => setType(e.target.value as GoalType)}>
                  {GOAL_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Target nominal</Label>
                <RupiahInput value={target} onChange={setTarget} />
              </div>
              <div>
                <Label>Sudah terkumpul</Label>
                <RupiahInput value={current} onChange={setCurrent} />
              </div>
              <div>
                <Label>Setoran rutin / bulan</Label>
                <RupiahInput value={contribution} onChange={setContribution} />
              </div>
              {timeline.monthsNeeded > 0 && (
                <p className="sm:col-span-2 rounded-md bg-brand-50 p-3 text-sm text-brand-700">
                  Estimasi tercapai dalam{" "}
                  <strong>{timeline.monthsNeeded} bulan</strong> (
                  {timeline.yearsNeeded.toFixed(1)} tahun).
                </p>
              )}
              <div className="sm:col-span-2 flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? "Menyimpan…" : "Simpan Target"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {goals.map((g) => (
          <GoalCard key={g.id} goal={g} />
        ))}
      </div>

      {goals.length === 0 && !showForm && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-gray-500">
            Belum ada target. Klik <strong>Tambah Target</strong> untuk mulai.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
