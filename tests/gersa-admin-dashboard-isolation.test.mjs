import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const adminDashboard = readFileSync(new URL("../src/components/AdminDashboard.jsx", import.meta.url), "utf8");
const middleware = readFileSync(new URL("../functions/api/_middleware.js", import.meta.url), "utf8");
const auditHandler = readFileSync(new URL("../functions/api/self-audit.js", import.meta.url), "utf8");

describe("GERSA separate administrator dashboard", () => {
  it("does not mount or import Self-Audit inside the member workspace", () => {
    expect(app).not.toMatch(/import\\s+SelfAudit\\s+from/);
    expect(app).not.toMatch(/activeSection\\s*===\\s*["']self-audit["']/);
    expect(app).not.toMatch(/id:\\s*["']self-audit["']/);
    expect(app).not.toMatch(/isGersaSelfAuditRequest|formatGersaSelfAuditReport/);
  });

  it("exposes the separate dashboard entry only to a verified admin session", () => {
    expect(app).toMatch(/isGersaAdmin\\s*&&\\s*<button[^>]*>[\\s\\S]*?Admin Dashboard/);
    expect(app).toMatch(/isAdminRoute\\s*&&\\s*session\\s*&&\\s*isGersaAdmin/);
    expect(app).toMatch(/isAdminRoute\\s*&&\\s*session\\s*&&\\s*!isGersaAdmin/);
  });

  it("renders Self-Audit only inside the separate admin dashboard component", () => {
    expect(adminDashboard).toMatch(/import SelfAudit from ["']\\.\\/SelfAudit["']/);
    expect(adminDashboard).toMatch(/<SelfAudit\\s*\\/>/);
    expect(adminDashboard).toMatch(/Admin Dashboard/);
  });

  it("protects the audit endpoint in middleware and again in the handler", () => {
    expect(middleware).toMatch(/user\\?\\.app_metadata\\?\\.role !== ["']admin["']/);
    expect(auditHandler).toMatch(/user\\?\\.app_metadata\\?\\.role !== ["']admin["']/);
  });
});
