import path from "node:path";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { generateMetadata } from "@/app/work/[slug]/page";
import { __resetProjectsCache } from "@/lib/content";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
  }),
}));

const FIXTURE_ROOT = path.resolve(
  __dirname,
  "fixtures",
  "content",
  "projects",
);

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

describe("project detail metadata (extended)", () => {
  beforeEach(() => {
    setFixtureDir("detail-three");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.clearAllMocks();
  });

  it("sets canonical to '/work/delta-2025' (R17, R35)", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "delta-2025" }),
    });
    expect(meta.alternates?.canonical).toBe("/work/delta-2025");
  });

  it("sets openGraph.url and type=article (R17, R35)", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "delta-2025" }),
    });
    expect(meta.openGraph?.url).toBe("/work/delta-2025");
    expect(
      (meta.openGraph as { type?: string } | undefined)?.type,
    ).toBe("article");
  });

  it("includes the default OG image (R17, R35)", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "delta-2025" }),
    });
    const images = meta.openGraph?.images as
      | Array<{ url: string }>
      | undefined;
    expect(images?.[0].url).toBe("/og-default.png");
  });

  it("uses Twitter Card 'summary_large_image' with the project title (R17, R35)", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "delta-2025" }),
    });
    const twitter = meta.twitter as
      | { card: string; title?: string }
      | undefined;
    expect(twitter?.card).toBe("summary_large_image");
    expect(twitter?.title).toBe("Delta 2025");
  });

  it("returns empty metadata when slug is not found (R18)", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "does-not-exist" }),
    });
    expect(meta.alternates).toBeUndefined();
    expect(meta.openGraph).toBeUndefined();
    expect(meta.twitter).toBeUndefined();
  });
});
