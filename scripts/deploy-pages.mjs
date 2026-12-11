import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_NAME = "gersa-internet-space";
const DEPLOYMENT_URL_PATTERN =
  /https:\/\/[a-z0-9.-]+\.pages\.dev\b/gi;

export function maskValues(text, values) {
  return values
    .filter(value => typeof value === "string" && value.length > 0)
    .sort((left, right) => right.length - left.length)
    .reduce((output, value) => output.replaceAll(value, "[REDACTED]"), text);
}

export function getDeploymentUrl(output) {
  const urls = output.match(DEPLOYMENT_URL_PATTERN) || [];
  return urls.find(value => {
    const hostname = new URL(value).hostname;
    return hostname === `${PROJECT_NAME}.pages.dev` ||
      hostname.endsWith(`.${PROJECT_NAME}.pages.dev`);
  }) || "";
}

export function validateBranchName(branch) {
  return typeof branch === "string" &&
    branch.length > 0 &&
    branch.length <= 255 &&
    /^[A-Za-z0-9._/-]+$/.test(branch) &&
    !branch.startsWith("-") &&
    !branch.endsWith("/") &&
    !branch.includes("..");
}

function sleep(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function writeSummary({ branch, deploymentUrl, verificationStatus }) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;

  appendFileSync(
    summaryPath,
    [
      "## Cloudflare Pages deployment",
      "",
      `- Project: \`${PROJECT_NAME}\``,
      `- Branch: \`${branch}\``,
      `- URL: ${deploymentUrl}`,
      `- HTTP verification: ${verificationStatus}`,
      ""
    ].join("\n")
  );
}

export async function deployPages({
  branch = process.env.PAGES_BRANCH,
  commitSha = process.env.PAGES_COMMIT_SHA,
  deploymentDirectory = process.env.PAGES_DEPLOY_DIRECTORY || process.cwd(),
  wranglerBin = process.env.WRANGLER_BIN ||
    path.join(process.cwd(), "node_modules", ".bin", "wrangler"),
  environment = process.env,
  run = spawnSync,
  fetchPage = globalThis.fetch,
  log = console.log,
  attempts = 8,
  retryDelayMs = 2500
} = {}) {
  if (!environment.CLOUDFLARE_API_TOKEN || !environment.CLOUDFLARE_ACCOUNT_ID) {
    throw new Error("Cloudflare deployment credentials are missing.");
  }
  if (!validateBranchName(branch)) {
    throw new Error("The Pages deployment branch name is invalid.");
  }
  if (!/^[a-f0-9]{40}$/i.test(commitSha || "")) {
    throw new Error("The Pages deployment commit SHA is invalid.");
  }
  if (!existsSync(path.join(deploymentDirectory, "dist", "index.html"))) {
    throw new Error("Pages build output is missing dist/index.html.");
  }
  if (
    !existsSync(path.join(deploymentDirectory, "wrangler.jsonc")) ||
    !existsSync(path.join(deploymentDirectory, "functions"))
  ) {
    throw new Error("Pages deployment input must include wrangler.jsonc and functions/.");
  }

  const result = run(
    wranglerBin,
    [
      "pages",
      "deploy",
      "dist",
      "--cwd",
      deploymentDirectory,
      "--project-name",
      PROJECT_NAME,
      "--branch",
      branch,
      "--commit-hash",
      commitSha
    ],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: environment,
      maxBuffer: 10 * 1024 * 1024
    }
  );

  const sensitiveValues = [
    environment.CLOUDFLARE_API_TOKEN,
    environment.CLOUDFLARE_ACCOUNT_ID,
    environment.VITE_SUPABASE_URL,
    environment.VITE_SUPABASE_ANON_KEY
  ];
  const output = maskValues(
    `${result.stdout || ""}${result.stderr || ""}`,
    sensitiveValues
  ).trim();

  if (output) log(output);
  if (result.error) {
    throw new Error(`Wrangler could not run: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`Wrangler Pages deployment exited with status ${result.status}.`);
  }

  const deploymentUrl = getDeploymentUrl(output);
  if (!deploymentUrl) {
    throw new Error("Wrangler completed without reporting a Pages deployment URL.");
  }

  let lastStatus = "no response";
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchPage(deploymentUrl, {
        redirect: "follow",
        signal: AbortSignal.timeout(10000)
      });
      if (response.ok) {
        writeSummary({
          branch,
          deploymentUrl,
          verificationStatus: `HTTP ${response.status}`
        });
        log(`Verified deployment URL returned HTTP ${response.status}: ${deploymentUrl}`);
        return { branch, deploymentUrl, status: response.status };
      }
      lastStatus = `HTTP ${response.status}`;
    } catch (error) {
      lastStatus = error?.name === "TimeoutError"
        ? "request timed out"
        : "request failed";
    }

    if (attempt < attempts) await sleep(retryDelayMs);
  }

  writeSummary({
    branch,
    deploymentUrl,
    verificationStatus: `failed (${lastStatus})`
  });
  throw new Error(
    `Deployment was created, but its URL did not pass HTTP verification after ${attempts} attempts (${lastStatus}).`
  );
}

const scriptPath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  deployPages().catch(error => {
    const safeMessage = maskValues(error.message, [
      process.env.CLOUDFLARE_API_TOKEN,
      process.env.CLOUDFLARE_ACCOUNT_ID,
      process.env.VITE_SUPABASE_URL,
      process.env.VITE_SUPABASE_ANON_KEY
    ]);
    console.error(`[Cloudflare Pages deployment] ${safeMessage}`);
    process.exitCode = 1;
  });
}
