import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { SimulasiTabs } from "./SimulasiTabs";
import { InContentAd } from "@/components/ads/BannerAd";

export const dynamic = "force-dynamic";

export default async function SimulasiPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("financial_profiles")
    .select("monthly_income, monthly_expenses")
    .eq("user_id", user.id)
    .maybeSingle();

  const expenses = (profile?.monthly_expenses as Record<string, number>) ?? {};
  const totalExpenses = Object.values(expenses).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Simulasi Keuangan</h1>
        <p className="text-gray-600">Hitung KPR, dana pensiun, & timeline tabungan.</p>
      </div>
      <SimulasiTabs
        monthlyIncome={profile?.monthly_income ?? 0}
        monthlyExpenses={totalExpenses}
      />
      <InContentAd />
    </div>
  );
}
