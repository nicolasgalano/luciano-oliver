import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Stack } from "@/components/Stack";

describe("<Stack>", () => {
  it("renders flex-col with gap-4 by default", () => {
    const { container } = render(
      <Stack>
        <span>a</span>
      </Stack>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.className).toContain("flex");
    expect(root.className).toContain("flex-col");
    expect(root.className).toContain("gap-4");
    expect(root.getAttribute("data-stack-direction")).toBe("column");
    expect(root.getAttribute("data-stack-gap")).toBe("4");
  });

  it("renders flex-row when direction='row'", () => {
    const { container } = render(
      <Stack direction="row">
        <span>a</span>
      </Stack>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("flex");
    expect(root.className).toContain("flex-row");
    expect(root.className).not.toContain("flex-col");
    expect(root.getAttribute("data-stack-direction")).toBe("row");
  });

  it("maps gap prop to the corresponding gap-N class", () => {
    const { container: c1 } = render(
      <Stack gap="2">
        <span>x</span>
      </Stack>,
    );
    const { container: c2 } = render(
      <Stack gap="8">
        <span>x</span>
      </Stack>,
    );

    const r1 = c1.firstElementChild as HTMLElement;
    const r2 = c2.firstElementChild as HTMLElement;

    expect(r1.className).toContain("gap-2");
    expect(r1.className).not.toContain("gap-8");
    expect(r2.className).toContain("gap-8");
    expect(r2.className).not.toContain("gap-2");

    expect(r1.getAttribute("data-stack-gap")).toBe("2");
    expect(r2.getAttribute("data-stack-gap")).toBe("8");
  });

  it("merges consumer className with internal classes", () => {
    const { container } = render(
      <Stack className="custom-stack extra">
        <span>x</span>
      </Stack>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("custom-stack");
    expect(root.className).toContain("extra");
    expect(root.className).toContain("flex");
    expect(root.className).toContain("flex-col");
    expect(root.className).toContain("gap-4");
  });
});
