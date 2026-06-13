import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_ROOT = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "projects",
);

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

describe("sitemap()", () => {
  beforeEach(() => {
    __resetProjectsCache();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    __resetProjectsCache();
  });

  it("returns 4 + N entries when there are N projects (R23, R38)", () => {
    setFixtureDir("detail-three");
    const entries = sitemap();
    expect(entries).toHaveLength(7);

    const urls = entries.map((entry) => entry.url);
    expect(urls.slice(0, 4)).toEqual([
      "https://olivervisuals.com.ar/",
      "https://olivervisuals.com.ar/work",
      "https://olivervisuals.com.ar/about",
      "https://olivervisuals.com.ar/contact",
    ]);

    const dynamicUrls = urls.slice(4).sort();
    expect(dynamicUrls).toEqual([
      "https://olivervisuals.com.ar/work/delta-2025",
      "https://olivervisuals.com.ar/work/echo-2024",
      "https://olivervisuals.com.ar/work/foxtrot-2023",
    ]);
  });

  it("uses changeFrequency 'yearly' and priority 0.8 for dynamic entries (R21, R38)", () => {
    setFixtureDir("detail-three");
    const entries = sitemap();
    for (const entry of entries.slice(4)) {
      expect(entry.changeFrequency).toBe("yearly");
      expect(entry.priority).toBe(0.8);
    }
  });

  it("uses the expected priorities for static entries (R20, R38)", () => {
    setFixtureDir("detail-three");
    const entries = sitemap();
    expect(entries[0].url).toBe("https://olivervisuals.com.ar/");
    expect(entries[0].priority).toBe(1.0);
    expect(entries[0].changeFrequency).toBe("monthly");

    expect(entries[1].url).toBe("https://olivervisuals.com.ar/work");
    expect(entries[1].priority).toBe(0.9);
    expect(entries[1].changeFrequency).toBe("monthly");

    expect(entries[2].url).toBe("https://olivervisuals.com.ar/about");
    expect(entries[2].priority).toBe(0.7);
    expect(entries[2].changeFrequency).toBe("monthly");

    expect(entries[3].url).toBe("https://olivervisuals.com.ar/contact");
    expect(entries[3].priority).toBe(0.7);
    expect(entries[3].changeFrequency).toBe("monthly");
  });

  it("returns exactly 4 entries when there are no projects (R22, R39)", () => {
    setFixtureDir("work-empty");
    const entries = sitemap();
    expect(entries).toHaveLength(4);
    expect(entries.map((entry) => entry.url)).toEqual([
      "https://olivervisuals.com.ar/",
      "https://olivervisuals.com.ar/work",
      "https://olivervisuals.com.ar/about",
      "https://olivervisuals.com.ar/contact",
    ]);
  });
});
