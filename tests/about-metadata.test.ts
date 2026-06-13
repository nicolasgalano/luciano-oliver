import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { generateMetadata } from "@/app/about/page";

const FIXTURE_PATH = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "about.mdx",
);

describe("about metadata (extended)", () => {
  beforeEach(() => {
    vi.stubEnv("LUCIANO_ABOUT_FILE", FIXTURE_PATH);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sets canonical to '/about' (R15, R36)", () => {
    const meta = generateMetadata();
    expect(meta.alternates?.canonical).toBe("/about");
  });

  it("includes the default OG image (R15, R36)", () => {
    const meta = generateMetadata();
    const images = meta.openGraph?.images as
      | Array<{ url: string }>
      | undefined;
    expect(images?.[0].url).toBe("/og-default.png");
  });

  it("uses Twitter Card 'summary_large_image' (R15, R36)", () => {
    const meta = generateMetadata();
    const twitter = meta.twitter as { card: string } | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });
});
