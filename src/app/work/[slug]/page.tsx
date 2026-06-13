import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Container } from "@/components/Container";
import { ProjectDetail } from "@/components/project-detail/ProjectDetail";
import { getAllProjects, getProjectBySlug } from "@/lib/content";
import { CATEGORY_LABELS_ES } from "@/lib/content-schema";
import { DEFAULT_OG_IMAGE, buildVideoObjectJsonLd } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

type RouteParams = { slug: string };

type PageProps = {
  params: Promise<RouteParams>;
};

export async function generateStaticParams(): Promise<RouteParams[]> {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (project === null) return {};

  // When the project's `summary` is still the placeholder `"TODO …"` we
  // synthesize a description from the title + Spanish category label.
  // Originally (R15 of #8) this branch returned `undefined`, but that left
  // `<meta name="description">` absent which Lighthouse SEO penalized — see
  // feature #13 (deploy_and_lighthouse) for the policy change.
  const resolvedDescription = project.summary
    .trim()
    .toLowerCase()
    .startsWith("todo")
    ? `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de ${SITE_CONFIG.founderName}.`
    : project.summary;

  const canonical = `/work/${project.slug}`;

  return {
    title: project.title,
    description: resolvedDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      url: canonical,
      title: project.title,
      description: resolvedDescription,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: resolvedDescription,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) {
    notFound();
  }
  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];

  const videoJsonLd = buildVideoObjectJsonLd(project);

  return (
    <>
      <script
        type="application/ld+json"
        // Project frontmatter is validated by Zod; SITE_URL is a static
        // constant. JSON.stringify therefore cannot inject untrusted markup.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <Container size="default" as="section" className="mt-12 md:mt-16">
        <ProjectDetail project={project} nextProject={nextProject} />
      </Container>
    </>
  );
}
