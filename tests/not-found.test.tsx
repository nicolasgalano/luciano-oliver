import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import NotFoundPage from "@/app/not-found";

describe("<NotFoundPage>", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the decorative 404 glyph hidden from assistive tech", () => {
    render(<NotFoundPage />);
    const glyph = screen.getByText("404");
    expect(glyph).toHaveAttribute("aria-hidden", "true");
  });

  it("renders the human-readable heading as an <h1>", () => {
    render(<NotFoundPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Esta página no existe.",
    );
  });

  it("renders a link back to the home page", () => {
    render(<NotFoundPage />);
    const link = screen.getByRole("link", { name: /volver al inicio/i });
    expect(link).toHaveAttribute("href", "/");
  });

  it("renders a secondary link to /work", () => {
    render(<NotFoundPage />);
    const link = screen.getByRole("link", { name: /ver los proyectos/i });
    expect(link).toHaveAttribute("href", "/work");
  });

  it("does not render error details to the user", () => {
    const { container } = render(<NotFoundPage />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/stack/i);
    expect(text).not.toMatch(/error:/i);
    expect(container.querySelector("pre")).toBeNull();
    expect(container.querySelector("code")).toBeNull();
  });
});
