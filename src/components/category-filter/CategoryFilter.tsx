import Link from "next/link";

import {
  CATEGORY_LABELS_ES,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/lib/content-schema";

type CategoryFilterProps = {
  activeCategory: ProjectCategory | null;
};

const CHIP_BASE =
  "px-3 md:px-4 py-1.5 rounded-full text-sm border transition-colors duration-base ease-out";
const CHIP_ACTIVE = "border-text bg-text text-bg";
const CHIP_INACTIVE =
  "border-border text-text-muted bg-transparent hover:text-text hover:border-text-muted focus-visible:text-text focus-visible:border-text-muted";

export function CategoryFilter({ activeCategory }: CategoryFilterProps) {
  const isAllActive = activeCategory === null;
  return (
    <nav
      aria-label="Filtros de categoría"
      className="flex flex-wrap gap-2"
    >
      <Link
        href="/work"
        {...(isAllActive ? { "aria-current": "page" as const } : {})}
        className={`${CHIP_BASE} ${isAllActive ? CHIP_ACTIVE : CHIP_INACTIVE}`}
      >
        Todas
      </Link>
      {PROJECT_CATEGORIES.map((slug) => {
        const active = activeCategory === slug;
        return (
          <Link
            key={slug}
            href={`/work?category=${slug}`}
            {...(active ? { "aria-current": "page" as const } : {})}
            className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
          >
            {CATEGORY_LABELS_ES[slug]}
          </Link>
        );
      })}
    </nav>
  );
}
