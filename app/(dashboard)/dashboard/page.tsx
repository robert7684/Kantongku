import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HealthScoreGauge } from "@/components/finance/HealthScoreGauge";
import { CashflowChart } from "@/components/finance/CashflowChart";
import { ExpenseForecastPanel } from "@/components/finance/ExpenseForecastPanel";
import { SidebarAd, ReferralCard } from "@/components/ads/BannerAd";
import { calculateEmergencyFund } from "@/lib/finance-calculator";
import { buildExpenseForecast, getMonthRange, summarizeTransactions } from "@/lib/transactions";
import { formatRupiah } from "@/lib/utils";
import type { Transaction } from "@/types/finance";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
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

  const { data: latestScore } = await supabase
    .from("health_scores")
    .select("*")
    .eq("user_id", user.id)
    .order("calculated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const month = getMonthRange();
  const { data: transactionRows } = await supabase
    .from("transactions")
    .select("id,user_id,amount,type,category,description,date,created_at")
    .eq("user_id", user.id)
    .gte("date", month.start)
    .lt("date", month.end)
    .order("date", { ascending: true });

  if (!profile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Selamat datang!</h1>
          <p className="text-gray-600">
            Mulai dengan mengisi profil keuanganmu untuk dapat skor & analisis AI.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Belum ada profil keuangan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Hanya butuh ~5 menit. Data kamu disimpan terenkripsi & tidak dijual ke pihak
              ketiga.
            </p>
            <Link href="/cashflow">
              <Button size="lg">
                <Sparkles className="h-4 w-4" /> Isi Profil & Dapat Skor
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const transactions = (transactionRows ?? []) as Transaction[];
  const transactionSummary = summarizeTransactions(transactions);
  const expenses =
    Object.keys(transactionSummary.expenses).length > 0
      ? transactionSummary.expenses
      : ((profile.monthly_expenses as Record<string, number>) ?? {});
  const monthlyIncome = transactionSummary.income || profile.monthly_income;
  const totalExpenses = Object.values(expenses).reduce((a, b) => a + b, 0);
  const surplus = monthlyIncome - totalExpenses;
  const emergency = calculateEmergencyFund(totalExpenses, profile.dependents ?? 0);
  const efRatio =
    emergency.targetAmount > 0
      ? Math.min(100, (profile.total_assets / emergency.targetAmount) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Halo, {user.email?.split("@")[0]}</h1>
        <p className="text-gray-600">Ringkasan kondisi keuanganmu hari ini.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Skor Kesehatan Keuangan</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
              <HealthScoreGauge
                score={latestScore?.score ?? 0}
                category={latestScore?.category ?? "Belum dianalisis"}
              />
              <div className="flex-1 space-y-2 text-sm">
                {latestScore?.ai_summary ? (
                  <p className="text-gray-700">{latestScore.ai_summary}</p>
                ) : (
                  <p className="text-gray-500">
                    Belum ada hasil analisis. Klik tombol di bawah untuk dapat insight AI.
                  </p>
                )}
                <Link href="/cashflow">
                  <Button size="sm" variant="outline" className="mt-2">
                    Update profil & analisis ulang
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Surplus bulanan" value={formatRupiah(surplus)} />
            <Stat
              label="Dana darurat"
              value={`${efRatio.toFixed(0)}% dari target`}
              sub={`Target: ${formatRupiah(emergency.targetAmount)}`}
            />
            <Stat label="Total aset" value={formatRupiah(profile.total_assets)} />
          </div>

          <ExpenseForecastPanel
            forecast={buildExpenseForecast(transactions, monthlyIncome)}
            expenseBreakdown={transactionSummary.expenses}
          />

          <Card>
            <CardHeader>
              <CardTitle>Breakdown Pengeluaran</CardTitle>
            </CardHeader>
            <CardContent>
              <CashflowChart data={expenses} />
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Link href="/transaksi">
              <Button variant="outline">Catat Transaksi</Button>
            </Link>
            <Link href="/simulasi">
              <Button variant="outline">Simulasi KPR</Button>
            </Link>
            <Link href="/chat">
              <Button>Tanya AI Coach</Button>
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <SidebarAd />
          <ReferralCard
            partner="Bibit"
            title="Mulai investasi reksa dana"
            description="Dari Rp 10.000, cocok untuk dana darurat di reksa dana pasar uang."
            ctaText="Pelajari lebih lanjut"
            ctaHref="https://bibit.id/?utm_source=aifinanceplanner"
          />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
        <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
        {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
      </CardContent>
    </Card>
  );
}
