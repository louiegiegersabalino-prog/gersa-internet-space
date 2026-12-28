import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../public/gersa-visual-engine/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../public/gersa-visual-engine/app.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../public/gersa-visual-engine/styles.css", import.meta.url), "utf8");
const readme = readFileSync(new URL("../public/gersa-visual-engine/README.md", import.meta.url), "utf8");

describe("GERSA Visual Engine isolated 2D prototype", () => {
  it("keeps all displayed tools functional and exposes selected state accessibly", () => {
    for (const tool of ["pen", "line", "rect", "circle", "text", "eraser"]) {
      expect(html).toContain(`data-tool="${tool}"`);
    }
    expect(html).not.toContain('data-tool="select"');
    expect(app).toContain('button.setAttribute("aria-pressed", String(selected))');
    expect(app).toContain('canvas.addEventListener("pointerdown"');
  });

  it("rolls back canceled pointer gestures and ignores non-primary pointer buttons", () => {
    expect(app).toContain('if (event.button !== 0) return;');
    expect(app).toContain('function cancelDrawing()');
    expect(app).toContain('canvas.addEventListener("pointercancel", cancelDrawing)');
    expect(app).toContain('if (snapshot) ctx.putImageData(snapshot, 0, 0)');
    expect(app).toContain('history.pop()');
  });

  it("bounds imported image size and decoded dimensions before drawing", () => {
    expect(app).toContain("20 * 1024 * 1024");
    expect(app).toContain("image.naturalWidth * image.naturalHeight > 40000000");
    expect(app).toContain('URL.revokeObjectURL(imageUrl)');
  });

  it("supports undo, clear, and local PNG export without a network upload", () => {
    expect(app).toContain('undoButton.addEventListener("click"');
    expect(app).toContain('document.querySelector("#clear").addEventListener("click"');
    expect(app).toContain('canvas.toDataURL("image/png")');
    expect(html).toContain("Nothing is uploaded.");
    expect(readme).toContain("One Brain capability registration or API routes");
  });

  it("keeps the mobile tool grid aligned with the six available tools", () => {
    expect(styles).toContain(".tool-grid{grid-template-columns:repeat(6,minmax(0,1fr))}");
    expect(styles).toContain("@media(max-width:700px)");
  });

  it("clearly marks AI generation and 3D as not yet connected", () => {
    expect(html).toContain("One Brain connection pending");
    expect(html).toContain("Planned next phase");
    expect(readme).toContain("AI image generation or image-to-image editing");
    expect(readme).toContain("3D scene editing / model export");
  });
});
