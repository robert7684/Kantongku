import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  let body: { slot?: string; page?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!body.slot || typeof body.slot !== "string") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Best-effort logging — JANGAN block ad rendering kalau gagal
  try {
    await supabase.from("ad_impressions").insert({
      user_id: user?.id ?? null,
      ad_slot: body.slot.slice(0, 64),
      page_path: (body.page ?? "").slice(0, 256),
      user_agent: request.headers.get("user-agent")?.slice(0, 256) ?? null,
    });
  } catch {
    // ignore
  }

  return NextResponse.json({ ok: true });
}
