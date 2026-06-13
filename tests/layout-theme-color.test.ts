import { describe, expect, it } from "vitest";

import { viewport } from "@/app/layout";

describe("RootLayout — viewport.themeColor (R10, R25)", () => {
  it("exports a viewport object", () => {
    expect(viewport).toBeDefined();
    expect(typeof viewport).toBe("object");
  });

  it("declares themeColor as a hex string matching /^#[0-9a-fA-F]{3,6}$/", () => {
    const themeColor = viewport.themeColor;
    expect(typeof themeColor).toBe("string");
    expect(themeColor as string).toMatch(/^#[0-9a-fA-F]{3,6}$/);
  });
});
