import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/lib/content";
import { CATEGORY_LABELS_ES } from "@/lib/content-schema";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { slug, title, year, category, thumbnail } = project;
  const categoryLabel = CATEGORY_LABELS_ES[category];

  return (
    <Link
      href={`/work/${slug}`}
      className="group block"
      data-testid={`project-card-${slug}`}
    >
      <article className="flex flex-col gap-3">
        <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-surface">
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
            className="object-cover transition-transform duration-base ease-out group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-lg font-medium text-text-muted transition-colors duration-base ease-out group-hover:text-text">
            {title}
          </h3>
          <p className="font-body text-xs uppercase tracking-wide text-text-subtle">
            {year} <span aria-hidden="true">·</span> {categoryLabel}
          </p>
        </div>
      </article>
    </Link>
  );
}
