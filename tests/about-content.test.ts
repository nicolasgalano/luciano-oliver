import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as fs from "node:fs";

import { getAboutContent } from "@/lib/content";

const FIXTURE_PATH = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "about.mdx",
);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getAboutContent() with valid fixture", () => {
  it("returns name as a non-empty string", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
    const content = getAboutContent();
    expect(typeof content.name).toBe("string");
    expect(content.name.length).toBeGreaterThan(0);
    expect(content.name).toBe("Luciano Oliver");
  });

  it("returns tools as an array with at least 1 item", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
    const content = getAboutContent();
    expect(Array.isArray(content.tools)).toBe(true);
    expect(content.tools.length).toBeGreaterThanOrEqual(1);
  });

  it("returns clients as an array with at least 1 item", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
    const content = getAboutContent();
    expect(Array.isArray(content.clients)).toBe(true);
    expect(content.clients.length).toBeGreaterThanOrEqual(1);
  });

  it("returns body as a string", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
    const content = getAboutContent();
    expect(typeof content.body).toBe("string");
  });

  it("returns role from the fixture", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
    const content = getAboutContent();
    expect(content.role).toBe("Diseñador Multimedia y Editor");
  });
});

describe("getAboutContent() with invalid frontmatter", () => {
  it("throws an Error mentioning the missing field when name is absent", () => {
    const invalidContent = `---
role: "Editor"
photo: "/about/photo.jpg"
photoAlt: "Foto"
summary: "Un resumen breve."
tools: []
clients: []
---

Bio.
`;
    const tmpPath = path.join(__dirname, "_invalid_about_tmp.mdx");
    fs.writeFileSync(tmpPath, invalidContent, "utf8");
    vi.stubEnv("LUCIANO_ABOUT_FILE", tmpPath);

    try {
      expect(() => getAboutContent()).toThrowError(/field: name/);
    } finally {
      fs.unlinkSync(tmpPath);
    }
  });

  it("throws an Error mentioning the field when photo has invalid format", () => {
    const invalidContent = `---
name: "Test"
role: "Editor"
photo: "ftp://invalid.com/photo.jpg"
photoAlt: "Foto"
summary: "Un resumen breve."
tools: []
clients: []
---

Bio.
`;
    const tmpPath = path.join(__dirname, "_invalid_photo_tmp.mdx");
    fs.writeFileSync(tmpPath, invalidContent, "utf8");
    vi.stubEnv("LUCIANO_ABOUT_FILE", tmpPath);

    try {
      expect(() => getAboutContent()).toThrowError(/field: photo/);
    } finally {
      fs.unlinkSync(tmpPath);
    }
  });
});

describe("getAboutContent() when file does not exist", () => {
  it("throws an error with the file path in the message", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", "/nonexistent/path/about.mdx");
    expect(() => getAboutContent()).toThrow(/ENOENT|no such file/i);
  });
});
