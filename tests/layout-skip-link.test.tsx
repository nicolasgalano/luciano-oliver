import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

import RootLayout from "@/app/layout";

describe("RootLayout — skip link and landmark order", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function renderLayoutDom(): Document {
    const html = renderToString(
      createElement(RootLayout, {
        children: createElement("div", { "data-testid": "probe" }, "child"),
      }),
    );
    const parser = new DOMParser();
    return parser.parseFromString(`<!doctype html>${html}`, "text/html");
  }

  it("renders a skip-to-content link as the first body child", () => {
    const doc = renderLayoutDom();
    const body = doc.querySelector("body");
    expect(body).not.toBeNull();
    const firstChild = body?.firstElementChild;
    expect(firstChild).not.toBeNull();
    expect(firstChild?.tagName).toBe("A");
    expect(firstChild?.getAttribute("href")).toBe("#main");
    expect(firstChild?.textContent).toBe("Skip to content");
  });

  it("renders the main landmark with id='main'", () => {
    const doc = renderLayoutDom();
    const main = doc.querySelector("main#main");
    expect(main).not.toBeNull();
  });

  it("renders header before main and footer after main", () => {
    const doc = renderLayoutDom();
    const body = doc.querySelector("body");
    const children = Array.from(body?.children ?? []);
    const tagNames = children.map((c) => c.tagName);
    expect(tagNames[0]).toBe("A");
    expect(tagNames[1]).toBe("HEADER");
    expect(tagNames[2]).toBe("MAIN");
    expect(tagNames[3]).toBe("FOOTER");
  });
});
