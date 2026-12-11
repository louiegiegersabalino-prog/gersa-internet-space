import { describe, expect, it } from "vitest";
import { getSupabaseConfig } from "./supabase-config.js";

describe("Pages Functions Supabase configuration", () => {
  it("trims valid settings and removes trailing URL slashes", () => {
    expect(getSupabaseConfig({
      SUPABASE_URL: " https://project.supabase.co/ ",
      SUPABASE_ANON_KEY: " public-key "
    })).toEqual({
      supabaseUrl: "https://project.supabase.co",
      anonKey: "public-key"
    });
  });

  it("returns setup guidance without exposing configuration values when settings are missing", () => {
    const result = getSupabaseConfig({
      SUPABASE_URL: "https://project.supabase.co"
    });

    expect(result.error).toContain("SUPABASE_URL and SUPABASE_ANON_KEY");
    expect(result.error).toContain("Production and Preview");
    expect(result.error).not.toContain("project.supabase.co");
  });

  it.each([
    "not-a-url",
    "ftp://project.supabase.co",
    "https://user:password@project.supabase.co",
    "https://project.supabase.co?key=value",
    "https://project.supabase.co#fragment"
  ])("rejects an invalid Supabase URL: %s", supabaseUrl => {
    const result = getSupabaseConfig({
      SUPABASE_URL: supabaseUrl,
      SUPABASE_ANON_KEY: "public-key"
    });

    expect(result.error).toContain("SUPABASE_URL must be a valid HTTP(S) URL");
    expect(result.error).not.toContain(supabaseUrl);
  });

  it("allows local HTTP Supabase URLs", () => {
    expect(getSupabaseConfig({
      SUPABASE_URL: "http://127.0.0.1:54321",
      SUPABASE_ANON_KEY: "public-key"
    })).toEqual({
      supabaseUrl: "http://127.0.0.1:54321",
      anonKey: "public-key"
    });
  });
});
