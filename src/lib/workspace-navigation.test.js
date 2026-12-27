import { describe, expect, it } from "vitest";
import {
  buildWorkspaceSectionUrl,
  getWorkspaceSectionFromSearch
} from "./workspace-navigation.js";

describe("GERSA workspace URL navigation", () => {
  it("defaults to overview when no workspace section is present", () => {
    expect(getWorkspaceSectionFromSearch("")).toBe("overview");
    expect(getWorkspaceSectionFromSearch("?tab=files")).toBe("overview");
  });

  it("restores only known workspace sections from the URL", () => {
    expect(getWorkspaceSectionFromSearch("?workspace=ai")).toBe("ai");
    expect(getWorkspaceSectionFromSearch("?workspace=meta-video")).toBe("meta-video");
    expect(getWorkspaceSectionFromSearch("?workspace=unknown")).toBe("overview");
  });

  it("updates the workspace query while preserving other query values and anchors", () => {
    expect(buildWorkspaceSectionUrl(
      "https://gersa.example/?invite=abc#member-home",
      "files"
    )).toBe("/?invite=abc&workspace=files#member-home");
  });

  it("replaces an existing workspace section without duplicating it", () => {
    expect(buildWorkspaceSectionUrl(
      "https://gersa.example/?workspace=ai&invite=abc",
      "settings"
    )).toBe("/?workspace=settings&invite=abc");
  });

  it("rejects unknown destinations instead of creating broken routes", () => {
    expect(() => buildWorkspaceSectionUrl("/", "not-a-section"))
      .toThrow("Unknown GERSA workspace section.");
  });
});
