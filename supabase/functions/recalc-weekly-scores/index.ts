import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { generateGeminiText } from "../../../lib/ai/gemini-core.ts";
import { FINANCIAL_ANALYZER_SYSTEM } from "../../../lib/prompts/financial-analyzer.ts";
import type { HealthAnalysis } from "../../../types/finance.ts";

interface ProfileRow {
  user_id: string;
  monthly_income: number;
  monthly_expenses: Record<string, number> | null;
  total_debt: number | null;
  total_assets: number | null;
  dependents: number | null;
  age: number | null;
  employment_type: string | null;
}

function requiredEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

function buildPrompt(row: ProfileRow) {
  const monthlyExpenses = row.monthly_expenses ?? {};
  const totalExpenses = Object.values(monthlyExpenses).reduce(
    (sum, value) => sum + value,
    0
  );

  return `Analisis kesehatan keuangan berikut:
- Penghasilan bulanan: Rp ${row.monthly_income.toLocaleString("id-ID")}
- Total pengeluaran bulanan: Rp ${totalExpenses.toLocaleString("id-ID")}
- Breakdown pengeluaran: ${JSON.stringify(monthlyExpenses)}
- Total utang aktif: Rp ${(row.total_debt ?? 0).toLocaleString("id-ID")}
- Total aset: Rp ${(row.total_assets ?? 0).toLocaleString("id-ID")}
- Tanggungan: ${row.dependents ?? 0} orang
- Status pekerjaan: ${row.employment_type ?? "belum diisi"}${row.age ? `\n- Usia: ${row.age} tahun` : ""}

Berikan analisis dalam JSON sesuai struktur yang diminta.`;
}

function weekStart(date = new Date()) {
  const current = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = current.getUTCDay() || 7;
  current.setUTCDate(current.getUTCDate() - day + 1);
  return current.toISOString();
}

Deno.serve(async (request) => {
  const cronSecret = Deno.env.get("RECALC_WEEKLY_SCORES_SECRET");
  if (cronSecret && request.headers.get("x-cron-secret") !== cronSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(
    requiredEnv("SUPABASE_URL"),
    requiredEnv("SUPABASE_SERVICE_ROLE_KEY")
  );
  const geminiApiKey = requiredEnv("GEMINI_API_KEY");
  const geminiModel = requiredEnv("GEMINI_MODEL");
  const calculatedSince = weekStart();

  const { data: profiles, error: profileError } = await supabase
    .from("financial_profiles")
    .select(
      "user_id,monthly_income,monthly_expenses,total_debt,total_assets,dependents,age,employment_type"
    )
    .gt("monthly_income", 0);

  if (profileError) {
    return Response.json({ error: profileError.message }, { status: 500 });
  }

  let inserted = 0;
  let skipped = 0;
  const failures: Array<{ user_id: string; error: string }> = [];

  for (const row of (profiles ?? []) as ProfileRow[]) {
    const { data: existing, error: existingError } = await supabase
      .from("health_scores")
      .select("id")
      .eq("user_id", row.user_id)
      .gte("calculated_at", calculatedSince)
      .limit(1)
      .maybeSingle();

    if (existingError) {
      failures.push({ user_id: row.user_id, error: existingError.message });
      continue;
    }

    if (existing) {
      skipped += 1;
      continue;
    }

    try {
      const text = await generateGeminiText({
        apiKey: geminiApiKey,
        model: geminiModel,
        systemInstruction: FINANCIAL_ANALYZER_SYSTEM,
        responseMimeType: "application/json",
        maxOutputTokens: 1500,
        temperature: 0.2,
        contents: [{ role: "user", parts: [{ text: buildPrompt(row) }] }],
      });
      const analysis = JSON.parse(text.trim().replace(/^```json\s*|\s*```$/g, "")) as HealthAnalysis;

      const { error: insertError } = await supabase.from("health_scores").insert({
        user_id: row.user_id,
        score: analysis.score,
        category: analysis.category,
        breakdown: analysis.breakdown,
        ai_summary: analysis.summary,
        top_issues: analysis.top_issues,
        quick_wins: analysis.quick_wins,
      });

      if (insertError) throw insertError;
      inserted += 1;
    } catch (error) {
      failures.push({
        user_id: row.user_id,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return Response.json({ inserted, skipped, failures });
});
