import { describe, expect, it } from "vitest";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./supabase-config.js";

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

  it("uses the public Vite Supabase settings when runtime aliases are absent", () => {
    expect(getSupabaseConfig({
      VITE_SUPABASE_URL: " https://preview-project.supabase.co/ ",
      VITE_SUPABASE_ANON_KEY: " public-preview-key "
    })).toEqual({
      supabaseUrl: "https://preview-project.supabase.co",
      anonKey: "public-preview-key"
    });
  });

  it("prefers explicit Pages runtime settings over Vite aliases", () => {
    expect(getSupabaseConfig({
      SUPABASE_URL: "https://runtime-project.supabase.co",
      SUPABASE_ANON_KEY: "runtime-key",
      VITE_SUPABASE_URL: "https://frontend-project.supabase.co",
      VITE_SUPABASE_ANON_KEY: "frontend-key"
    })).toEqual({
      supabaseUrl: "https://runtime-project.supabase.co",
      anonKey: "runtime-key"
    });
  });

  it("never treats a service-role key as the public anon key", () => {
    expect(getSupabaseConfig({
      SUPABASE_URL: "https://project.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "server-only-secret"
    })).toEqual({ errorCode: "SUPABASE_CONFIG_MISSING" });
  });

  it("returns only a stable diagnostic code for missing settings", () => {
    expect(getSupabaseConfig({
      SUPABASE_URL: "https://project.supabase.co"
    })).toEqual({ errorCode: "SUPABASE_CONFIG_MISSING" });
    expect(SUPABASE_CONFIGURATION_ERROR).toBe(
      "Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya."
    );
  });

  it.each([
    "not-a-url",
    "ftp://project.supabase.co",
    "https://user:password@project.supabase.co",
    "https://project.supabase.co?key=value",
    "https://project.supabase.co#fragment"
  ])("rejects invalid Supabase URL without exposing it: %s", supabaseUrl => {
    expect(getSupabaseConfig({
      SUPABASE_URL: supabaseUrl,
      SUPABASE_ANON_KEY: "public-key"
    })).toEqual({ errorCode: "SUPABASE_URL_INVALID" });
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
