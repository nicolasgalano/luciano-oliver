import { describe, expect, it } from "vitest";

import { generateMetadata } from "@/app/contact/page";

describe("contact metadata (extended)", () => {
  it("sets canonical to '/contact' (R16, R37)", () => {
    const meta = generateMetadata();
    expect(meta.alternates?.canonical).toBe("/contact");
  });

  it("includes the default OG image (R16, R37)", () => {
    const meta = generateMetadata();
    const images = meta.openGraph?.images as
      | Array<{ url: string }>
      | undefined;
    expect(images?.[0].url).toBe("/og-default.png");
  });

  it("uses Twitter Card 'summary_large_image' (R16, R37)", () => {
    const meta = generateMetadata();
    const twitter = meta.twitter as { card: string } | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });
});
