import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { ProjectCard } from "@/components/project-card/ProjectCard";
import type { Project } from "@/lib/content";

const PROJECT: Project = {
  slug: "alpha-2024",
  title: "Alpha 2024",
  year: 2024,
  role: "Editor",
  client: "Client A",
  category: "music-video",
  videoProvider: "youtube",
  videoId: "abcdefghij1",
  thumbnail: "/thumbnails/alpha.jpg",
  tags: ["test"],
  featured: true,
  summary: "Alpha fixture.",
  body: "Body.",
  readingTime: 1,
};

describe("<ProjectCard>", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders an article that links to /work/<slug>", () => {
    render(<ProjectCard project={PROJECT} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/work/alpha-2024");
  });

  it("renders the thumbnail with alt set to the project title", () => {
    render(<ProjectCard project={PROJECT} />);
    const img = screen.getByAltText("Alpha 2024");
    expect(img).toBeInTheDocument();
  });

  it("renders the project title, year, and category label in Spanish", () => {
    const { container } = render(<ProjectCard project={PROJECT} />);
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading.textContent).toBe("Alpha 2024");
    const text = container.textContent ?? "";
    expect(text).toContain("2024");
    expect(text).toContain("Videoclip");
    expect(text).not.toContain("music-video");
  });
});
