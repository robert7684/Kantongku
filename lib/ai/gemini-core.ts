export interface GeminiContent {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

interface GeminiGenerateOptions {
  apiKey: string;
  model: string;
  systemInstruction?: string;
  contents: GeminiContent[];
  maxOutputTokens?: number;
  temperature?: number;
  responseMimeType?: "application/json" | "text/plain";
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } })
  .process?.env;

const GEMINI_API_BASE =
  env?.GEMINI_API_BASE_URL ?? "https://generativelanguage.googleapis.com/v1beta";

function buildBody(options: GeminiGenerateOptions) {
  return {
    contents: options.contents,
    ...(options.systemInstruction
      ? { systemInstruction: { parts: [{ text: options.systemInstruction }] } }
      : {}),
    generationConfig: {
      ...(options.maxOutputTokens
        ? { maxOutputTokens: options.maxOutputTokens }
        : {}),
      ...(typeof options.temperature === "number"
        ? { temperature: options.temperature }
        : {}),
      ...(options.responseMimeType
        ? { responseMimeType: options.responseMimeType }
        : {}),
    },
  };
}

function endpoint(model: string, method: "generateContent" | "streamGenerateContent") {
  return `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:${method}`;
}

export function extractGeminiText(response: GeminiResponse): string {
  const text =
    response.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? "";

  if (!text.trim()) {
    throw new Error(response.error?.message ?? "Respons Gemini tidak berisi teks");
  }

  return text;
}

export async function generateGeminiText(
  options: GeminiGenerateOptions
): Promise<string> {
  const response = await fetch(endpoint(options.model, "generateContent"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": options.apiKey,
    },
    body: JSON.stringify(buildBody(options)),
  });

  const json = (await response.json().catch(() => ({}))) as GeminiResponse;
  if (!response.ok) {
    throw new Error(json.error?.message ?? "Gagal memanggil Gemini API");
  }

  return extractGeminiText(json);
}

export async function* streamGeminiText(
  options: GeminiGenerateOptions
): AsyncGenerator<string> {
  const response = await fetch(`${endpoint(options.model, "streamGenerateContent")}?alt=sse`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": options.apiKey,
    },
    body: JSON.stringify(buildBody(options)),
  });

  if (!response.ok || !response.body) {
    const json = (await response.json().catch(() => ({}))) as GeminiResponse;
    throw new Error(json.error?.message ?? "Gagal membuka stream Gemini API");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      const dataLines = frame
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim());

      if (dataLines.length === 0) continue;

      const payload = dataLines.join("\n");
      if (payload === "[DONE]") return;

      const chunk = JSON.parse(payload) as GeminiResponse;
      const text =
        chunk.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("") ?? "";

      if (text) yield text;
    }
  }
}
