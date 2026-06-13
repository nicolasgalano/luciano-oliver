import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CategoryFilter } from "@/components/category-filter/CategoryFilter";

describe("<CategoryFilter>", () => {
  afterEach(() => cleanup());

  it("renders five chips with Spanish labels in enum order", () => {
    render(<CategoryFilter activeCategory={null} />);
    const nav = screen.getByRole("navigation", {
      name: /filtros de categoría/i,
    });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual([
      "Todas",
      "Publicidad",
      "Videoclip",
      "Narrativa",
      "Motion graphics",
    ]);
  });

  it("renders hrefs derived from the enum", () => {
    render(<CategoryFilter activeCategory={null} />);
    expect(screen.getByRole("link", { name: "Todas" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "Publicidad" })).toHaveAttribute(
      "href",
      "/work?category=commercial",
    );
    expect(screen.getByRole("link", { name: "Videoclip" })).toHaveAttribute(
      "href",
      "/work?category=music-video",
    );
    expect(screen.getByRole("link", { name: "Narrativa" })).toHaveAttribute(
      "href",
      "/work?category=narrative",
    );
    expect(
      screen.getByRole("link", { name: "Motion graphics" }),
    ).toHaveAttribute("href", "/work?category=motion-graphics");
  });

  it("marks 'Todas' as active when activeCategory is null", () => {
    render(<CategoryFilter activeCategory={null} />);
    expect(screen.getByRole("link", { name: "Todas" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const label of [
      "Publicidad",
      "Videoclip",
      "Narrativa",
      "Motion graphics",
    ]) {
      expect(
        screen.getByRole("link", { name: label }),
      ).not.toHaveAttribute("aria-current");
    }
  });

  it("marks the matching chip as active when activeCategory is set", () => {
    render(<CategoryFilter activeCategory="music-video" />);
    expect(screen.getByRole("link", { name: "Videoclip" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const label of [
      "Todas",
      "Publicidad",
      "Narrativa",
      "Motion graphics",
    ]) {
      expect(
        screen.getByRole("link", { name: label }),
      ).not.toHaveAttribute("aria-current");
    }
  });
});
