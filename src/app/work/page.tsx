import type { Metadata } from "next";
import type { ReactElement } from "react";

import { Container } from "@/components/Container";
import { CategoryFilter } from "@/components/category-filter/CategoryFilter";
import { ProjectsGrid } from "@/components/projects-grid/ProjectsGrid";
import { getAllProjects } from "@/lib/content";
import {
  filterProjectsByCategory,
  resolveActiveCategory,
} from "@/lib/category-filter";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

type WorkPageProps = {
  searchParams: Promise<{ category?: string | string[] }>;
};

const EMPTY_CATEGORY_MESSAGE =
  "No hay proyectos en esta categoría todavía.";

const WORK_DESCRIPTION =
  "Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics.";

// `metadata` is a const (not a function), so it cannot read `searchParams`.
// That is the idiomatic Next 15 way of pinning a canonical to the bare path
// even when the page accepts query params (R14).
export const metadata: Metadata = {
  title: "Trabajo",
  description: WORK_DESCRIPTION,
  alternates: {
    canonical: "/work",
  },
  openGraph: {
    url: "/work",
    title: "Trabajo — Oliver Visuals",
    description: WORK_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trabajo — Oliver Visuals",
    description: WORK_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function WorkPage({
  searchParams,
}: WorkPageProps): Promise<ReactElement> {
  const sp = await searchParams;
  const activeCategory = resolveActiveCategory(sp.category);
  const allProjects = getAllProjects();
  const visibleProjects = filterProjectsByCategory(
    allProjects,
    activeCategory,
  );
  const emptyMessage =
    activeCategory !== null ? EMPTY_CATEGORY_MESSAGE : undefined;

  return (
    <Container size="default" as="section" className="mt-12 md:mt-16">
      <ProjectsGrid
        projects={visibleProjects}
        emptyMessage={emptyMessage}
        filter={<CategoryFilter activeCategory={activeCategory} />}
      />
    </Container>
  );
}
