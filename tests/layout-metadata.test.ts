import { describe, expect, it } from "vitest";

import { metadata } from "@/app/layout";

describe("layout metadata", () => {
  it("declares metadataBase pointing at the canonical site URL (R1)", () => {
    expect(metadata.metadataBase).toBeInstanceOf(URL);
    expect(metadata.metadataBase?.href).toBe("https://olivervisuals.com.ar/");
  });

  it("declares the title template (R2)", () => {
    const title = metadata.title as { default: string; template: string };
    expect(title.default).toBe(
      "Oliver Visuals — Diseñador Multimedia y Editor",
    );
    expect(title.template).toBe("%s — Oliver Visuals");
  });

  it("declares the global description (R3)", () => {
    expect(metadata.description).toBe(
      "Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics.",
    );
  });

  it("declares openGraph.siteName as 'Oliver Visuals' (R8)", () => {
    const og = metadata.openGraph as { siteName?: string } | undefined;
    expect(og?.siteName).toBe("Oliver Visuals");
  });

  it("declares Open Graph image with the expected dimensions (R4)", () => {
    const og = metadata.openGraph;
    expect(og).toBeDefined();
    const images = og?.images;
    expect(Array.isArray(images)).toBe(true);
    const first = (images as Array<{ url: string; width?: number; height?: number }>)[0];
    expect(first.url).toBe("/og-default.png");
    expect(first.width).toBe(1200);
    expect(first.height).toBe(630);
  });

  it("declares Twitter Card type as summary_large_image (R5)", () => {
    const twitter = metadata.twitter as { card: string } | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });

  it("declares the global canonical as '/' (R6)", () => {
    expect(metadata.alternates?.canonical).toBe("/");
  });
});
