import { NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabase/server";
import { chatWithCoachStream } from "@/lib/ai/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

const Body = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(40),
  profile: z.object({
    monthlyIncome: z.number().min(0),
    monthlyExpenses: z.record(z.string(), z.number().min(0)),
    totalDebt: z.number().min(0),
    totalAssets: z.number().min(0),
    dependents: z.number().min(0),
    age: z.number().min(15).max(100).optional(),
    employmentType: z.enum(["pns", "swasta", "wiraswasta", "freelance"]),
  }),
});

export async function POST(request: NextRequest) {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const parsed = Body.safeParse(body);
  if (!parsed.success) {
    return new Response("Invalid body", { status: 400 });
  }

  const stream = await chatWithCoachStream(parsed.data.messages, parsed.data.profile);

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const text of stream) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
          );
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (e) {
        console.error("chat stream error", e);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              text: "\n\n[Maaf, koneksi ke AI bermasalah.]",
            })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
