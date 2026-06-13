import { describe, expect, it } from "vitest";

import {
  filterProjectsByCategory,
  resolveActiveCategory,
} from "@/lib/category-filter";
import type { Project } from "@/lib/content";

function makeProject(slug: string, category: Project["category"]): Project {
  return {
    slug,
    title: slug,
    year: 2024,
    role: "Editor",
    client: "Test",
    category,
    videoProvider: "youtube",
    videoId: "abcdefghij1",
    thumbnail: "/thumb.jpg",
    tags: [],
    featured: false,
    summary: "test",
    body: "",
    readingTime: 1,
  };
}

describe("resolveActiveCategory", () => {
  it("returns null when raw is undefined", () => {
    expect(resolveActiveCategory(undefined)).toBeNull();
  });
  it("returns null when raw is empty string", () => {
    expect(resolveActiveCategory("")).toBeNull();
  });
  it("returns the typed slug when raw is exactly an enum value", () => {
    expect(resolveActiveCategory("music-video")).toBe("music-video");
    expect(resolveActiveCategory("commercial")).toBe("commercial");
    expect(resolveActiveCategory("narrative")).toBe("narrative");
    expect(resolveActiveCategory("motion-graphics")).toBe("motion-graphics");
  });
  it("returns null when raw is an unknown slug", () => {
    expect(resolveActiveCategory("foo")).toBeNull();
  });
  it("returns null when raw is an array of strings", () => {
    expect(resolveActiveCategory(["music-video", "commercial"])).toBeNull();
  });
  it("returns null when raw has different casing (case sensitive)", () => {
    expect(resolveActiveCategory("Music-Video")).toBeNull();
    expect(resolveActiveCategory("COMMERCIAL")).toBeNull();
  });
});

describe("filterProjectsByCategory", () => {
  const projects = [
    makeProject("a", "music-video"),
    makeProject("b", "music-video"),
    makeProject("c", "commercial"),
    makeProject("d", "narrative"),
  ];

  it("returns the array unchanged when category is null", () => {
    expect(filterProjectsByCategory(projects, null)).toEqual(projects);
  });
  it("filters to projects matching the given category, preserving order", () => {
    const result = filterProjectsByCategory(projects, "music-video");
    expect(result.map((p) => p.slug)).toEqual(["a", "b"]);
  });
  it("returns an empty array when no project matches", () => {
    expect(filterProjectsByCategory(projects, "motion-graphics")).toEqual([]);
  });
});
