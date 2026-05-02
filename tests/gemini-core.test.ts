import { describe, expect, it } from "vitest";
import { extractGeminiText } from "@/lib/ai/gemini-core";

describe("gemini core", () => {
  it("extracts text from Gemini candidates", () => {
    expect(
      extractGeminiText({
        candidates: [
          {
            content: {
              parts: [{ text: "Halo " }, { text: "Gemini" }],
            },
          },
        ],
      })
    ).toBe("Halo Gemini");
  });

  it("throws when Gemini returns no text", () => {
    expect(() => extractGeminiText({ candidates: [] })).toThrow(
      "Respons Gemini tidak berisi teks"
    );
  });
});
