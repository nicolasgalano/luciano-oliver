import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Container } from "@/components/Container";

describe("<Container>", () => {
  it("renders children inside a div by default", () => {
    const { container } = render(
      <Container>
        <span>hello</span>
      </Container>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.tagName).toBe("DIV");
    expect(root.textContent).toBe("hello");
  });

  it("applies max-w-[70rem] when size='default'", () => {
    const { container } = render(
      <Container size="default">
        <span>x</span>
      </Container>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("data-container-size")).toBe("default");
    expect(root.className).toContain("max-w-[70rem]");
  });

  it("renders narrow, default, wide with different max-width classes", () => {
    const { container: c1 } = render(
      <Container size="narrow">
        <span>n</span>
      </Container>,
    );
    const { container: c2 } = render(
      <Container size="default">
        <span>d</span>
      </Container>,
    );
    const { container: c3 } = render(
      <Container size="wide">
        <span>w</span>
      </Container>,
    );

    const narrow = c1.firstElementChild as HTMLElement;
    const def = c2.firstElementChild as HTMLElement;
    const wide = c3.firstElementChild as HTMLElement;

    expect(narrow.className).toContain("max-w-[40rem]");
    expect(def.className).toContain("max-w-[70rem]");
    expect(wide.className).toContain("max-w-[90rem]");

    expect(narrow.className).not.toContain("max-w-[70rem]");
    expect(narrow.className).not.toContain("max-w-[90rem]");
    expect(def.className).not.toContain("max-w-[40rem]");
    expect(def.className).not.toContain("max-w-[90rem]");
    expect(wide.className).not.toContain("max-w-[40rem]");
    expect(wide.className).not.toContain("max-w-[70rem]");

    expect(narrow.getAttribute("data-container-size")).toBe("narrow");
    expect(def.getAttribute("data-container-size")).toBe("default");
    expect(wide.getAttribute("data-container-size")).toBe("wide");
  });

  it("preserves consumer className alongside internal classes", () => {
    const { container } = render(
      <Container className="custom-extra another-one">
        <span>x</span>
      </Container>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("custom-extra");
    expect(root.className).toContain("another-one");
    expect(root.className).toContain("mx-auto");
    expect(root.className).toContain("max-w-[70rem]");
  });

  it("respects the `as` prop to change the root tag", () => {
    const { container } = render(
      <Container as="article">
        <span>x</span>
      </Container>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe("ARTICLE");
  });
});
