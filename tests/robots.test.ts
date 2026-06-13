import { describe, expect, it } from "vitest";

import robots from "@/app/robots";

describe("robots()", () => {
  it("allows all user agents with no disallow rules (R24, R40)", () => {
    const data = robots();
    expect(Array.isArray(data.rules)).toBe(true);
    const rules = Array.isArray(data.rules) ? data.rules : [data.rules];
    const rule = rules[0];
    expect(rule.userAgent).toBe("*");

    const allow = rule.allow;
    if (Array.isArray(allow)) {
      expect(allow).toContain("/");
    } else {
      expect(allow).toBe("/");
    }

    const disallow = rule.disallow ?? [];
    const disallowArray = Array.isArray(disallow) ? disallow : [disallow];
    expect(disallowArray.filter((value) => value !== "")).toEqual([]);
  });

  it("advertises the sitemap location (R24, R40)", () => {
    const data = robots();
    expect(data.sitemap).toBe("https://olivervisuals.com.ar/sitemap.xml");
  });

  it("declares the canonical host (R24, R40)", () => {
    const data = robots();
    expect(data.host).toBe("https://olivervisuals.com.ar");
  });
});
