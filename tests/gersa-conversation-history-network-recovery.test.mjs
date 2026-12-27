import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(
  new URL("../src/App.jsx", import.meta.url),
  "utf8"
).replace(/\r\n/g, "\n");

describe("GERSA conversation history network recovery", () => {
  it("handles rejected history restoration requests and always clears loading state", () => {
    const start = appSource.indexOf("async function restoreConversationHistory()");
    const end = appSource.indexOf("\n    }\n\n    restoreConversationHistory();", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const restoreBlock = appSource.slice(start, end);
    expect(restoreBlock).toContain("try {");
    expect(restoreBlock).toContain("catch {");
    expect(restoreBlock).toContain("finally {");
    expect(restoreBlock).toContain("if (!cancelled) setHistoryLoading(false);");
    expect(restoreBlock).toContain("May problema sa connection habang nilo-load ang conversation history.");
    expect(restoreBlock).toContain("setHistoryLoading(false);");
  });

  it("handles rejected requests when opening a saved conversation and clears loading state", () => {
    const start = appSource.indexOf("async function openConversation(conversationId)");
    const end = appSource.indexOf("\n  function startNewConversation()", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const openBlock = appSource.slice(start, end);
    expect(openBlock).toContain("try {");
    expect(openBlock).toContain("catch {");
    expect(openBlock).toContain("finally {");
    expect(openBlock).toContain("setHistoryLoading(false);");
    expect(openBlock).toContain("May problema sa connection habang binubuksan ang conversation.");
  });
  it("re-checks account cancellation after asynchronous attachment hydration", () => {
    const start = appSource.indexOf("async function restoreConversationHistory()");
    const end = appSource.indexOf(String.fromCharCode(10) + "    }" + String.fromCharCode(10) + String.fromCharCode(10) + "    restoreConversationHistory();", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const restoreBlock = appSource.slice(start, end);
    const hydrateIndex = restoreBlock.indexOf("await hydrateChatMessages(messages || [], supabase)");
    const cancellationIndex = restoreBlock.indexOf("if (cancelled) return;", hydrateIndex);
    const publishIndex = restoreBlock.indexOf("setChatMessages(hydratedMessages)", hydrateIndex);

    expect(hydrateIndex).toBeGreaterThanOrEqual(0);
    expect(cancellationIndex).toBeGreaterThan(hydrateIndex);
    expect(publishIndex).toBeGreaterThan(cancellationIndex);
  });

});
