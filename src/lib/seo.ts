import type { Metadata } from "next";

import type { Project } from "./content";
import { CATEGORY_LABELS_ES } from "./content-schema";
import { SITE_CONFIG } from "./site-config";

/**
 * Single source of truth for the canonical site URL.
 *
 * Lives here (instead of `src/lib/site-config.ts`) by deliberate decision —
 * feature #11 declared `site-config.ts` inviolable for follow-up features.
 * A future retrofit may consolidate this constant into `site-config.ts` once
 * more than one consumer (deploy scripts, email templates, etc.) requires it.
 *
 * @see specs/seo_metadata/design.md — "Decisión: hardcodear `SITE_URL`"
 */
export const SITE_URL = "https://olivervisuals.com.ar" as const;

/**
 * Default Open Graph image reused by every page that does not provide its own.
 * Matches the binary asset at `public/og-default.png` (1200×630 PNG).
 *
 * The literal shape (`url`/`width`/`height`/`alt`) is compatible with both the
 * `OpenGraph.images` array and the Twitter Card image array exposed by Next's
 * `Metadata` type.
 */
export const DEFAULT_OG_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: "Oliver Visuals — Diseñador Multimedia y Editor",
} as const;

// Compile-time guard: the literal must remain assignable to whatever
// `Metadata.openGraph.images` accepts. If Next ever changes its types, this
// dead assignment will surface the breakage immediately.
const _DEFAULT_OG_IMAGE_TYPECHECK: NonNullable<
  NonNullable<Metadata["openGraph"]>["images"]
> = [DEFAULT_OG_IMAGE];
void _DEFAULT_OG_IMAGE_TYPECHECK;

/**
 * Normalizes an arbitrary path into a value suitable for
 * `metadata.alternates.canonical`. Next 15 resolves the result against
 * `metadataBase`, so we only need to return a clean relative path.
 *
 * Rules:
 * - Empty or missing input → `"/"`.
 * - Strip the `?query` and `#fragment` parts.
 * - Ensure a leading `/`.
 * - Strip trailing slash unless the path is just `/`.
 */
export function getCanonicalPath(input: string): string {
  if (typeof input !== "string" || input.length === 0) return "/";
  // Drop query and fragment.
  const noQuery = input.split("?")[0]!.split("#")[0]!;
  if (noQuery === "" || noQuery === "/") return "/";
  const withLeadingSlash = noQuery.startsWith("/") ? noQuery : `/${noQuery}`;
  if (withLeadingSlash === "/") return "/";
  // Strip trailing slash unless the path is just "/".
  return withLeadingSlash.length > 1 && withLeadingSlash.endsWith("/")
    ? withLeadingSlash.slice(0, -1)
    : withLeadingSlash;
}

export type OrganizationJsonLd = {
  readonly "@context": "https://schema.org";
  readonly "@type": "Organization";
  readonly name: string;
  readonly url: string;
  readonly sameAs: ReadonlyArray<string>;
  readonly founder: {
    readonly "@type": "Person";
    readonly name: string;
    readonly jobTitle: string;
    readonly email: string;
  };
};

/**
 * Builds the Schema.org `Organization` JSON-LD object injected on the home
 * page. The brand (`Oliver Visuals`) is the primary entity; the founder
 * (`Luciano Oliver`) is nested as a `Person`. All fields are derived from
 * `SITE_CONFIG` and `SITE_URL` — no hardcoded literals beyond the constant
 * `@context`/`@type`.
 *
 * Replaces the previous `buildPersonJsonLd()` helper after feature
 * `rebrand_oliver_visuals` reassigned the site identity (R19, R20).
 */
export function buildOrganizationJsonLd(): OrganizationJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_URL,
    sameAs: [
      SITE_CONFIG.social.instagram.url,
      SITE_CONFIG.social.vimeo.url,
      SITE_CONFIG.social.linkedin.url,
    ],
    founder: {
      "@type": "Person",
      name: SITE_CONFIG.founderName,
      jobTitle: SITE_CONFIG.role,
      email: `mailto:${SITE_CONFIG.email}`,
    },
  };
}

export type VideoObjectJsonLd = {
  readonly "@context": "https://schema.org";
  readonly "@type": "VideoObject";
  readonly name: string;
  readonly description: string;
  readonly thumbnailUrl: string;
  readonly uploadDate: string;
  readonly embedUrl: string;
};

/**
 * Builds the Schema.org `VideoObject` JSON-LD object injected on
 * `/work/[slug]`. Derives every field from the validated project frontmatter
 * and the privacy-enhanced provider URL conventions used by `<VideoEmbed>`.
 *
 * When `project.summary` is still the placeholder `"TODO …"` we synthesize
 * a description from the title + Spanish category label. Originally (R26 of
 * #12) this branch omitted `description` from the JSON-LD payload, but
 * keeping the field always populated mirrors the policy applied to
 * `<meta name="description">` after feature #13 (deploy_and_lighthouse).
 */
export function buildVideoObjectJsonLd(project: Project): VideoObjectJsonLd {
  const embedUrl =
    project.videoProvider === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${project.videoId}`
      : `https://player.vimeo.com/video/${project.videoId}?dnt=1`;

  const thumbnailUrl = project.thumbnail.startsWith("/")
    ? `${SITE_URL}${project.thumbnail}`
    : project.thumbnail;

  const description = project.summary
    .trim()
    .toLowerCase()
    .startsWith("todo")
    ? `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de ${SITE_CONFIG.founderName}.`
    : project.summary;

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: project.title,
    description,
    thumbnailUrl,
    uploadDate: `${project.year}-01-01`,
    embedUrl,
  } as const;
}
