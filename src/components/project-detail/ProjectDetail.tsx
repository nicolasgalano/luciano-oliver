import Link from "next/link";

import { Stack } from "@/components/Stack";
import { VideoEmbed } from "@/components/video-embed/VideoEmbed";
import type { Project } from "@/lib/content";
import { CATEGORY_LABELS_ES } from "@/lib/content-schema";

type ProjectDetailProps = {
  project: Project;
  nextProject: Project;
};

function isPlaceholder(value: string): boolean {
  return value.trim().toLowerCase().startsWith("todo");
}

function splitBodyParagraphs(body: string): string[] {
  return body
    .split(/\n{2,}/u)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export function ProjectDetail({ project, nextProject }: ProjectDetailProps) {
  const showRole = !isPlaceholder(project.role);
  const showClient = !isPlaceholder(project.client);
  const showTags = project.tags.length > 0;
  const paragraphs = splitBodyParagraphs(project.body);

  return (
    <Stack direction="column" gap="10">
      <h1
        data-testid="project-detail-title"
        className="font-display text-4xl md:text-6xl font-semibold tracking-tight text-text"
      >
        {project.title}
      </h1>

      <dl
        data-testid="project-detail-metadata"
        className="grid grid-cols-1 gap-y-2 md:grid-cols-[max-content_1fr] md:gap-x-6 font-body text-base md:text-lg"
      >
        {showRole && (
          <>
            <dt className="font-medium text-text-muted">Rol</dt>
            <dd className="text-text">{project.role}</dd>
          </>
        )}
        {showClient && (
          <>
            <dt className="font-medium text-text-muted">Cliente</dt>
            <dd className="text-text">{project.client}</dd>
          </>
        )}
        <dt className="font-medium text-text-muted">Año</dt>
        <dd className="text-text">{project.year}</dd>
        <dt className="font-medium text-text-muted">Categoría</dt>
        <dd className="text-text">{CATEGORY_LABELS_ES[project.category]}</dd>
        {showTags && (
          <>
            <dt className="font-medium text-text-muted">Etiquetas</dt>
            <dd className="text-text">{project.tags.join(", ")}</dd>
          </>
        )}
      </dl>

      <VideoEmbed
        provider={project.videoProvider}
        videoId={project.videoId}
        title={project.title}
        thumbnail={project.thumbnail}
        autoplay={false}
        loop={false}
        muted={false}
        controls={true}
      />

      {paragraphs.length > 0 && (
        <section
          data-testid="project-detail-body"
          className="flex flex-col gap-4 font-body text-base md:text-lg text-text"
        >
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </section>
      )}

      <Link
        href={`/work/${nextProject.slug}`}
        data-testid="project-detail-next-link"
        className="group mt-8 inline-flex flex-col gap-1 text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent"
      >
        <span className="text-xs md:text-sm uppercase tracking-wide text-text-muted group-hover:text-accent">
          Próximo proyecto
        </span>
        <span className="font-display text-2xl md:text-3xl font-medium">
          {nextProject.title} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </Stack>
  );
}
