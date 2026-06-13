import { describe, it, expect } from "vitest";

import {
  PROJECT_CATEGORIES,
  ProjectFrontmatterSchema,
} from "@/lib/content-schema";

const validFrontmatter = {
  slug: "valid-slug",
  title: "Valid",
  year: 2024,
  role: "Editor",
  client: "Client",
  category: "commercial",
  videoProvider: "vimeo",
  videoId: "abc",
  thumbnail: "/thumbnails/valid.jpg",
  tags: ["a", "b"],
  featured: true,
  summary: "A summary that stays comfortably under the 280-character limit.",
};

describe("ProjectFrontmatterSchema", () => {
  it("accepts a valid frontmatter object", () => {
    const result = ProjectFrontmatterSchema.safeParse(validFrontmatter);
    expect(result.success).toBe(true);
  });

  it("rejects a slug that is not kebab-case", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      slug: "NotKebab",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "slug")).toBe(true);
    }
  });

  it("rejects a year that is not an integer", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      year: 2024.5,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "year")).toBe(true);
    }
  });

  it("rejects a year above current year + 1", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      year: new Date().getFullYear() + 5,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path[0] === "year")).toBe(true);
    }
  });

  it("rejects a category outside the enum", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      category: "documentary",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path[0] === "category"),
      ).toBe(true);
    }
  });

  it("rejects a videoProvider outside the enum", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      videoProvider: "twitch",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path[0] === "videoProvider"),
      ).toBe(true);
    }
  });

  it("rejects a thumbnail that is neither /path nor http(s) URL", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      thumbnail: "ftp://example.com/img.jpg",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path[0] === "thumbnail"),
      ).toBe(true);
    }
  });

  it("rejects a summary longer than 280 chars", () => {
    const result = ProjectFrontmatterSchema.safeParse({
      ...validFrontmatter,
      summary: "x".repeat(281),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path[0] === "summary"),
      ).toBe(true);
    }
  });

  it("exports PROJECT_CATEGORIES with the four documented values in order", () => {
    expect(PROJECT_CATEGORIES).toEqual([
      "commercial",
      "music-video",
      "narrative",
      "motion-graphics",
    ]);
  });
});
