import type { ReactNode } from "react";

import { ProjectCard } from "@/components/project-card/ProjectCard";
import type { Project } from "@/lib/content";

type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  emptyMessage?: string;
  filter?: ReactNode;
};

const DEFAULT_EMPTY_MESSAGE =
  "Todavía no hay proyectos publicados. Volvé pronto.";

export function ProjectsGrid({
  projects,
  emptyMessage,
  filter,
}: ProjectsGridProps) {
  const message = emptyMessage ?? DEFAULT_EMPTY_MESSAGE;
  return (
    <section>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">
        Trabajo
      </h1>

      {filter !== undefined && <div className="mt-8">{filter}</div>}

      {projects.length === 0 ? (
        <p
          className={[
            "font-body text-base md:text-lg text-text-muted",
            filter !== undefined ? "mt-6" : "mt-8",
          ].join(" ")}
        >
          {message}
        </p>
      ) : (
        <div
          data-testid="projects-grid"
          className={[
            "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8",
            filter !== undefined ? "mt-8" : "mt-10",
          ].join(" ")}
        >
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
