import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import AboutPage, { generateMetadata } from "@/app/about/page";

const FIXTURE_PATH = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "about.mdx",
);

const FIXTURE_EMPTY_ARRAYS_PATH = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "about-empty-arrays.mdx",
);

function setFixture(): void {
  vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
}

describe("<AboutPage>", () => {
  beforeEach(() => {
    setFixture();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it("renders h1 with the author name", () => {
    render(<AboutPage />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toBe("Luciano Oliver");
  });

  it("renders the 'Herramientas' heading when tools array is not empty", () => {
    render(<AboutPage />);
    const heading = screen.getByRole("heading", { level: 2, name: /herramientas/i });
    expect(heading).toBeInTheDocument();
  });

  it("renders the 'Clientes' heading when clients array is not empty", () => {
    render(<AboutPage />);
    const heading = screen.getByRole("heading", { level: 2, name: /clientes/i });
    expect(heading).toBeInTheDocument();
  });

  it("renders the author photo with a non-empty alt attribute", () => {
    render(<AboutPage />);
    const img = screen.getByAltText("Luciano Oliver, diseñador multimedia y editor");
    expect(img).toBeInTheDocument();
    expect(img.getAttribute("alt")).not.toBe("");
  });

  it("renders an element with id='main-content'", () => {
    const { container } = render(<AboutPage />);
    const mainContent = container.querySelector("#main-content");
    expect(mainContent).not.toBeNull();
  });

  it("does not render 'Herramientas' heading when tools array is empty", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_EMPTY_ARRAYS_PATH);
    render(<AboutPage />);
    expect(
      screen.queryByRole("heading", { name: /herramientas/i }),
    ).toBeNull();
  });

  it("does not render 'Clientes' heading when clients array is empty", () => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_EMPTY_ARRAYS_PATH);
    render(<AboutPage />);
    expect(screen.queryByRole("heading", { name: /clientes/i })).toBeNull();
  });

  it("renders the role as text content", () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain("Diseñador Multimedia y Editor");
  });

  it("renders the bio as paragraph elements", () => {
    const { container } = render(<AboutPage />);
    const paragraphs = container.querySelectorAll("p");
    expect(paragraphs.length).toBeGreaterThanOrEqual(1);
  });

  it("renders tool items from the fixture", () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain("After Effects");
    expect(container.textContent).toContain("Premiere Pro");
    expect(container.textContent).toContain("DaVinci Resolve");
    expect(container.textContent).toContain("Cinema 4D");
  });

  it("renders client names from the fixture", () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain("Canal+ Argentina");
    expect(container.textContent).toContain("MTV Latino");
  });

  it("generateMetadata returns title 'Sobre Luciano Oliver' and description matching fixture summary (R29, R30)", () => {
    const metadata = generateMetadata();
    expect(metadata.title).toBe("Sobre Luciano Oliver");
    expect(metadata.description).toBe(
      "Diseñador multimedia y editor con más de 10 años de experiencia en publicidad, videoclips y motion graphics.",
    );
    const og = metadata.openGraph as { title?: string } | undefined;
    const twitter = metadata.twitter as { title?: string } | undefined;
    expect(og?.title).toBe("Sobre Luciano Oliver — Oliver Visuals");
    expect(twitter?.title).toBe("Sobre Luciano Oliver — Oliver Visuals");
  });
});
