import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/lib/content-schema";
import type { Project } from "@/lib/content";

export function resolveActiveCategory(
  raw: string | string[] | undefined,
): ProjectCategory | null {
  if (raw === undefined || raw === "") return null;
  if (Array.isArray(raw)) return null;
  if ((PROJECT_CATEGORIES as ReadonlyArray<string>).includes(raw)) {
    return raw as ProjectCategory;
  }
  return null;
}

export function filterProjectsByCategory(
  projects: ReadonlyArray<Project>,
  category: ProjectCategory | null,
): ReadonlyArray<Project> {
  if (category === null) return projects;
  return projects.filter((p) => p.category === category);
}
