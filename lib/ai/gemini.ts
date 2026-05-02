import type { ChatMessage, FinancialProfile, HealthAnalysis } from "@/types/finance";
import { FINANCIAL_ANALYZER_SYSTEM } from "@/lib/prompts/financial-analyzer";
import {
  CHAT_COACH_BASE_SYSTEM,
  buildUserProfileContext,
} from "@/lib/prompts/chat-coach";
import { generateGeminiText, streamGeminiText } from "@/lib/ai/gemini-core";

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  const model = process.env.GEMINI_MODEL;
  if (!model) {
    throw new Error("GEMINI_MODEL is not set");
  }

  return {
    apiKey,
    model,
  };
}

function stripJsonFence(value: string) {
  return value.trim().replace(/^```json\s*|\s*```$/g, "");
}

export async function analyzeFinancialHealth(
  profile: FinancialProfile
): Promise<HealthAnalysis> {
  const totalExpenses = Object.values(profile.monthlyExpenses).reduce(
    (sum, value) => sum + value,
    0
  );
  const { apiKey, model } = getGeminiConfig();

  const text = await generateGeminiText({
    apiKey,
    model,
    systemInstruction: FINANCIAL_ANALYZER_SYSTEM,
    responseMimeType: "application/json",
    maxOutputTokens: 1500,
    temperature: 0.2,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Analisis kesehatan keuangan berikut:
- Penghasilan bulanan: Rp ${profile.monthlyIncome.toLocaleString("id-ID")}
- Total pengeluaran bulanan: Rp ${totalExpenses.toLocaleString("id-ID")}
- Breakdown pengeluaran: ${JSON.stringify(profile.monthlyExpenses)}
- Total utang aktif: Rp ${profile.totalDebt.toLocaleString("id-ID")}
- Total aset: Rp ${profile.totalAssets.toLocaleString("id-ID")}
- Tanggungan: ${profile.dependents} orang
- Status pekerjaan: ${profile.employmentType}${profile.age ? `\n- Usia: ${profile.age} tahun` : ""}

Berikan analisis dalam JSON sesuai struktur yang diminta.`,
          },
        ],
      },
    ],
  });

  return JSON.parse(stripJsonFence(text)) as HealthAnalysis;
}

export function chatWithCoachStream(
  messages: ChatMessage[],
  profile: FinancialProfile
) {
  const { apiKey, model } = getGeminiConfig();

  return streamGeminiText({
    apiKey,
    model,
    systemInstruction: `${CHAT_COACH_BASE_SYSTEM}\n\n${buildUserProfileContext(profile)}`,
    maxOutputTokens: 800,
    temperature: 0.5,
    contents: messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    })),
  });
}
