import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

import HomePage, { metadata } from "@/app/page";
import { __resetProjectsCache } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

const FIXTURE_ROOT = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "projects",
);

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

function installMatchMedia(matchesReducedMotion: boolean): void {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: query.includes("prefers-reduced-motion")
        ? matchesReducedMotion
        : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn().mockReturnValue(true),
    }),
  });
}

describe("home metadata", () => {
  beforeEach(() => {
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("exports title 'Inicio', canonical '/' and OG images (R12, R33)", () => {
    expect(metadata.title).toBe("Inicio");
    expect(metadata.alternates?.canonical).toBe("/");
    const images = metadata.openGraph?.images as
      | Array<{ url: string }>
      | undefined;
    expect(Array.isArray(images)).toBe(true);
    expect(images?.[0].url).toBe("/og-default.png");
  });

  it("uses 'Inicio — Oliver Visuals' for the OG and Twitter titles (R25)", () => {
    const og = metadata.openGraph as { title?: string } | undefined;
    const twitter = metadata.twitter as { title?: string } | undefined;
    expect(og?.title).toBe("Inicio — Oliver Visuals");
    expect(twitter?.title).toBe("Inicio — Oliver Visuals");
  });

  it("injects a single Organization JSON-LD with Luciano as founder (R13–R18)", () => {
    setFixtureDir("home-featured-two");
    const { container } = render(<HomePage />);
    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts.length).toBe(1);
    const parsed = JSON.parse(scripts[0].textContent ?? "{}");
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBe("Organization");
    expect(parsed.name).toBe("Oliver Visuals");
    expect(parsed.url).toBe(SITE_URL);
    expect(parsed.sameAs).toEqual([
      SITE_CONFIG.social.instagram.url,
      SITE_CONFIG.social.vimeo.url,
      SITE_CONFIG.social.linkedin.url,
    ]);
    expect(parsed.founder).toBeDefined();
    expect(parsed.founder["@type"]).toBe("Person");
    expect(parsed.founder.name).toBe("Luciano Oliver");
    expect(parsed.founder.jobTitle).toBe(SITE_CONFIG.role);
    expect(parsed.founder.email).toBe(`mailto:${SITE_CONFIG.email}`);
  });
});
