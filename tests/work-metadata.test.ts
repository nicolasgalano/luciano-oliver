import { describe, expect, it } from "vitest";

import { metadata } from "@/app/work/page";

describe("work metadata", () => {
  it("sets canonical to '/work' (R13, R14, R34)", () => {
    expect(metadata.alternates?.canonical).toBe("/work");
  });

  it("uses title 'Trabajo' (R13)", () => {
    expect(metadata.title).toBe("Trabajo");
  });

  it("uses the work-specific description (R13, R28)", () => {
    expect(metadata.description).toBe(
      "Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics.",
    );
  });

  it("uses 'Trabajo — Oliver Visuals' for the OG and Twitter titles (R27)", () => {
    const og = metadata.openGraph as { title?: string } | undefined;
    const twitter = metadata.twitter as { title?: string } | undefined;
    expect(og?.title).toBe("Trabajo — Oliver Visuals");
    expect(twitter?.title).toBe("Trabajo — Oliver Visuals");
  });

  it("includes the default OG image (R13)", () => {
    const images = metadata.openGraph?.images as
      | Array<{ url: string }>
      | undefined;
    expect(images?.[0].url).toBe("/og-default.png");
  });

  it("uses Twitter Card 'summary_large_image' (R13)", () => {
    const twitter = metadata.twitter as { card: string } | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });
});
