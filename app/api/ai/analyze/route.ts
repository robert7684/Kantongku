import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabase/server";
import { analyzeFinancialHealth } from "@/lib/ai/gemini";

export const runtime = "nodejs";
export const maxDuration = 30;

const ProfileSchema = z.object({
  monthlyIncome: z.number().int().min(0).max(1_000_000_000),
  monthlyExpenses: z.record(z.string(), z.number().min(0)),
  totalDebt: z.number().int().min(0),
  totalAssets: z.number().int().min(0),
  dependents: z.number().int().min(0).max(20),
  age: z.number().int().min(15).max(100).optional(),
  employmentType: z.enum(["pns", "swasta", "wiraswasta", "freelance"]),
});

export async function POST(request: NextRequest) {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Profil tidak valid", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  if (parsed.data.monthlyIncome === 0) {
    return NextResponse.json(
      { error: "Penghasilan bulanan wajib diisi" },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyzeFinancialHealth(parsed.data);

    await supabase.from("health_scores").insert({
      user_id: user.id,
      score: analysis.score,
      category: analysis.category,
      breakdown: analysis.breakdown,
      ai_summary: analysis.summary,
      top_issues: analysis.top_issues,
      quick_wins: analysis.quick_wins,
    });

    return NextResponse.json(analysis);
  } catch (e) {
    console.error("analyze error", e);
    return NextResponse.json(
      { error: "Gagal menganalisis keuangan. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
