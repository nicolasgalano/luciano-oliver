#!/usr/bin/env node
// lighthouse-audit.mjs
//
// Orchestrates a local Lighthouse audit against the production build of
// the portfolio (`npm start`) for two routes:
//
//   1. /              (home)
//   2. /work/<slug>   (first project alphabetically — resolved dynamically
//                      from content/projects/*.mdx)
//
// Writes a small summary to `progress/lighthouse-results.json` (R15) and
// keeps the raw Lighthouse reports in `progress/lighthouse-raw-*.json`
// (gitignored per R19).
//
// Restriction (R18): NO npm dependencies allowed. Lighthouse is invoked
// exclusively via `npx --yes lighthouse@latest`. The script only uses
// Node built-ins.
//
// Usage:
//   node scripts/lighthouse-audit.mjs            # default port 3000
//   node scripts/lighthouse-audit.mjs --port 4000
//
// Exit codes:
//   0  — All thresholds pass; JSON written.
//   1  — One or more scores below threshold OR errorsInConsole > 0.
//   2  — Orchestration error (build missing, server failed to start, etc.).

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");

const NEXT_BUILD_DIR = path.join(repoRoot, ".next");
const CONTENT_PROJECTS_DIR = path.join(repoRoot, "content", "projects");
const PROGRESS_DIR = path.join(repoRoot, "progress");
const RAW_HOME = path.join(PROGRESS_DIR, "lighthouse-raw-home.json");
const RAW_PROJECT = path.join(PROGRESS_DIR, "lighthouse-raw-project.json");
const RESULTS_FILE = path.join(PROGRESS_DIR, "lighthouse-results.json");

const THRESHOLDS = {
  performance: 90,
  accessibility: 95,
  bestPractices: 95,
  seo: 95,
};

// --- CLI args ---------------------------------------------------------------

function parsePort() {
  const args = process.argv.slice(2);
  const idx = args.indexOf("--port");
  if (idx !== -1 && args[idx + 1]) {
    const n = Number(args[idx + 1]);
    if (Number.isInteger(n) && n > 0) return n;
  }
  return 3000;
}

const PORT = parsePort();
const BASE_URL = `http://localhost:${PORT}`;

// --- Helpers ----------------------------------------------------------------

function log(msg) {
  // eslint-disable-next-line no-console
  console.log(`[lighthouse-audit] ${msg}`);
}

function logError(msg) {
  // eslint-disable-next-line no-console
  console.error(`[lighthouse-audit] ERROR: ${msg}`);
}

function exit(code, msg) {
  if (msg) {
    if (code === 0) log(msg);
    else logError(msg);
  }
  process.exit(code);
}

function resolveFirstSlug() {
  if (!existsSync(CONTENT_PROJECTS_DIR)) {
    return null;
  }
  const entries = readdirSync(CONTENT_PROJECTS_DIR)
    .filter((name) => name.endsWith(".mdx"))
    .sort((a, b) => a.localeCompare(b));
  if (entries.length === 0) return null;
  return entries[0].replace(/\.mdx$/, "");
}

async function waitForServer(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { method: "GET" });
      if (res.status === 200) return true;
    } catch {
      // Server not ready yet.
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function runLighthouse(url, outputPath) {
  log(`Running Lighthouse against ${url} → ${path.basename(outputPath)}`);
  const result = spawnSync(
    "npx",
    [
      "--yes",
      "lighthouse@latest",
      url,
      "--output=json",
      `--output-path=${outputPath}`,
      "--chrome-flags=--headless=new --no-sandbox",
      "--quiet",
    ],
    {
      cwd: repoRoot,
      stdio: "inherit",
      env: process.env,
    },
  );
  if (result.error) {
    throw new Error(
      `Failed to invoke npx lighthouse@latest: ${result.error.message}`,
    );
  }
  if (typeof result.status === "number" && result.status !== 0) {
    throw new Error(
      `npx lighthouse@latest exited with code ${result.status} for ${url}`,
    );
  }
  if (!existsSync(outputPath)) {
    throw new Error(`Lighthouse did not produce ${outputPath}`);
  }
}

function parseLighthouseReport(rawPath) {
  const raw = JSON.parse(readFileSync(rawPath, "utf8"));
  const categories = raw.categories ?? {};
  const audits = raw.audits ?? {};

  const score = (key) => {
    const c = categories[key];
    if (!c || typeof c.score !== "number") {
      throw new Error(
        `Lighthouse report at ${rawPath} missing category "${key}" or score is null`,
      );
    }
    return Math.round(c.score * 100);
  };

  const errorsAudit = audits["errors-in-console"];
  let errorsInConsole = 0;
  if (errorsAudit && errorsAudit.details && Array.isArray(errorsAudit.details.items)) {
    errorsInConsole = errorsAudit.details.items.length;
  }

  return {
    lighthouseVersion: raw.lighthouseVersion ?? "unknown",
    scores: {
      performance: score("performance"),
      accessibility: score("accessibility"),
      bestPractices: score("best-practices"),
      seo: score("seo"),
    },
    errorsInConsole,
  };
}

function checkThresholds(pageLabel, scores, errorsInConsole) {
  const failures = [];
  for (const [metric, min] of Object.entries(THRESHOLDS)) {
    if (scores[metric] < min) {
      failures.push(`${pageLabel}.${metric} = ${scores[metric]} (< ${min})`);
    }
  }
  if (errorsInConsole !== 0) {
    failures.push(`${pageLabel}.errorsInConsole = ${errorsInConsole} (expected 0)`);
  }
  return failures;
}

// --- Main -------------------------------------------------------------------

async function main() {
  // Step 1: precondition — production build exists.
  if (!existsSync(NEXT_BUILD_DIR)) {
    exit(2, 'Run "npm run build" first');
    return;
  }

  // Step 2: resolve first project slug.
  const slug = resolveFirstSlug();
  if (!slug) {
    exit(
      2,
      `No project found in content/projects/. Cannot audit /work/[slug].`,
    );
    return;
  }
  log(`First project slug resolved: ${slug}`);

  // Step 3: ensure progress/ exists.
  mkdirSync(PROGRESS_DIR, { recursive: true });

  // Step 4: spawn `npm start` in the background.
  log(`Starting "npm start" on port ${PORT}…`);
  const server = spawn("npm", ["start", "--", "--port", String(PORT)], {
    cwd: repoRoot,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(PORT) },
    detached: false,
  });

  let serverFailed = false;
  server.on("error", (err) => {
    serverFailed = true;
    logError(`Failed to spawn npm start: ${err.message}`);
  });

  const killServer = () => {
    if (server.pid && !server.killed) {
      try {
        process.kill(server.pid, "SIGTERM");
      } catch {
        /* already gone */
      }
    }
  };
  process.on("exit", killServer);
  process.on("SIGINT", () => {
    killServer();
    process.exit(130);
  });

  try {
    // Step 5: wait for the server to respond.
    const ready = await waitForServer(`${BASE_URL}/`, 30_000);
    if (!ready) {
      if (serverFailed) {
        throw new Error("npm start failed to spawn");
      }
      throw new Error(
        `Timed out waiting for ${BASE_URL}/ to return HTTP 200 (30s)`,
      );
    }
    log(`Server is up at ${BASE_URL}/`);

    // Step 6: run Lighthouse for both URLs.
    const homeUrl = `${BASE_URL}/`;
    const projectUrl = `${BASE_URL}/work/${slug}`;

    runLighthouse(homeUrl, RAW_HOME);
    runLighthouse(projectUrl, RAW_PROJECT);

    // Step 7: parse both raw reports.
    const homeReport = parseLighthouseReport(RAW_HOME);
    const projectReport = parseLighthouseReport(RAW_PROJECT);

    // Step 8: build summary JSON (R15 shape).
    const summary = {
      generatedAt: new Date().toISOString(),
      lighthouseVersion: homeReport.lighthouseVersion,
      environment: "local-npm-start",
      pages: {
        home: {
          url: homeUrl,
          scores: homeReport.scores,
          errorsInConsole: homeReport.errorsInConsole,
        },
        projectDetail: {
          url: projectUrl,
          scores: projectReport.scores,
          errorsInConsole: projectReport.errorsInConsole,
        },
      },
    };

    writeFileSync(RESULTS_FILE, `${JSON.stringify(summary, null, 2)}\n`, "utf8");
    log(`Wrote summary to ${path.relative(repoRoot, RESULTS_FILE)}`);

    // Step 9: enforce thresholds.
    const homeFailures = checkThresholds(
      "home",
      homeReport.scores,
      homeReport.errorsInConsole,
    );
    const projectFailures = checkThresholds(
      "projectDetail",
      projectReport.scores,
      projectReport.errorsInConsole,
    );
    const allFailures = [...homeFailures, ...projectFailures];

    log("Scores summary:");
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(summary.pages, null, 2));

    if (allFailures.length > 0) {
      logError("Threshold failures:");
      for (const f of allFailures) logError(`  - ${f}`);
      killServer();
      process.exit(1);
    }

    log("All thresholds passed.");
    killServer();
    process.exit(0);
  } catch (err) {
    logError(err instanceof Error ? err.message : String(err));
    killServer();
    process.exit(2);
  }
}

main();
