import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PNG_PATH = path.resolve(
  __dirname,
  "..",
  "public",
  "og-default.png",
);

describe("public/og-default.png", () => {
  const buffer = readFileSync(PNG_PATH);

  it("starts with the PNG signature (R42)", () => {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    for (let i = 0; i < signature.length; i++) {
      expect(buffer[i]).toBe(signature[i]);
    }
  });

  it("declares width 1200 in the IHDR chunk (R42)", () => {
    const width = buffer.readUInt32BE(16);
    expect(width).toBe(1200);
  });

  it("declares height 630 in the IHDR chunk (R42)", () => {
    const height = buffer.readUInt32BE(20);
    expect(height).toBe(630);
  });

  it("weighs at most 200 KB (R42)", () => {
    expect(buffer.length).toBeLessThanOrEqual(200 * 1024);
  });
});
