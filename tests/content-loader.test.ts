import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  __resetProjectsCache,
  getAllProjects,
  getProjectBySlug,
} from "@/lib/content";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures");

function fixtureDir(category: string): string {
  return path.join(FIXTURE_ROOT, category, "projects");
}

beforeEach(() => {
  __resetProjectsCache();
});

afterEach(() => {
  __resetProjectsCache();
  vi.unstubAllEnvs();
});

describe("getAllProjects with valid fixtures", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("content"));
  });

  it("returns one Project per valid .mdx fixture", () => {
    const projects = getAllProjects();
    expect(projects).toHaveLength(3);
    const slugs = projects.map((p) => p.slug).sort();
    expect(slugs).toEqual(["alpha-2024", "bravo-2024", "charlie-2022"]);
  });

  it("orders projects by year desc, slug asc on tie", () => {
    const projects = getAllProjects();
    expect(projects.map((p) => p.slug)).toEqual([
      "alpha-2024",
      "bravo-2024",
      "charlie-2022",
    ]);
  });

  it("includes body as a non-empty string and readingTime >= 1 on each project", () => {
    const projects = getAllProjects();
    for (const project of projects) {
      expect(typeof project.body).toBe("string");
      expect(project.body.trim().length).toBeGreaterThan(0);
      expect(Number.isInteger(project.readingTime)).toBe(true);
      expect(project.readingTime).toBeGreaterThanOrEqual(1);
    }
  });

  it("getProjectBySlug returns the matching project", () => {
    const project = getProjectBySlug("alpha-2024");
    expect(project).not.toBeNull();
    expect(project?.slug).toBe("alpha-2024");
    expect(project?.year).toBe(2024);
  });

  it("getProjectBySlug returns null for an unknown slug", () => {
    expect(getProjectBySlug("does-not-exist")).toBeNull();
  });

  it("getProjectBySlug returns null for an empty string", () => {
    expect(getProjectBySlug("")).toBeNull();
  });

  it("memoizes results across calls within the same process", () => {
    const first = getAllProjects();
    const second = getAllProjects();
    expect(second).toBe(first);
  });
});

describe("getAllProjects with invalid year fixture", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("invalid-year"));
  });

  it("throws on invalid frontmatter mentioning file path and field", () => {
    expect(() => getAllProjects()).toThrowError(
      /bad\.mdx[\s\S]*field: year/,
    );
  });
});

describe("getAllProjects with invalid category fixture", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("invalid-category"));
  });

  it("throws on invalid category mentioning the field", () => {
    expect(() => getAllProjects()).toThrowError(
      /bad\.mdx[\s\S]*field: category/,
    );
  });
});

describe("getAllProjects with invalid slug fixture", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("invalid-slug"));
  });

  it("throws on invalid slug mentioning the field", () => {
    expect(() => getAllProjects()).toThrowError(
      /bad\.mdx[\s\S]*field: slug/,
    );
  });
});

describe("getAllProjects with missing frontmatter fixture", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("no-frontmatter"));
  });

  it("throws on missing frontmatter mentioning the file and 'missing frontmatter'", () => {
    expect(() => getAllProjects()).toThrowError(
      /empty\.mdx[\s\S]*missing frontmatter/,
    );
  });
});

describe("getAllProjects with duplicate slug fixtures", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_CONTENT_DIR", fixtureDir("duplicates"));
  });

  it("throws on duplicate slugs listing both files and 'duplicate slug'", () => {
    let captured: unknown;
    try {
      getAllProjects();
    } catch (err) {
      captured = err;
    }
    expect(captured).toBeInstanceOf(Error);
    const message = (captured as Error).message;
    expect(message).toMatch(/duplicate slug/);
    expect(message).toContain("dup-a.mdx");
    expect(message).toContain("dup-b.mdx");
  });
});
