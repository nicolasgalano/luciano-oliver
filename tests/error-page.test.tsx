import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import ErrorPage from "@/app/error";

describe("<ErrorPage>", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the decorative Error glyph hidden from assistive tech", () => {
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    const glyph = screen.getByText("Error");
    expect(glyph).toHaveAttribute("aria-hidden", "true");
  });

  it("renders the human-readable heading as an <h1>", () => {
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Algo salió mal.",
    );
  });

  it("invokes reset when the Try again button is clicked", () => {
    const resetMock = vi.fn();
    render(<ErrorPage error={new Error("boom")} reset={resetMock} />);
    fireEvent.click(
      screen.getByRole("button", { name: /intentar de nuevo/i }),
    );
    expect(resetMock).toHaveBeenCalledTimes(1);
  });

  it("renders a link back to the home page", () => {
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    expect(
      screen.getByRole("link", { name: /volver al inicio/i }),
    ).toHaveAttribute("href", "/");
  });

  it("logs the error to console.error exactly once on mount", () => {
    const spy = vi.mocked(console.error);
    const error = new Error("boom");
    render(<ErrorPage error={error} reset={() => {}} />);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(error);
  });

  it("does not render the raw error message, stack or digest to the DOM", () => {
    const error = Object.assign(new Error("boom"), { digest: "ABC123" });
    const { container } = render(
      <ErrorPage error={error} reset={() => {}} />,
    );
    const text = container.textContent ?? "";
    expect(text).not.toContain("boom");
    expect(text).not.toContain("ABC123");
    expect(text).not.toMatch(/error:/i);
  });
});
