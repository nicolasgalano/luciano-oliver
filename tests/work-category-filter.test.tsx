import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import WorkPage from "@/app/work/page";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

async function renderWorkPage(
  searchParams: { category?: string | string[] },
): Promise<void> {
  const element = await WorkPage({
    searchParams: Promise.resolve(searchParams),
  });
  render(element);
}

describe("<WorkPage> with category filter", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("renders all four projects when no category param is provided", async () => {
    setFixtureDir("category-mixed");
    await renderWorkPage({});
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(4);
    const todas = screen.getByRole("link", { name: "Todas" });
    expect(todas).toHaveAttribute("aria-current", "page");
  });

  it("filters to music-video when ?category=music-video", async () => {
    setFixtureDir("category-mixed");
    await renderWorkPage({ category: "music-video" });
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(2);
    expect(screen.queryByTestId("project-card-mvi-2025-a")).not.toBeNull();
    expect(screen.queryByTestId("project-card-mvi-2024-b")).not.toBeNull();
    expect(screen.queryByTestId("project-card-cmm-2023-c")).toBeNull();
    expect(screen.queryByTestId("project-card-nar-2022-d")).toBeNull();
    const videoclip = screen.getByRole("link", { name: "Videoclip" });
    expect(videoclip).toHaveAttribute("aria-current", "page");
  });

  it("falls back to all when ?category=foo (unknown slug)", async () => {
    setFixtureDir("category-mixed");
    await renderWorkPage({ category: "foo" });
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(4);
    const todas = screen.getByRole("link", { name: "Todas" });
    expect(todas).toHaveAttribute("aria-current", "page");
  });

  it("falls back to all when ?category is provided multiple times (string[])", async () => {
    setFixtureDir("category-mixed");
    await renderWorkPage({ category: ["music-video", "commercial"] });
    const cards = screen.queryAllByTestId(/^project-card-/);
    expect(cards).toHaveLength(4);
    const todas = screen.getByRole("link", { name: "Todas" });
    expect(todas).toHaveAttribute("aria-current", "page");
  });

  it("renders the category-specific empty state when ?category=motion-graphics has no projects", async () => {
    setFixtureDir("category-mixed");
    await renderWorkPage({ category: "motion-graphics" });
    expect(screen.queryAllByTestId(/^project-card-/)).toHaveLength(0);
    expect(
      screen.getByText("No hay proyectos en esta categoría todavía."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /trabajo/i }),
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", {
      name: /filtros de categoría/i,
    });
    const active = within(nav).getByText("Motion graphics");
    expect(active).toHaveAttribute("aria-current", "page");
  });
});
