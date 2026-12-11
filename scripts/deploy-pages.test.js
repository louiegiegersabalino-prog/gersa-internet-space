import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  deployPages,
  getDeploymentUrl,
  maskValues,
  validateBranchName
} from "./deploy-pages.mjs";

const temporaryDirectories = [];

function makeDeploymentDirectory() {
  const directory = mkdtempSync(path.join(os.tmpdir(), "gersa-pages-deploy-"));
  temporaryDirectories.push(directory);
  mkdirSync(path.join(directory, "dist"), { recursive: true });
  mkdirSync(path.join(directory, "functions"), { recursive: true });
  writeFileSync(path.join(directory, "dist", "index.html"), "<main>GERSA</main>");
  writeFileSync(path.join(directory, "wrangler.jsonc"), "{}");
  return directory;
}

afterEach(() => {
  while (temporaryDirectories.length) {
    rmSync(temporaryDirectories.pop(), { recursive: true, force: true });
  }
});

describe("Cloudflare Pages deployment helpers", () => {
  it("masks credentials in CLI output", () => {
    expect(maskValues(
      "token=secret account=acct",
      ["secret", "acct"]
    )).toBe("token=[REDACTED] account=[REDACTED]");
  });

  it("extracts a deployment URL from Wrangler output", () => {
    expect(getDeploymentUrl(
      "Other site: https://abc123.other-project.pages.dev " +
      "Deployment complete! https://abc123.gersa-internet-space.pages.dev"
    )).toBe("https://abc123.gersa-internet-space.pages.dev");
    expect(getDeploymentUrl(
      "https://abc123.other-project.pages.dev"
    )).toBe("");
  });

  it.each([
    ["main", true],
    ["feature/deploy-preview", true],
    ["--help", false],
    ["../main", false],
    ["", false]
  ])("validates branch %j as %s", (branch, expected) => {
    expect(validateBranchName(branch)).toBe(expected);
  });

  it("deploys using the supplied Wrangler config and verifies the returned URL", async () => {
    const deploymentDirectory = makeDeploymentDirectory();
    const run = vi.fn().mockReturnValue({
      status: 0,
      stdout: "Deployment complete! https://abc123.gersa-internet-space.pages.dev",
      stderr: ""
    });
    const fetchPage = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    const log = vi.fn();

    await expect(deployPages({
      branch: "feature/preview",
      commitSha: "a".repeat(40),
      deploymentDirectory,
      wranglerBin: "/trusted/wrangler",
      environment: {
        CLOUDFLARE_API_TOKEN: "cloudflare-token",
        CLOUDFLARE_ACCOUNT_ID: "account-id"
      },
      run,
      fetchPage,
      log,
      attempts: 1
    })).resolves.toEqual({
      branch: "feature/preview",
      deploymentUrl: "https://abc123.gersa-internet-space.pages.dev",
      status: 200
    });

    expect(run).toHaveBeenCalledWith(
      "/trusted/wrangler",
      [
        "pages", "deploy", "dist", "--cwd", deploymentDirectory,
        "--project-name", "gersa-internet-space",
        "--branch", "feature/preview",
        "--commit-hash", "a".repeat(40)
      ],
      expect.objectContaining({
        env: {
          CLOUDFLARE_API_TOKEN: "cloudflare-token",
          CLOUDFLARE_ACCOUNT_ID: "account-id"
        }
      })
    );
    expect(fetchPage).toHaveBeenCalledWith(
      "https://abc123.gersa-internet-space.pages.dev",
      expect.objectContaining({ redirect: "follow" })
    );
  });

  it("fails safely when Wrangler fails without echoing credentials", async () => {
    const deploymentDirectory = makeDeploymentDirectory();
    const log = vi.fn();

    await expect(deployPages({
      branch: "main",
      commitSha: "b".repeat(40),
      deploymentDirectory,
      environment: {
        CLOUDFLARE_API_TOKEN: "private-token",
        CLOUDFLARE_ACCOUNT_ID: "account-id",
        VITE_SUPABASE_ANON_KEY: "public-anon-key"
      },
      run: () => ({
        status: 1,
        stdout: "deploy failed private-token public-anon-key",
        stderr: ""
      }),
      log,
      attempts: 1
    })).rejects.toThrow("Wrangler Pages deployment exited with status 1.");

    expect(log).toHaveBeenCalledWith(
      "deploy failed [REDACTED] [REDACTED]"
    );
  });

  it("retries the deployment URL health check and reports an unreachable deployment", async () => {
    const deploymentDirectory = makeDeploymentDirectory();
    const fetchPage = vi.fn()
      .mockResolvedValueOnce(new Response("warming up", { status: 503 }))
      .mockResolvedValueOnce(new Response("ready", { status: 200 }));

    await expect(deployPages({
      branch: "main",
      commitSha: "c".repeat(40),
      deploymentDirectory,
      environment: {
        CLOUDFLARE_API_TOKEN: "cloudflare-token",
        CLOUDFLARE_ACCOUNT_ID: "account-id"
      },
      run: () => ({
        status: 0,
        stdout: "https://abc123.gersa-internet-space.pages.dev",
        stderr: ""
      }),
      fetchPage,
      log: vi.fn(),
      attempts: 2,
      retryDelayMs: 0
    })).resolves.toMatchObject({ status: 200 });

    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("does not claim deployment verification when the URL remains unavailable", async () => {
    const deploymentDirectory = makeDeploymentDirectory();
    const fetchPage = vi.fn().mockResolvedValue(
      new Response("denied", { status: 403 })
    );

    await expect(deployPages({
      branch: "main",
      commitSha: "d".repeat(40),
      deploymentDirectory,
      environment: {
        CLOUDFLARE_API_TOKEN: "cloudflare-token",
        CLOUDFLARE_ACCOUNT_ID: "account-id"
      },
      run: () => ({
        status: 0,
        stdout: "https://abc123.gersa-internet-space.pages.dev",
        stderr: ""
      }),
      fetchPage,
      log: vi.fn(),
      attempts: 2,
      retryDelayMs: 0
    })).rejects.toThrow("HTTP verification after 2 attempts (HTTP 403)");
  });
});
