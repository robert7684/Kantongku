import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { AIChatCoach } from "@/components/chat/AIChatCoach";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { FinancialProfile } from "@/types/finance";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: row } = await supabase
    .from("financial_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!row) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">AI Coach</h1>
        <Card>
          <CardHeader>
            <CardTitle>Profil belum diisi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Untuk dapat jawaban yang dipersonalisasi, isi profil keuanganmu dulu.
            </p>
            <Link href="/cashflow">
              <Button>Isi Profil Sekarang</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const profile: FinancialProfile = {
    monthlyIncome: row.monthly_income,
    monthlyExpenses: (row.monthly_expenses as Record<string, number>) ?? {},
    totalDebt: row.total_debt ?? 0,
    totalAssets: row.total_assets ?? 0,
    dependents: row.dependents ?? 0,
    age: row.age ?? undefined,
    employmentType: row.employment_type ?? "swasta",
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">AI Coach</h1>
        <p className="text-gray-600">
          Tanya bebas, jawaban dipersonalisasi sesuai profil kamu. Streaming response.
        </p>
      </div>
      <AIChatCoach profile={profile} />
    </div>
  );
}
