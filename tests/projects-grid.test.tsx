import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import WorkPage from "@/app/work/page";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

async function renderWorkPage(): Promise<HTMLElement> {
  const element = await WorkPage({ searchParams: Promise.resolve({}) });
  const { container } = render(element);
  return container;
}

describe("<WorkPage>", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("renders one ProjectCard per project when three fixtures are provided", async () => {
    setFixtureDir("work-three");
    await renderWorkPage();
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(3);
  });

  it("renders the title of each project in the grid", async () => {
    setFixtureDir("work-three");
    const container = await renderWorkPage();
    const text = container.textContent ?? "";
    expect(text).toContain("Delta 2025");
    expect(text).toContain("Echo 2024");
    expect(text).toContain("Foxtrot 2023");
  });

  it("renders each card as a link to /work/<slug>", async () => {
    setFixtureDir("work-three");
    const container = await renderWorkPage();
    for (const slug of ["delta-2025", "echo-2024", "foxtrot-2023"]) {
      const link = container.querySelector(`a[href="/work/${slug}"]`);
      expect(link).not.toBeNull();
    }
  });

  it("renders the empty state message when there are no projects", async () => {
    setFixtureDir("work-empty");
    await renderWorkPage();
    expect(screen.queryAllByTestId(/^project-card-/)).toHaveLength(0);
    expect(
      screen.queryByText(
        /todavía no hay proyectos publicados\. volvé pronto\./i,
      ),
    ).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 1, name: /trabajo/i }),
    ).toBeInTheDocument();
  });

  it("renders the grid wrapper with responsive column classes", async () => {
    setFixtureDir("work-three");
    await renderWorkPage();
    const grid = screen.getByTestId("projects-grid");
    const className = grid.getAttribute("class") ?? "";
    expect(className).toContain("grid");
    expect(className).toContain("grid-cols-1");
    expect(className).toContain("md:grid-cols-2");
    expect(className).toContain("lg:grid-cols-3");
  });
});
