"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InContentAd } from "@/components/ads/BannerAd";
import { HealthScoreGauge } from "@/components/finance/HealthScoreGauge";
import { ProfileForm } from "@/components/finance/ProfileForm";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import type { FinancialProfile, HealthAnalysis } from "@/types/finance";
import { Loader2 } from "lucide-react";

interface CashflowEditorProps {
  initial?: FinancialProfile;
}

export function CashflowEditor({ initial }: CashflowEditorProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [analysis, setAnalysis] = useState<HealthAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(profile: FinancialProfile) {
    setBusy(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowser();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesi habis, silakan masuk lagi.");

      const { error: upErr } = await supabase
        .from("financial_profiles")
        .upsert(
          {
            user_id: user.id,
            monthly_income: profile.monthlyIncome,
            monthly_expenses: profile.monthlyExpenses,
            total_debt: profile.totalDebt,
            total_assets: profile.totalAssets,
            dependents: profile.dependents,
            age: profile.age ?? null,
            employment_type: profile.employmentType,
          },
          { onConflict: "user_id" }
        );
      if (upErr) throw upErr;

      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Gagal menganalisis");
      }
      const data = (await res.json()) as HealthAnalysis;
      setAnalysis(data);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <ProfileForm
        initial={initial}
        onSubmit={handleSubmit}
        disabled={busy}
        submitLabel={busy ? "Menganalisis..." : "Simpan Profil & Analisis AI"}
      />

      {busy && (
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" /> AI sedang menganalisis profil kamu...
        </div>
      )}

      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {analysis && (
        <>
          <InContentAd />
          <Card>
            <CardHeader>
              <CardTitle>Hasil Analisis AI</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-3">
              <div className="flex justify-center lg:col-span-1">
                <HealthScoreGauge score={analysis.score} category={analysis.category} />
              </div>
              <div className="space-y-4 lg:col-span-2">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700">Ringkasan</h3>
                  <p className="mt-1 text-sm text-gray-700">{analysis.summary}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(analysis.breakdown).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-md border border-gray-100 bg-gray-50 p-3"
                    >
                      <p className="text-xs uppercase text-gray-500">
                        {key.replace("_", " ")}
                      </p>
                      <p className="text-lg font-bold">{val}/100</p>
                    </div>
                  ))}
                </div>
                {analysis.top_issues.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">Isu Utama</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700">
                      {analysis.top_issues.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {analysis.quick_wins.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Quick Wins minggu ini
                    </h3>
                    <ul className="mt-1 space-y-1 text-sm text-gray-700">
                      {analysis.quick_wins.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Badge variant="success" className="mt-0.5">
                            OK
                          </Badge>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="rounded-md border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-800">
                  {analysis.disclaimer}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
