import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

import HomePage from "@/app/page";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_DIR = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "projects",
  "home-featured-two",
);

describe("scaffold home page", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string): MediaQueryList => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn().mockReturnValue(true),
      }),
    });
    vi.stubEnv("LUCIANO_CONTENT_DIR", FIXTURE_DIR);
    __resetProjectsCache();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("renders the home page with non-empty content", () => {
    const { container } = render(<HomePage />);
    expect(container.textContent?.trim().length ?? 0).toBeGreaterThan(0);
  });
});
