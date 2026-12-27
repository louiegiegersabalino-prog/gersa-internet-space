import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(
  new URL("../src/App.jsx", import.meta.url),
  "utf8"
);

describe("GERSA AI Studio provider selector", () => {
  it("offers automatic and Gemini direct response modes only", () => {
    expect(appSource).toContain('const saved = window.localStorage.getItem("gersa.ai.provider");');
    expect(appSource).toContain('return ["auto", "gemini"].includes(saved) ? saved : "auto";');
    expect(appSource).toContain('value="auto"');
    expect(appSource).toContain('value="gemini"');
    expect(appSource).not.toContain('<option value="groq">');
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
});
