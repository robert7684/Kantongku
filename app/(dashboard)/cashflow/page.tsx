import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { CashflowEditor } from "./CashflowEditor";

export const dynamic = "force-dynamic";

export default async function CashflowPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("financial_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profil Keuangan & Cashflow</h1>
        <p className="text-gray-600">
          Update profil kamu untuk dapat analisis AI yang akurat.
        </p>
      </div>
      <CashflowEditor
        initial={
          profile
            ? {
                monthlyIncome: profile.monthly_income,
                monthlyExpenses:
                  (profile.monthly_expenses as Record<string, number>) ?? {},
                totalDebt: profile.total_debt ?? 0,
                totalAssets: profile.total_assets ?? 0,
                dependents: profile.dependents ?? 0,
                age: profile.age ?? undefined,
                employmentType:
                  (profile.employment_type as "swasta") ?? "swasta",
              }
            : undefined
        }
      />
    </div>
  );
}
