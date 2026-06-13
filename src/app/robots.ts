import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Robots policy consumed by Next at `/robots.txt`. The site has no private
 * areas yet, so every crawler is allowed everywhere. The sitemap location is
 * advertised explicitly to speed up indexing.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
