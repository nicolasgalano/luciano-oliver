import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const ICONS_DIR = path.resolve(__dirname, "..", "public", "about", "icons");

type IconCase = {
  file: string;
  title: string;
  monogram: string;
};

const CASES: readonly IconCase[] = [
  { file: "after-effects.svg", title: "After Effects", monogram: "Ae" },
  { file: "premiere.svg", title: "Premiere Pro", monogram: "Pr" },
  { file: "davinci.svg", title: "DaVinci Resolve", monogram: "Re" },
  { file: "cinema4d.svg", title: "Cinema 4D", monogram: "C4D" },
  { file: "moho.svg", title: "Moho", monogram: "Mo" },
  { file: "audition.svg", title: "Audition", monogram: "Au" },
] as const;

describe.each(CASES)("tool icon $file", ({ file, title, monogram }) => {
  const filePath = path.join(ICONS_DIR, file);

  it("exists on disk", () => {
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it("is a valid SVG with xmlns and square viewBox", () => {
    const contents = fs.readFileSync(filePath, "utf8");
    expect(contents).toContain("<svg");
    expect(contents).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(contents).toContain('viewBox="0 0 64 64"');
  });

  it(`contains <title>${title}</title>`, () => {
    const contents = fs.readFileSync(filePath, "utf8");
    expect(contents).toContain(`<title>${title}</title>`);
  });

  it(`contains the monogram "${monogram}"`, () => {
    const contents = fs.readFileSync(filePath, "utf8");
    expect(contents).toContain(`>${monogram}</text>`);
  });

  it("uses only the two allowed hex colors (no brand palette)", () => {
    const contents = fs.readFileSync(filePath, "utf8");
    expect(contents).toContain("#0B0B0F");
    expect(contents).toContain("#FAFAFA");
    // No other hex literals allowed.
    const otherHex = contents.match(/#(?!0B0B0F\b|FAFAFA\b)[0-9a-fA-F]{3,8}\b/g);
    expect(otherHex).toBeNull();
    // No rgb/hsl/var(--) escape hatches.
    expect(contents).not.toMatch(/\brgba?\(/);
    expect(contents).not.toMatch(/\bhsla?\(/);
    expect(contents).not.toContain("var(--");
  });

  it("weighs at most 1024 bytes", () => {
    const stat = fs.statSync(filePath);
    expect(stat.size).toBeLessThanOrEqual(1024);
  });
});
