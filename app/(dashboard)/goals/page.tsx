import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { GoalsClient } from "./GoalsClient";
import type { FinancialGoal } from "@/types/finance";

export const dynamic = "force-dynamic";

export default async function GoalsPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("financial_goals")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Target Keuangan</h1>
        <p className="text-gray-600">Buat target & lacak progresnya tiap bulan.</p>
      </div>
      <GoalsClient initialGoals={(data ?? []) as FinancialGoal[]} />
    </div>
  );
}
