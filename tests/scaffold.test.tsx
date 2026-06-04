import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("scaffold home page", () => {
  it("renders the scaffold home page with non-empty main", () => {
    render(<HomePage />);
    const main = screen.getByRole("main");
    expect(main).toBeInTheDocument();
    expect(main.textContent?.trim().length ?? 0).toBeGreaterThan(0);
  });
});
