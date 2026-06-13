import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/Container";
import { ProjectCard } from "@/components/project-card/ProjectCard";
import { Stack } from "@/components/Stack";
import { VideoEmbed } from "@/components/video-embed/VideoEmbed";
import { getAllProjects } from "@/lib/content";
import { DEFAULT_OG_IMAGE, buildOrganizationJsonLd } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

const MAX_FEATURED_CARDS = 6;

const HOME_DESCRIPTION =
  "Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics.";

export const metadata: Metadata = {
  title: "Inicio",
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: "Inicio — Oliver Visuals",
    description: HOME_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inicio — Oliver Visuals",
    description: HOME_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

export default function HomePage() {
  const featured = getAllProjects()
    .filter((p) => p.featured)
    .slice(0, MAX_FEATURED_CARDS);

  const orgJsonLd = buildOrganizationJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        // Source is fully controlled (SITE_CONFIG + SITE_URL), so
        // JSON.stringify cannot inject untrusted markup here.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <Container size="default" as="section" className="mt-12 md:mt-16">
        <Stack direction="column" gap="3" align="start">
          <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">
            {SITE_CONFIG.name}
          </h1>
          <p className="font-body text-base md:text-lg font-medium text-text-muted">
            {SITE_CONFIG.role}
          </p>
        </Stack>
      </Container>

      <Container size="wide" as="section" className="mt-16 md:mt-20">
        <VideoEmbed
          provider={SITE_CONFIG.showreel.provider}
          videoId={SITE_CONFIG.showreel.videoId}
          title={SITE_CONFIG.showreel.title}
        />
      </Container>

      {featured.length > 0 && (
        <Container size="default" as="section" className="mt-20 md:mt-24">
          <Stack direction="column" gap="8">
            <h2 className="font-display text-3xl md:text-4xl font-medium tracking-tight text-text">
              Trabajos destacados
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {featured.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
            <div className="mt-4">
              <Link href="/work" className={CTA_CLASS}>
                Ver todos los trabajos <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Stack>
        </Container>
      )}
    </>
  );
}
