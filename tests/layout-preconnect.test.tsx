import { describe, expect, it, vi, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

import RootLayout from "@/app/layout";

const EXPECTED_PRECONNECT_HOSTS = [
  "https://www.youtube-nocookie.com",
  "https://i.ytimg.com",
  "https://player.vimeo.com",
];

function renderLayoutDom(): Document {
  const html = renderToString(
    createElement(RootLayout, {
      children: createElement("div", { "data-testid": "probe" }, "child"),
    }),
  );
  const parser = new DOMParser();
  return parser.parseFromString(`<!doctype html>${html}`, "text/html");
}

describe("RootLayout — preconnect hints (R9, R24)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders three <link rel=\"preconnect\"> tags with the expected hosts", () => {
    const doc = renderLayoutDom();
    const links = doc.querySelectorAll('link[rel="preconnect"]');
    const hrefs = Array.from(links).map((link) => link.getAttribute("href"));

    expect(links.length).toBe(3);
    for (const host of EXPECTED_PRECONNECT_HOSTS) {
      expect(hrefs).toContain(host);
    }
  });

  it("each preconnect link carries crossorigin=\"anonymous\"", () => {
    const doc = renderLayoutDom();
    const links = doc.querySelectorAll('link[rel="preconnect"]');

    expect(links.length).toBe(3);
    for (const link of Array.from(links)) {
      // React serializes `crossOrigin` to the HTML attribute `crossorigin`.
      expect(link.getAttribute("crossorigin")).toBe("anonymous");
    }
  });
});
