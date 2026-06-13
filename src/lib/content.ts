import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import {
  ProjectFrontmatterSchema,
  type ProjectFrontmatter,
  AboutFrontmatterSchema,
  type AboutFrontmatter,
} from "./content-schema";

export type Project = ProjectFrontmatter & {
  body: string;
  readingTime: number;
};

let cache: Project[] | null = null;

function resolveContentDir(): string {
  return (
    process.env.LUCIANO_CONTENT_DIR ??
    path.join(process.cwd(), "content", "projects")
  );
}

function computeReadingTime(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, " ")
    .split(/\s+/u)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function loadProjects(): Project[] {
  const dir = resolveContentDir();
  const entries = readdirSync(dir).filter((name) => name.endsWith(".mdx"));

  const seenSlugs = new Map<string, string[]>();
  const projects: Project[] = [];

  for (const filename of entries) {
    const fullPath = path.join(dir, filename);
    const relPath = path.relative(process.cwd(), fullPath);
    const raw = readFileSync(fullPath, "utf8");

    if (!raw.trimStart().startsWith("---")) {
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n  missing frontmatter`,
      );
    }

    const parsed = matter(raw);

    if (!parsed.data || Object.keys(parsed.data).length === 0) {
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n  missing frontmatter`,
      );
    }

    const result = ProjectFrontmatterSchema.safeParse(parsed.data);
    if (!result.success) {
      const formatted = result.error.issues
        .map((issue) => {
          const fieldPath = issue.path.join(".") || "(root)";
          return [
            `  field: ${fieldPath}`,
            `  message: ${issue.message}`,
          ].join("\n");
        })
        .join("\n\n");
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n${formatted}`,
      );
    }

    const fm = result.data;

    const filesForSlug = seenSlugs.get(fm.slug);
    if (filesForSlug) {
      filesForSlug.push(relPath);
    } else {
      seenSlugs.set(fm.slug, [relPath]);
    }

    projects.push({
      ...fm,
      body: parsed.content,
      readingTime: computeReadingTime(parsed.content),
    });
  }

  for (const [slug, files] of seenSlugs.entries()) {
    if (files.length > 1) {
      throw new Error(
        `duplicate slug "${slug}" in files: ${files.join(", ")}`,
      );
    }
  }

  projects.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return a.slug.localeCompare(b.slug);
  });

  return projects;
}

export function getAllProjects(): Project[] {
  if (cache === null) {
    cache = loadProjects();
  }
  return cache;
}

export function getProjectBySlug(slug: string): Project | null {
  if (slug === "") return null;
  return getAllProjects().find((p) => p.slug === slug) ?? null;
}

export function __resetProjectsCache(): void {
  cache = null;
}

export type AboutContent = AboutFrontmatter & { body: string };

export function getAboutContent(): AboutContent {
  const filePath =
    process.env.LUCIANO_ABOUT_FILE ??
    path.join(process.cwd(), "content", "about.mdx");

  const raw = readFileSync(filePath, "utf8");
  const parsed = matter(raw);

  const result = AboutFrontmatterSchema.safeParse(parsed.data);
  if (!result.success) {
    const relPath = path.relative(process.cwd(), filePath);
    const formatted = result.error.issues
      .map((issue) => {
        const fieldPath = issue.path.join(".") || "(root)";
        return [
          `  field: ${fieldPath}`,
          `  message: ${issue.message}`,
        ].join("\n");
      })
      .join("\n\n");
    throw new Error(
      `Invalid about frontmatter in ${relPath}\n${formatted}`,
    );
  }

  return {
    ...result.data,
    body: parsed.content,
  };
}
