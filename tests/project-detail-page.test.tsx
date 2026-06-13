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

import ProjectDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/work/[slug]/page";
import { __resetProjectsCache } from "@/lib/content";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
  }),
}));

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

async function renderPage(slug: string) {
  const element = await ProjectDetailPage({
    params: Promise.resolve({ slug }),
  });
  return render(element);
}

describe("<ProjectDetailPage>", () => {
  beforeEach(() => {
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.clearAllMocks();
  });

  it("generateStaticParams returns one entry per project fixture", async () => {
    setFixtureDir("detail-three");
    const params = await generateStaticParams();
    expect(params).toHaveLength(3);
    const slugs = params.map((p) => p.slug).sort();
    expect(slugs).toEqual(["delta-2025", "echo-2024", "foxtrot-2023"]);
  });

  it("renders the title and the video embed when slug is valid", async () => {
    setFixtureDir("detail-three");
    const { container } = await renderPage("delta-2025");
    const h1 = screen.getByTestId("project-detail-title");
    expect(h1.textContent).toBe("Delta 2025");
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toContain("abcdefghij1");
    expect(src).toContain("youtube-nocookie.com");
    expect(src).not.toContain("autoplay=1");
    const nextLink = screen.getByTestId("project-detail-next-link");
    expect(nextLink.getAttribute("href")).toBe("/work/echo-2024");
    expect(nextLink.textContent ?? "").toMatch(/próximo proyecto/i);
  });

  it("invokes notFound when the slug does not exist", async () => {
    setFixtureDir("detail-three");
    const navigation = await import("next/navigation");
    await expect(renderPage("does-not-exist")).rejects.toThrow(/404/);
    expect(vi.mocked(navigation.notFound)).toHaveBeenCalledTimes(1);
  });

  it("renders metadata rows for fields that are not TODO placeholders", async () => {
    setFixtureDir("detail-three");
    await renderPage("delta-2025");
    const dl = screen.getByTestId("project-detail-metadata");
    const text = dl.textContent ?? "";
    expect(text).toContain("Rol");
    expect(text).toContain("Editor");
    expect(text).toContain("Cliente");
    expect(text).toContain("Test");
    expect(text).toContain("Año");
    expect(text).toContain("2025");
    expect(text).toContain("Categoría");
    expect(text).toContain("Publicidad");
    expect(text).toContain("Etiquetas");
    expect(text).toContain("test");
    expect(dl.tagName).toBe("DL");
    expect(dl.querySelectorAll("dt").length).toBeGreaterThanOrEqual(5);
    expect(dl.querySelectorAll("dd").length).toBeGreaterThanOrEqual(5);
  });

  it("hides metadata rows whose value starts with TODO", async () => {
    setFixtureDir("detail-todo");
    await renderPage("lima-2026");
    const dl = screen.getByTestId("project-detail-metadata");
    const text = dl.textContent ?? "";
    expect(text).not.toContain("Rol");
    expect(text).not.toContain("Cliente");
    expect(text).not.toContain("Etiquetas");
    expect(text).not.toContain("TODO");
    expect(text).toContain("Año");
    expect(text).toContain("2026");
    expect(text).toContain("Categoría");
    expect(text).toContain("Narrativa");
  });

  it("renders the body as paragraphs split by blank lines", async () => {
    setFixtureDir("detail-three");
    await renderPage("delta-2025");
    const body = screen.getByTestId("project-detail-body");
    const paragraphs = body.querySelectorAll("p");
    expect(paragraphs.length).toBe(2);
    expect(paragraphs[0].textContent).toBe(
      "Primer párrafo del proyecto Delta.",
    );
    expect(paragraphs[1].textContent).toBe(
      "Segundo párrafo del proyecto Delta.",
    );
  });

  it("cyclically links the last project to the first", async () => {
    setFixtureDir("detail-three");
    await renderPage("foxtrot-2023");
    const nextLink = screen.getByTestId("project-detail-next-link");
    expect(nextLink.getAttribute("href")).toBe("/work/delta-2025");
  });

  it("generateMetadata returns title and description from the project", async () => {
    setFixtureDir("detail-three");
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "delta-2025" }),
    });
    expect(meta.title).toBe("Delta 2025");
    expect(meta.description).toBe("Delta fixture for detail page.");
  });

  it("generateMetadata returns synthetic description fallback when summary starts with TODO", async () => {
    setFixtureDir("detail-todo");
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "lima-2026" }),
    });
    expect(meta.title).toBe("Lima 2026");
    // Updated in feature #13 (deploy_and_lighthouse): instead of leaving
    // description undefined (original R15 of #8), we synthesize a fallback
    // so that `<meta name="description">` is always populated. The fallback
    // is `${title} — ${CATEGORY_LABELS_ES[category]} de Luciano Oliver.`.
    expect(meta.description).toBe("Lima 2026 — Narrativa de Luciano Oliver.");
  });

  it("generateMetadata returns empty metadata when slug does not exist", async () => {
    setFixtureDir("detail-three");
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "does-not-exist" }),
    });
    expect(meta.title).toBeUndefined();
    expect(meta.description).toBeUndefined();
  });
});
