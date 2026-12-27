import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");

function blockBetween(startMarker, endMarker) {
  const start = app.indexOf(startMarker);
  const end = app.indexOf(endMarker, start);
  expect(start, `Missing start marker: ${startMarker}`).toBeGreaterThanOrEqual(0);
  expect(end, `Missing end marker: ${endMarker}`).toBeGreaterThan(start);
  return app.slice(start, end);
}

describe("GERSA auth session lifecycle isolation", () => {
  it("subscribes to auth changes before resolving the initial session", () => {
    const authEffect = blockBetween(
      "let authEventReceived = false;",
      "return () => listener.subscription.unsubscribe();"
    );
    expect(authEffect.indexOf("const { data: listener }")).toBeLessThan(
      authEffect.indexOf("supabase.auth.getSession()")
    );
    expect(authEffect).toContain("if (!authEventReceived) applySession(data.session)");
    expect(authEffect).toContain("authEventReceived = true");
  });

  it("increments the auth generation and invalidates history/chat work when the user changes", () => {
    const authEffect = blockBetween(
      "let authEventReceived = false;",
      "return () => listener.subscription.unsubscribe();"
    );
    expect(authEffect).toContain("authGenerationRef.current += 1");
    expect(authEffect).toContain("conversationLoadRequestRef.current += 1");
    expect(authEffect).toContain("setChatBusy(false)");
    expect(authEffect).toContain("setChatBusyMode(null)");
  });

  it("prevents stale chat responses from updating the active account UI", () => {
    const sendChat = blockBetween("async function sendChat(event)", "const isGersaAdmin");
    expect(sendChat).toContain("const requestGeneration = authGenerationRef.current");
    expect(sendChat).toContain("const requestUserId = session.user.id");
    expect(sendChat).toContain("const isCurrentRequest = () => authGenerationRef.current === requestGeneration");
    expect(sendChat).toContain("if (!isCurrentRequest()) return;");
    expect(sendChat).toContain("if (isCurrentRequest()) {");
    expect(sendChat.indexOf("await response.text()")).toBeLessThan(
      sendChat.indexOf("if (!isCurrentRequest()) return;", sendChat.indexOf("await response.text()"))
    );
  });

  it("binds conversation creation and message persistence to the initiating account generation", () => {
    const createConversation = blockBetween("async function createConversation(", "async function saveChatMessage(");
    const saveMessage = blockBetween("async function saveChatMessage(", "async function openConversation(");
    expect(createConversation).toContain("const requestUserId = session.user.id");
    expect(createConversation).toContain("authUserIdRef.current !== requestUserId");
    expect(createConversation).toContain("insert({ user_id: requestUserId, title })");
    expect(saveMessage).toContain("user_id: requestUserId");
    expect(saveMessage).toContain("authGenerationRef.current !== requestGeneration");
    expect(saveMessage).toContain(".eq(\"user_id\", requestUserId)");
  });
});
