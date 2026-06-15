import { describe, expect, it } from "vitest";
import { readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const FAVICON_PATH = path.resolve(__dirname, "..", "src", "app", "icon.svg");

describe("favicon — src/app/icon.svg (R7, R8, R23)", () => {
  it("exists on disk at src/app/icon.svg", () => {
    expect(existsSync(FAVICON_PATH)).toBe(true);
  });

  it("is a valid SVG (contains <svg and xmlns=\"http://www.w3.org/2000/svg\")", () => {
    const contents = readFileSync(FAVICON_PATH, "utf8");
    expect(contents).toContain("<svg");
    expect(contents).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it("weighs <= 4096 bytes on disk", () => {
    const stats = statSync(FAVICON_PATH);
    expect(stats.size).toBeLessThanOrEqual(4096);
  });

  it("uses viewBox 0 0 64 64 (square)", () => {
    const contents = readFileSync(FAVICON_PATH, "utf8");
    expect(contents).toContain('viewBox="0 0 64 64"');
  });

  it("contains <title>Oliver Visuals</title>", () => {
    const contents = readFileSync(FAVICON_PATH, "utf8");
    expect(contents).toContain("<title>Oliver Visuals</title>");
  });

  it("contains the OV monogram literal", () => {
    const contents = readFileSync(FAVICON_PATH, "utf8");
    expect(contents).toContain("OV");
  });

  it("weighs <= 2048 bytes on disk (hard budget)", () => {
    const stats = statSync(FAVICON_PATH);
    expect(stats.size).toBeLessThanOrEqual(2048);
  });
});
