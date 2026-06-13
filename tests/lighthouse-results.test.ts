import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const RESULTS_PATH = path.resolve(
  __dirname,
  "..",
  "progress",
  "lighthouse-results.json",
);

const THRESHOLDS = {
  performance: 90,
  accessibility: 95,
  bestPractices: 95,
  seo: 95,
};

function loadResults(): unknown {
  if (!existsSync(RESULTS_PATH)) {
    throw new Error(
      `progress/lighthouse-results.json not found. Run: node scripts/lighthouse-audit.mjs`,
    );
  }
  return JSON.parse(readFileSync(RESULTS_PATH, "utf8"));
}

type PageReport = {
  url: string;
  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
  errorsInConsole: number;
};

type Summary = {
  generatedAt: string;
  lighthouseVersion: string;
  environment: string;
  pages: {
    home: PageReport;
    projectDetail: PageReport;
  };
};

describe("Lighthouse results (R20, R21)", () => {
  it("progress/lighthouse-results.json exists and is parseable JSON", () => {
    expect(existsSync(RESULTS_PATH)).toBe(true);
    const raw = readFileSync(RESULTS_PATH, "utf8");
    expect(() => JSON.parse(raw)).not.toThrow();
  });

  it("matches the R15 shape (top-level fields + both pages)", () => {
    const summary = loadResults() as Summary;
    expect(typeof summary.generatedAt).toBe("string");
    expect(typeof summary.lighthouseVersion).toBe("string");
    expect(summary.environment).toBe("local-npm-start");
    expect(summary.pages).toBeDefined();
    expect(summary.pages.home).toBeDefined();
    expect(summary.pages.projectDetail).toBeDefined();

    for (const page of [summary.pages.home, summary.pages.projectDetail]) {
      expect(typeof page.url).toBe("string");
      expect(page.scores).toBeDefined();
      expect(typeof page.scores.performance).toBe("number");
      expect(typeof page.scores.accessibility).toBe("number");
      expect(typeof page.scores.bestPractices).toBe("number");
      expect(typeof page.scores.seo).toBe("number");
      expect(typeof page.errorsInConsole).toBe("number");
    }
  });

  it("home meets all score thresholds (R16)", () => {
    const summary = loadResults() as Summary;
    const { scores } = summary.pages.home;
    expect(scores.performance).toBeGreaterThanOrEqual(THRESHOLDS.performance);
    expect(scores.accessibility).toBeGreaterThanOrEqual(
      THRESHOLDS.accessibility,
    );
    expect(scores.bestPractices).toBeGreaterThanOrEqual(
      THRESHOLDS.bestPractices,
    );
    expect(scores.seo).toBeGreaterThanOrEqual(THRESHOLDS.seo);
  });

  it("projectDetail meets all score thresholds (R16, R17)", () => {
    const summary = loadResults() as Summary;
    const { scores } = summary.pages.projectDetail;
    expect(scores.performance).toBeGreaterThanOrEqual(THRESHOLDS.performance);
    expect(scores.accessibility).toBeGreaterThanOrEqual(
      THRESHOLDS.accessibility,
    );
    expect(scores.bestPractices).toBeGreaterThanOrEqual(
      THRESHOLDS.bestPractices,
    );
    expect(scores.seo).toBeGreaterThanOrEqual(THRESHOLDS.seo);
  });

  it("home has zero errors in console", () => {
    const summary = loadResults() as Summary;
    expect(summary.pages.home.errorsInConsole).toBe(0);
  });

  it("projectDetail has zero errors in console", () => {
    const summary = loadResults() as Summary;
    expect(summary.pages.projectDetail.errorsInConsole).toBe(0);
  });
});
