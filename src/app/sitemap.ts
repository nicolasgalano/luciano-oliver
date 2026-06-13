import type { MetadataRoute } from "next";

import { getAllProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

/**
 * Builds the sitemap consumed by Next at `/sitemap.xml`.
 *
 * Returns 4 fixed entries (`/`, `/work`, `/about`, `/contact`) plus one
 * entry per project returned by `getAllProjects()`. `lastModified` is the
 * current build time — `project.year` reflects production year, not the
 * last HTML modification.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/work`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const projectEntries: MetadataRoute.Sitemap = getAllProjects().map(
    (project) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
    }),
  );

  return [...staticEntries, ...projectEntries];
}
