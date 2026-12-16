import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const composer = readFileSync(new URL("../src/components/ChatComposer.jsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../src/components/ChatComposer.css", import.meta.url), "utf8");

describe("GERSA unified chat composer", () => {
  it("uses the same shared composer in the home, AI Studio, and floating AI Assistant", () => {
    expect(app.match(/<ChatComposer\\b/g)).toHaveLength(3);
    expect(app).toContain('import ChatComposer from "./components/ChatComposer";');
    expect(app).not.toContain('className="gersa-home-prompt"');
    expect(app).not.toContain('className="ai-studio-composer"');
    expect(app).not.toContain('className="chat-composer"');
  });

  it("wires the same message, send, image action, and busy state at every entry point", () => {
    expect(app.match(/value={chatInput}/g)).toHaveLength(3);
    expect(app.match(/onChange={setChatInput}/g)).toHaveLength(3);
    expect(app.match(/onSubmit={sendChat}/g)).toHaveLength(3);
    expect(app.match(/onGenerateImage={generateImage}/g)).toHaveLength(3);
    const composerUses = app.match(/<ChatComposer\\b[\\s\\S]*?\\/>/g) || [];
    expect(composerUses).toHaveLength(3);
    for (const use of composerUses) expect(use).toContain("disabled={chatBusy}");
  });

  it("provides one consistent accessible textarea and the same two actions", () => {
    expect(composer).toContain('className="gersa-chat-composer"');
    expect(composer).toContain('aria-label="Message GERSA One Brain"');
    expect(composer).toContain('placeholder={disabled ? "GERSA AI is preparing a response..." : "Message GERSA One Brain..."}');
    expect(composer).toContain('aria-label="Generate image"');
    expect(composer).toContain('aria-label="Send message"');
    expect(composer).toContain("maxLength={10000}");
  });

  it("keeps the shared composer responsive and keyboard accessible", () => {
    expect(styles).toContain("@media (max-width: 700px)");
    expect(styles).toContain(".gersa-chat-composer-actions button:focus-visible");
    expect(styles).toContain(".gersa-chat-composer textarea:focus-visible");
  });
});
