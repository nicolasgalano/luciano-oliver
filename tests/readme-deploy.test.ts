import { describe, expect, it, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

const README_PATH = path.resolve(__dirname, "..", "README.md");

/**
 * Extract the "Deploy" section: from a heading line that contains the word
 * "Deploy" (case-insensitive) up to (but not including) the next heading of
 * equal or lesser depth.
 */
function extractDeploySection(readme: string): string {
  const lines = readme.split(/\r?\n/);
  const headingRegex = /^(#{1,6})\s+(.+)$/;
  let startIdx = -1;
  let startDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const match = headingRegex.exec(lines[i]);
    if (match && /deploy/i.test(match[2])) {
      startIdx = i;
      startDepth = match[1].length;
      break;
    }
  }
  if (startIdx === -1) return "";

  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const match = headingRegex.exec(lines[i]);
    if (match && match[1].length <= startDepth) {
      endIdx = i;
      break;
    }
  }
  return lines.slice(startIdx, endIdx).join("\n");
}

describe("README Deploy section (R22)", () => {
  let readme: string;
  let section: string;

  beforeAll(() => {
    readme = readFileSync(README_PATH, "utf8");
    section = extractDeploySection(readme);
  });

  it("README contains a Deploy section (heading match, case-insensitive)", () => {
    expect(readme).toMatch(/^#{1,6}\s+.*deploy/im);
    expect(section.length).toBeGreaterThan(0);
  });

  it("Deploy section mentions Vercel", () => {
    expect(section).toContain("Vercel");
  });

  it("Deploy section mentions `npm run build`", () => {
    expect(section).toContain("npm run build");
  });

  it("Deploy section explicitly declares no environment variables required (R4)", () => {
    const lower = section.toLowerCase();
    const declarations = [
      "ninguna variable",
      "sin variables",
      "no environment variables",
      "no env vars",
    ];
    const matched = declarations.some((needle) => lower.includes(needle));
    expect(matched).toBe(true);
  });
});
