import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import tailwindConfig from "../tailwind.config";
import RootLayout from "@/app/layout";

const TOKEN_SECTIONS = [
  "colors",
  "spacing",
  "borderRadius",
  "boxShadow",
  "fontFamily",
  "fontSize",
  "lineHeight",
  "letterSpacing",
  "transitionDuration",
  "transitionTimingFunction",
] as const;

const VALUE_ALLOWLIST = new Set(["0", "9999px"]);

describe("design tokens — Tailwind references", () => {
  it("tailwind config references tokens via var(--token), not literal values", () => {
    const extend = tailwindConfig.theme?.extend as
      | Record<string, Record<string, unknown>>
      | undefined;
    expect(extend).toBeTruthy();

    for (const section of TOKEN_SECTIONS) {
      const group = extend?.[section];
      expect(group, `theme.extend.${section} should be defined`).toBeTruthy();

      for (const [key, value] of Object.entries(group ?? {})) {
        expect(typeof value, `theme.extend.${section}.${key} should be string`).toBe("string");
        const str = value as string;
        const isVar = str.startsWith("var(--");
        const isAllowed = VALUE_ALLOWLIST.has(str);
        expect(
          isVar || isAllowed,
          `theme.extend.${section}.${key} = "${str}" must be a var(--token) reference or in allowlist`,
        ).toBe(true);
      }
    }
  });

  it("tailwind config sets darkMode to class", () => {
    expect(tailwindConfig.darkMode).toBe("class");
  });
});

describe("design tokens — dark mode default", () => {
  it("layout sets html className to include 'dark' for default dark mode", () => {
    const tree = createElement(RootLayout, {
      children: createElement("div", null, "ok"),
    });
    const html = renderToString(tree);
    expect(html).toContain('class="dark');
  });
});
