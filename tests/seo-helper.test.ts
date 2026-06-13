import { describe, expect, it } from "vitest";

import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  buildOrganizationJsonLd,
  getCanonicalPath,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

describe("getCanonicalPath", () => {
  it("returns '/work' unchanged", () => {
    expect(getCanonicalPath("/work")).toBe("/work");
  });

  it("strips the query string from '/work?category=foo'", () => {
    expect(getCanonicalPath("/work?category=foo")).toBe("/work");
  });

  it("strips a trailing slash from '/work/'", () => {
    expect(getCanonicalPath("/work/")).toBe("/work");
  });

  it("returns '/' unchanged", () => {
    expect(getCanonicalPath("/")).toBe("/");
  });

  it("returns '/' for an empty string", () => {
    expect(getCanonicalPath("")).toBe("/");
  });

  it("adds the leading slash for 'work'", () => {
    expect(getCanonicalPath("work")).toBe("/work");
  });
});

describe("DEFAULT_OG_IMAGE", () => {
  it("matches the expected shape (R10, R11)", () => {
    expect(DEFAULT_OG_IMAGE).toEqual({
      url: "/og-default.png",
      width: 1200,
      height: 630,
      alt: "Oliver Visuals — Diseñador Multimedia y Editor",
    });
  });
});

describe("SITE_URL", () => {
  it("is the canonical https URL without a trailing slash (R11, R12)", () => {
    expect(SITE_URL).toBe("https://olivervisuals.com.ar");
    expect(SITE_URL.endsWith("/")).toBe(false);
  });
});

describe("buildOrganizationJsonLd", () => {
  it("derives name, url, sameAs and a Person founder from SITE_CONFIG and SITE_URL (R19)", () => {
    const jsonLd = buildOrganizationJsonLd();
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Organization");
    expect(jsonLd.name).toBe(SITE_CONFIG.name);
    expect(jsonLd.url).toBe(SITE_URL);
    expect(jsonLd.sameAs).toEqual([
      SITE_CONFIG.social.instagram.url,
      SITE_CONFIG.social.vimeo.url,
      SITE_CONFIG.social.linkedin.url,
    ]);
    expect(jsonLd.founder["@type"]).toBe("Person");
    expect(jsonLd.founder.name).toBe(SITE_CONFIG.founderName);
    expect(jsonLd.founder.jobTitle).toBe(SITE_CONFIG.role);
    expect(jsonLd.founder.email).toBe(`mailto:${SITE_CONFIG.email}`);
  });
});
