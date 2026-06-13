import path from "node:path";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import HomePage from "@/app/page";
import { __resetProjectsCache } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site-config";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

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

describe("<HomePage>", () => {
  beforeEach(() => {
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("renders the hero with the brand name and the role from SITE_CONFIG", () => {
    setFixtureDir("home-featured-two");
    const { container } = render(<HomePage />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe(SITE_CONFIG.name);
    expect(h1.textContent).toBe("Oliver Visuals");
    expect(container.textContent).toContain(SITE_CONFIG.role);
  });

  it("renders the showreel section using SITE_CONFIG.showreel", () => {
    setFixtureDir("home-featured-two");
    const { container } = render(<HomePage />);
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toContain(SITE_CONFIG.showreel.videoId);
    expect(src).toContain("youtube-nocookie.com");
  });

  it("renders one ProjectCard per featured fixture when two fixtures are featured", () => {
    setFixtureDir("home-featured-two");
    render(<HomePage />);
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(2);
    const slugs = cards
      .map((c) => c.getAttribute("data-testid"))
      .sort();
    expect(slugs).toEqual([
      "project-card-alpha-2024",
      "project-card-bravo-2024",
    ]);
  });

  it("does not render the 'Trabajos destacados' heading when no fixtures are featured", () => {
    setFixtureDir("home-featured-empty");
    render(<HomePage />);
    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: /trabajos destacados/i,
      }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: /ver todos los trabajos/i }),
    ).toBeNull();
  });

  it("renders the 'Ver todos los trabajos →' CTA linking to /work when there is at least one featured project", () => {
    setFixtureDir("home-featured-two");
    render(<HomePage />);
    const cta = screen.getByRole("link", {
      name: /ver todos los trabajos/i,
    });
    expect(cta).toHaveAttribute("href", "/work");
  });

  it("caps the number of featured cards at 6", () => {
    setFixtureDir("home-featured-seven");
    render(<HomePage />);
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(6);
  });
});
