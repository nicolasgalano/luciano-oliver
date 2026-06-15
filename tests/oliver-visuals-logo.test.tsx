import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { OliverVisualsLogo } from "@/components/site-header/OliverVisualsLogo";

describe("<OliverVisualsLogo>", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders an svg with viewBox 0 0 64 64", () => {
    const { container } = render(<OliverVisualsLogo />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 64 64");
  });

  it("contains a <title> child reading 'Oliver Visuals'", () => {
    const { container } = render(<OliverVisualsLogo />);
    const title = container.querySelector("svg > title");
    expect(title?.textContent).toBe("Oliver Visuals");
  });

  it("contains the OV monogram", () => {
    const { container } = render(<OliverVisualsLogo />);
    expect(container.textContent).toContain("OV");
  });

  it("uses width=32 height=32 by default and respects size prop", () => {
    const { container, rerender } = render(<OliverVisualsLogo />);
    const svgDefault = container.querySelector("svg");
    expect(svgDefault?.getAttribute("width")).toBe("32");
    expect(svgDefault?.getAttribute("height")).toBe("32");

    rerender(<OliverVisualsLogo size={48} />);
    const svgResized = container.querySelector("svg");
    expect(svgResized?.getAttribute("width")).toBe("48");
    expect(svgResized?.getAttribute("height")).toBe("48");
  });

  it("is aria-hidden=true", () => {
    const { container } = render(<OliverVisualsLogo />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });
});
