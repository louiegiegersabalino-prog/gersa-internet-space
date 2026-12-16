import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const component = readFileSync(new URL("../src/components/ConversationMessages.jsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../src/components/ConversationMessages.css", import.meta.url), "utf8");

describe("GERSA unified conversation presentation", () => {
  it("uses one shared message renderer in Overview, AI Studio, and floating assistant", () => {
    expect(app.match(/<ConversationMessages\\b/g)).toHaveLength(3);
    expect(app).toContain('import ConversationMessages from "./components/ConversationMessages";');
  });

  it("preserves provider labels, generated images, download links, storage status, and history errors", () => {
    for (const required of ["providerLabel(message)", "message.imageDataUrl", "Download image", "message.storageStatus", "historyError"]) {
      expect(component).toContain(required);
    }
  });

  it("uses one consistent accessible loading state for text and image work", () => {
    expect(component).toContain('role="log"');
    expect(component).toContain('aria-live="polite"');
    expect(component).toContain('role="status"');
    expect(component).toContain('busyMode === "image"');
  });

  it("keeps messages readable and responsive on narrow screens", () => {
    expect(styles).toContain("overflow-wrap: anywhere");
    expect(styles).toContain("@media (max-width: 700px)");
  });
});
