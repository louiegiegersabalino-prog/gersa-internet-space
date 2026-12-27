import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(
  new URL("../src/App.jsx", import.meta.url),
  "utf8"
);
const dramaCreatorSource = readFileSync(
  new URL("../src/components/DramaCreator.jsx", import.meta.url),
  "utf8"
);

describe("GERSA AI Studio provider selector", () => {
  it("offers automatic, Gemini, and Groq response modes", () => {
    expect(appSource).toContain('const saved = window.localStorage.getItem("gersa.ai.provider");');
    expect(appSource).toContain('return ["auto", "gemini", "groq"].includes(saved) ? saved : "auto";');
    expect(appSource).toContain('value="auto"');
    expect(appSource).toContain('value="gemini"');
    expect(appSource).toContain('value="groq"');
  });

  it("keeps providers without configured API keys unavailable in the selector", () => {
    expect(appSource).toContain('value="openai" disabled');
    expect(appSource).toContain('value="anthropic" disabled');
  });

  it("sends an explicitly selected provider to the existing chat endpoint", () => {
    expect(appSource).toContain(
      '...(selectedAiProvider !== "auto" ? { provider: selectedAiProvider } : {})'
    );
  });

  it("keeps automatic mode provider-neutral so server defaults and fallback routing remain active", () => {
    expect(appSource).toContain('selectedAiProvider !== "auto"');
    expect(appSource).toContain('<option value="auto">Auto</option>');
  });

  it("does not hardcode Groq in Drama Creator; the server policy selects the default", () => {
    expect(dramaCreatorSource).not.toContain('provider: "groq"');
    expect(dramaCreatorSource).toContain('prompt: prompt.trim(), language: "Filipino"');
  });
});
