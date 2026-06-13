# category_filter — Tasks

> Checklist ejecutable. El `implementer` marca `[x]` al cierre de
> cada task. El `reviewer` rechaza si quedan `[ ]` sin justificación
> o si falta cobertura de algún `R<n>` declarado en
> `requirements.md`. Cada task referencia los `R<n>` que cubre.
>
> Orden recomendado:
> 1. Fixtures de test (`category-mixed/`).
> 2. Helpers puros en `src/lib/category-filter.ts`.
> 3. Componente nuevo `<CategoryFilter>`.
> 4. Refactor aditivo de `<ProjectsGrid>`.
> 5. Refactor de `src/app/work/page.tsx` (consumo de `searchParams`).
> 6. Tests (helpers → UI → integración).
> 7. Verificación final (`./init.sh`, build, smoke manual).
>
> Razón del orden: typecheck del page depende del componente y del
> helper; los tests dependen de fixtures, helpers, componente y
> page; la verificación final depende de todo lo anterior.

---

## Fixtures de test

- [x] **T1 — Crear el subset `tests/fixtures/content/projects/category-mixed/`
  con 4 archivos `.mdx` válidos.** Crear el directorio y dentro los
  cuatro archivos según `design.md` §"Fixtures de test
  (`tests/fixtures/content/projects/category-mixed/*.mdx`)":
  - `mvi-2025-a.mdx`: `slug: "mvi-2025-a"`, `year: 2025`,
    `category: "music-video"`, `videoProvider: "youtube"`,
    `videoId: "mvi202501a"`, `thumbnail: "/thumbnails/mvi-a.jpg"`,
    `tags: ["test"]`, `featured: true`, `title: "MVI 2025 A"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Music video
    fixture A for category filter."`, body `"Body."`.
  - `mvi-2024-b.mdx`: `slug: "mvi-2024-b"`, `year: 2024`,
    `category: "music-video"`, `videoProvider: "youtube"`,
    `videoId: "mvi202401b"`, `thumbnail: "/thumbnails/mvi-b.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "MVI 2024 B"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Music video
    fixture B for category filter."`, body `"Body."`.
  - `cmm-2023-c.mdx`: `slug: "cmm-2023-c"`, `year: 2023`,
    `category: "commercial"`, `videoProvider: "youtube"`,
    `videoId: "cmm202301c"`, `thumbnail: "/thumbnails/cmm-c.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "CMM 2023 C"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Commercial
    fixture C for category filter."`, body `"Body."`.
  - `nar-2022-d.mdx`: `slug: "nar-2022-d"`, `year: 2022`,
    `category: "narrative"`, `videoProvider: "youtube"`,
    `videoId: "nar202201d"`, `thumbnail: "/thumbnails/nar-d.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "NAR 2022 D"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Narrative
    fixture D for category filter."`, body `"Body."`.

  Verificar que los cuatro pasen `ProjectFrontmatterSchema` (correr
  `npm run typecheck` y observar que no haya errores; al cargar
  desde un test que llame `getAllProjects()` apuntando a
  `category-mixed/`, no debe lanzar). El orden determinista
  esperado tras `getAllProjects()` es `[mvi-2025-a, mvi-2024-b,
  cmm-2023-c, nar-2022-d]` (year desc). Cubre: **R26**.

---

## Helpers puros

- [x] **T2 — Crear `src/lib/category-filter.ts` con dos helpers
  puros.** Sin `"use client"`, sin imports de React ni Next. Solo
  TypeScript y el enum del schema. Estructura:

  ```ts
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
  ```

  El cast `(PROJECT_CATEGORIES as ReadonlyArray<string>)` y el
  `raw as ProjectCategory` están justificados en `design.md`
  §"Decisión 2". El reviewer NO debe rechazar por estos casts. Si
  ESLint se queja del cast, está permitido (y solo en estas dos
  líneas) silenciar con un comentario `// eslint-disable-next-line`
  acotado. Cubre: **R17, R18**.

---

## Componente nuevo `<CategoryFilter>`

- [x] **T3 — Crear `src/components/category-filter/CategoryFilter.tsx`
  (Server Component).** Sin `"use client"`. Implementar según
  `design.md` §"Firmas / contratos clave" y §"Decisión 8":

  ```tsx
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
  const CHIP_ACTIVE =
    "border-text bg-text text-bg";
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
          {...(isAllActive ? { "aria-current": "page" } : {})}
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
              {...(active ? { "aria-current": "page" } : {})}
              className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
            >
              {CATEGORY_LABELS_ES[slug]}
            </Link>
          );
        })}
      </nav>
    );
  }
  ```

  Reglas:
  - Export named (no default).
  - Sin `data-testid` añadido a los chips (los tests localizan por
    rol `link` y por texto, no por testid; mantenemos el DOM limpio).
  - Las clases `border-border`, `bg-text`, `text-bg`, etc. ya están
    declaradas en `tailwind.config.ts` (verificable en líneas 8-19
    del archivo). NO se introducen colores hardcoded.
  - El orden de los chips es: "Todas" primero, después
    `PROJECT_CATEGORIES.map(...)` (el orden literal del enum:
    commercial, music-video, narrative, motion-graphics).
  - Layout: `flex flex-wrap gap-2`. Permite que en mobile (< 360px)
    los chips wrappeen a una segunda fila sin overflow horizontal.

  Cubre: **R7, R8, R9, R10, R11, R12, R13, R21**.

---

## Refactor aditivo de `<ProjectsGrid>`

- [x] **T4 — Modificar `src/components/projects-grid/ProjectsGrid.tsx`
  para aceptar las props opcionales `emptyMessage?` y `filter?`.**
  El componente sigue siendo Server Component (sin `"use client"`).
  Reemplazar el contenido por la implementación exacta de
  `design.md` §"Decisión 4 — Renderizado dentro de
  `<ProjectsGrid>`":

  ```tsx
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
  ```

  Verificaciones:
  - El string literal del default empty message debe coincidir
    exactamente con el del test existente en
    `tests/projects-grid.test.tsx` (case-insensitive regex
    `/todavía no hay proyectos publicados\. volvé pronto\./i`).
  - El `data-testid="projects-grid"` se preserva.
  - Las clases `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3
    gap-6 md:gap-8` se preservan (con `mt-8` cuando hay filter,
    `mt-10` cuando no).
  - El componente NO importa nada de `<CategoryFilter>` ni del
    helper de filtro: queda agnóstico de la feature #9.
  - Correr `npm run test -- tests/projects-grid.test.tsx`
    inmediatamente después de este cambio: TODOS los tests
    existentes deben seguir verdes (5 tests). Si alguno rompe, el
    cambio NO fue puramente aditivo y se debe revisar.

  Cubre: **R14, R20, R30**.

---

## Refactor de `src/app/work/page.tsx`

- [x] **T5 — Modificar `src/app/work/page.tsx` para consumir
  `searchParams` y orquestar el filtro.** Reemplazar el contenido
  por la implementación de `design.md` §"`src/app/work/page.tsx`":

  ```tsx
  import type { ReactElement } from "react";

  import { Container } from "@/components/Container";
  import { CategoryFilter } from "@/components/category-filter/CategoryFilter";
  import { ProjectsGrid } from "@/components/projects-grid/ProjectsGrid";
  import { getAllProjects } from "@/lib/content";
  import {
    filterProjectsByCategory,
    resolveActiveCategory,
  } from "@/lib/category-filter";

  type WorkPageProps = {
    searchParams: Promise<{ category?: string | string[] }>;
  };

  const EMPTY_CATEGORY_MESSAGE =
    "No hay proyectos en esta categoría todavía.";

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
  ```

  Verificaciones:
  - La página es `async` (cambia el contrato desde la versión
    síncrona de #7).
  - El `EMPTY_CATEGORY_MESSAGE` literal coincide con el de R15 y
    con el del test de R29 (caso "category-specific empty state").
  - NO se exporta `metadata` ni `generateMetadata` en esta feature.
  - El `Container size="default" as="section" className="mt-12
    md:mt-16"` se mantiene idéntico al estado pre-#9.
  - Correr `npm run typecheck` justo después de este cambio. Si
    hay error de tipo en `searchParams` (probable si la versión de
    `next/types` en el proyecto no expone `PageProps` con la
    convención de Next 15), declarar el tipo `WorkPageProps`
    inline (como en el ejemplo) y NO importar de Next.

  Cubre: **R1, R2, R3, R4, R5, R6, R19**.

- [x] **T6 — Verificar que `tests/projects-grid.test.tsx` sigue
  verde sin modificaciones.** El test existente importa
  `WorkPage` como default export de `@/app/work/page` y lo renderiza
  con `render(<WorkPage />)`. Tras T5, `WorkPage` ahora requiere
  prop `searchParams`. ESTO ROMPE LOS TESTS EXISTENTES.

  **Resolución obligatoria:** modificar `tests/projects-grid.test.tsx`
  para pasar `searchParams: Promise.resolve({})` en cada `render`.
  Como el archivo es de #7 y los renders deben seguir asertando lo
  mismo (sin filtro activo = grid completa), el cambio es mecánico:
  cambiar cada `render(<WorkPage />)` por `render(await WorkPage({
  searchParams: Promise.resolve({}) }))` y marcar cada `it` como
  `async`.

  Cambio concreto en `tests/projects-grid.test.tsx`:
  - Importar `WorkPage` igual (no cambia).
  - En cada `it`, convertirlo a `async` y reemplazar:
    ```ts
    render(<WorkPage />);
    ```
    por:
    ```ts
    const element = await WorkPage({ searchParams: Promise.resolve({}) });
    render(element);
    ```
  - Como ahora `WorkPage` siempre renderiza el `<CategoryFilter>`
    (filter está siempre presente en `/work`), los tests existentes
    que cuentan cards no se ven afectados: `screen.queryAllByTestId(/^project-card-/)`
    sigue devolviendo solo las cards.
  - El test "renders the empty state message when there are no
    projects" debe seguir pasando: cuando no hay proyectos y no
    hay filtro activo, el mensaje genérico se muestra (
    `emptyMessage` queda `undefined` en `<ProjectsGrid>` →
    default `DEFAULT_EMPTY_MESSAGE`).
  - El test "renders the grid wrapper with responsive column
    classes" debe seguir encontrando el `data-testid="projects-grid"`.

  **IMPORTANTE:** esta task NO añade tests nuevos en
  `tests/projects-grid.test.tsx`. Solo adapta los renders al
  cambio del page para preservar la suite verde. Si el implementer
  considera que los tests adaptados ya no asertan lo que se
  esperaba en #7, ESCALA con razón en
  `progress/impl_category_filter.md`. NO duplicar tests; los
  nuevos casos (filtro activo, fallback inválido, estado vacío
  específico) viven en `tests/work-category-filter.test.tsx`
  (T9).

  Correr `npm run test -- tests/projects-grid.test.tsx`. Esperar
  5/5 verdes. Cubre: **R30**.

---

## Tests nuevos

- [x] **T7 — Crear `tests/category-filter.test.ts` con casos para
  los helpers puros.** Sin Testing Library, sin renders. Solo
  Vitest. Casos según `design.md` §"Estructura de tests" tabla
  "`tests/category-filter.test.ts`":

  ```ts
  import { describe, expect, it } from "vitest";

  import {
    filterProjectsByCategory,
    resolveActiveCategory,
  } from "@/lib/category-filter";
  import type { Project } from "@/lib/content";

  function makeProject(slug: string, category: Project["category"]): Project {
    return {
      slug,
      title: slug,
      year: 2024,
      role: "Editor",
      client: "Test",
      category,
      videoProvider: "youtube",
      videoId: "abcdefghij1",
      thumbnail: "/thumb.jpg",
      tags: [],
      featured: false,
      summary: "test",
      body: "",
      readingTime: 1,
    };
  }

  describe("resolveActiveCategory", () => {
    it("returns null when raw is undefined", () => {
      expect(resolveActiveCategory(undefined)).toBeNull();
    });
    it("returns null when raw is empty string", () => {
      expect(resolveActiveCategory("")).toBeNull();
    });
    it("returns the typed slug when raw is exactly an enum value", () => {
      expect(resolveActiveCategory("music-video")).toBe("music-video");
      expect(resolveActiveCategory("commercial")).toBe("commercial");
      expect(resolveActiveCategory("narrative")).toBe("narrative");
      expect(resolveActiveCategory("motion-graphics")).toBe("motion-graphics");
    });
    it("returns null when raw is an unknown slug", () => {
      expect(resolveActiveCategory("foo")).toBeNull();
    });
    it("returns null when raw is an array of strings", () => {
      expect(resolveActiveCategory(["music-video", "commercial"])).toBeNull();
    });
    it("returns null when raw has different casing (case sensitive)", () => {
      expect(resolveActiveCategory("Music-Video")).toBeNull();
      expect(resolveActiveCategory("COMMERCIAL")).toBeNull();
    });
  });

  describe("filterProjectsByCategory", () => {
    const projects = [
      makeProject("a", "music-video"),
      makeProject("b", "music-video"),
      makeProject("c", "commercial"),
      makeProject("d", "narrative"),
    ];

    it("returns the array unchanged when category is null", () => {
      expect(filterProjectsByCategory(projects, null)).toEqual(projects);
    });
    it("filters to projects matching the given category, preserving order", () => {
      const result = filterProjectsByCategory(projects, "music-video");
      expect(result.map((p) => p.slug)).toEqual(["a", "b"]);
    });
    it("returns an empty array when no project matches", () => {
      expect(filterProjectsByCategory(projects, "motion-graphics")).toEqual([]);
    });
  });
  ```

  Verificar que correr `npm run test -- tests/category-filter.test.ts`
  da 9/9 verdes. Cubre: **R5, R6, R17, R18**.

- [x] **T8 — Crear `tests/category-filter-ui.test.tsx` con casos
  de render aislado de `<CategoryFilter>`.** Sin fixtures (el
  componente no lee de filesystem). Solo Testing Library. Casos
  según `design.md` §"Estructura de tests" tabla
  "`tests/category-filter-ui.test.tsx`":

  ```tsx
  import { cleanup, render, screen, within } from "@testing-library/react";
  import { afterEach, describe, expect, it } from "vitest";

  import { CategoryFilter } from "@/components/category-filter/CategoryFilter";

  describe("<CategoryFilter>", () => {
    afterEach(() => cleanup());

    it("renders five chips with Spanish labels in enum order", () => {
      render(<CategoryFilter activeCategory={null} />);
      const nav = screen.getByRole("navigation", { name: /filtros de categoría/i });
      const links = within(nav).getAllByRole("link");
      expect(links.map((a) => a.textContent)).toEqual([
        "Todas",
        "Publicidad",
        "Videoclip",
        "Narrativa",
        "Motion graphics",
      ]);
    });

    it("renders hrefs derived from the enum", () => {
      render(<CategoryFilter activeCategory={null} />);
      expect(screen.getByRole("link", { name: "Todas" })).toHaveAttribute(
        "href",
        "/work",
      );
      expect(screen.getByRole("link", { name: "Publicidad" })).toHaveAttribute(
        "href",
        "/work?category=commercial",
      );
      expect(screen.getByRole("link", { name: "Videoclip" })).toHaveAttribute(
        "href",
        "/work?category=music-video",
      );
      expect(screen.getByRole("link", { name: "Narrativa" })).toHaveAttribute(
        "href",
        "/work?category=narrative",
      );
      expect(screen.getByRole("link", { name: "Motion graphics" })).toHaveAttribute(
        "href",
        "/work?category=motion-graphics",
      );
    });

    it("marks 'Todas' as active when activeCategory is null", () => {
      render(<CategoryFilter activeCategory={null} />);
      expect(screen.getByRole("link", { name: "Todas" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      for (const label of ["Publicidad", "Videoclip", "Narrativa", "Motion graphics"]) {
        expect(screen.getByRole("link", { name: label })).not.toHaveAttribute(
          "aria-current",
        );
      }
    });

    it("marks the matching chip as active when activeCategory is set", () => {
      render(<CategoryFilter activeCategory="music-video" />);
      expect(screen.getByRole("link", { name: "Videoclip" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      for (const label of ["Todas", "Publicidad", "Narrativa", "Motion graphics"]) {
        expect(screen.getByRole("link", { name: label })).not.toHaveAttribute(
          "aria-current",
        );
      }
    });
  });
  ```

  Verificar que correr `npm run test -- tests/category-filter-ui.test.tsx`
  da 4/4 verdes. Cubre: **R7, R8, R9, R10, R12, R21**.

- [x] **T9 — Crear `tests/work-category-filter.test.tsx` con casos
  de integración de la página `/work` ante distintos
  `searchParams`.** Usar `LUCIANO_CONTENT_DIR` apuntado a
  `category-mixed/` (T1) vía `vi.stubEnv`. Patrón idéntico al ya
  establecido por `tests/projects-grid.test.tsx`. Casos según
  `design.md` §"Estructura de tests" tabla
  "`tests/work-category-filter.test.tsx`":

  ```tsx
  import path from "node:path";
  import { afterEach, describe, expect, it, vi } from "vitest";
  import { cleanup, render, screen, within } from "@testing-library/react";

  import WorkPage from "@/app/work/page";
  import { __resetProjectsCache } from "@/lib/content";

  const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

  function setFixtureDir(subset: string): void {
    vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
    __resetProjectsCache();
  }

  async function renderWorkPage(
    searchParams: { category?: string | string[] },
  ): Promise<void> {
    const element = await WorkPage({
      searchParams: Promise.resolve(searchParams),
    });
    render(element);
  }

  describe("<WorkPage> with category filter", () => {
    afterEach(() => {
      cleanup();
      vi.unstubAllEnvs();
      __resetProjectsCache();
      vi.restoreAllMocks();
    });

    it("renders all four projects when no category param is provided", async () => {
      setFixtureDir("category-mixed");
      await renderWorkPage({});
      const cards = screen.queryAllByTestId(/^project-card-/);
      expect(cards).toHaveLength(4);
      const todas = screen.getByRole("link", { name: "Todas" });
      expect(todas).toHaveAttribute("aria-current", "page");
    });

    it("filters to music-video when ?category=music-video", async () => {
      setFixtureDir("category-mixed");
      await renderWorkPage({ category: "music-video" });
      const cards = screen.queryAllByTestId(/^project-card-/);
      expect(cards).toHaveLength(2);
      expect(screen.queryByTestId("project-card-mvi-2025-a")).not.toBeNull();
      expect(screen.queryByTestId("project-card-mvi-2024-b")).not.toBeNull();
      expect(screen.queryByTestId("project-card-cmm-2023-c")).toBeNull();
      expect(screen.queryByTestId("project-card-nar-2022-d")).toBeNull();
      const videoclip = screen.getByRole("link", { name: "Videoclip" });
      expect(videoclip).toHaveAttribute("aria-current", "page");
    });

    it("falls back to all when ?category=foo (unknown slug)", async () => {
      setFixtureDir("category-mixed");
      await renderWorkPage({ category: "foo" });
      const cards = screen.queryAllByTestId(/^project-card-/);
      expect(cards).toHaveLength(4);
      const todas = screen.getByRole("link", { name: "Todas" });
      expect(todas).toHaveAttribute("aria-current", "page");
    });

    it("falls back to all when ?category is provided multiple times (string[])", async () => {
      setFixtureDir("category-mixed");
      await renderWorkPage({ category: ["music-video", "commercial"] });
      const cards = screen.queryAllByTestId(/^project-card-/);
      expect(cards).toHaveLength(4);
      const todas = screen.getByRole("link", { name: "Todas" });
      expect(todas).toHaveAttribute("aria-current", "page");
    });

    it("renders the category-specific empty state when ?category=motion-graphics has no projects", async () => {
      setFixtureDir("category-mixed");
      await renderWorkPage({ category: "motion-graphics" });
      expect(screen.queryAllByTestId(/^project-card-/)).toHaveLength(0);
      expect(
        screen.getByText("No hay proyectos en esta categoría todavía."),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 1, name: /trabajo/i }),
      ).toBeInTheDocument();
      const nav = screen.getByRole("navigation", { name: /filtros de categoría/i });
      const active = within(nav).getByText("Motion graphics");
      expect(active).toHaveAttribute("aria-current", "page");
    });
  });
  ```

  Verificar que correr `npm run test -- tests/work-category-filter.test.tsx`
  da 5/5 verdes. Cubre: **R3, R4, R5, R6, R10, R15, R19, R22, R29**.

---

## Invariantes (greps de revisión rápida)

- [x] **T10 — Verificar que NO se introdujo `"use client"` en
  ninguno de los nuevos / modificados archivos.** Ejecutar:
  ```bash
  grep -rn "use client" src/app/work/page.tsx src/components/category-filter/ src/components/projects-grid/ src/lib/category-filter.ts
  ```
  El comando debe devolver **0 líneas**. Si devuelve algo, hay una
  violación de R23 y se debe revertir. Cubre: **R23**.

- [x] **T11 — Verificar que NO se modificaron archivos prohibidos.**
  Listar el diff de la rama vs `main`. Los únicos archivos
  modificados deben ser:
  ```
  feature_list.json                                              (status change al final)
  progress/current.md                                            (notas de sesión)
  progress/impl_category_filter.md                               (notas del implementer)
  src/app/work/page.tsx
  src/components/category-filter/CategoryFilter.tsx              (nuevo)
  src/components/projects-grid/ProjectsGrid.tsx
  src/lib/category-filter.ts                                     (nuevo)
  tests/category-filter.test.ts                                  (nuevo)
  tests/category-filter-ui.test.tsx                              (nuevo)
  tests/work-category-filter.test.tsx                            (nuevo)
  tests/projects-grid.test.tsx                                   (renders adaptados, T6)
  tests/fixtures/content/projects/category-mixed/mvi-2025-a.mdx  (nuevo)
  tests/fixtures/content/projects/category-mixed/mvi-2024-b.mdx  (nuevo)
  tests/fixtures/content/projects/category-mixed/cmm-2023-c.mdx  (nuevo)
  tests/fixtures/content/projects/category-mixed/nar-2022-d.mdx  (nuevo)
  specs/category_filter/requirements.md                          (este spec)
  specs/category_filter/design.md                                (este spec)
  specs/category_filter/tasks.md                                 (este spec)
  ```
  Si aparece cualquier OTRO archivo modificado (especialmente
  `<ProjectCard>`, `src/lib/content.ts`, `src/lib/content-schema.ts`,
  `tailwind.config.ts`, `next.config.ts`, `package.json`,
  `content/projects/*.mdx`), revertir y escalar. Cubre: **R25**.

- [x] **T12 — Verificar que NO se introdujeron dependencias.**
  `git diff package.json package-lock.json` debe ser **vacío**
  (excepto si `npm install` tocó el lockfile por timestamps; en ese
  caso `git checkout -- package-lock.json` para descartar el
  noise). Cubre: **R24**.

---

## Verificación final

- [x] **T13 — Correr `./init.sh` y validar PASS.** El script debe
  ejecutar:
  - `npm run typecheck` → exit 0, sin errores.
  - `npm run lint` → exit 0, sin warnings.
  - `npm run test` → todos los tests verdes. Conteo total esperado
    entre **110 y 120 tests** (baseline 98 post-#8 + ~18 nuevos:
    9 de helpers + 4 de UI + 5 de integración). El número exacto
    se anota en `progress/impl_category_filter.md`.
  - `npm run build` → exit 0, sin warnings. En el output:
    - `/work` aparece marcada como **dinámica** (`λ` en Next 15,
      o "Dynamic" según versión). Esto es **esperado y correcto**
      por R32.
    - `/work/[slug]` aparece como **SSG** (`●`), con un slug
      prerendered por proyecto productivo (4 hoy).
    - `/`, `/_not-found`, `/error` siguen en su status actual.
  Si algo falla, NO continuar a T14; resolver primero. Cubre:
  **R32**.

- [x] **T14 — Smoke test manual.** Correr `npm run dev` y abrir
  `http://localhost:3000/work`. Validar visualmente según
  `design.md` §"Smoke test final":
  - 5 chips visibles, "Todas" activo (contraste invertido —
    fondo claro, texto oscuro).
  - 4 cards de producción (los proyectos reales del sitio).
  - Click en "Videoclip": URL cambia a `/work?category=music-video`,
    chip "Videoclip" pasa a activo, solo cards con esa categoría
    visibles.
  - Click en "Motion graphics": si el sitio productivo tiene
    proyectos `motion-graphics`, se muestran; si no, aparece el
    mensaje "No hay proyectos en esta categoría todavía.".
  - Escribir a mano `/work?category=zzz` en la barra: 4 cards,
    "Todas" activo, URL sin cambio.
  - Tab navigation: focus visible en cada chip (ring de
    `:focus-visible` global, color accent).
  - Mobile viewport (~360px): los chips se acomodan en una o dos
    filas sin overflow horizontal (gracias a `flex-wrap`).
  - Detener `npm run dev` con Ctrl+C.

  Si alguno de los puntos falla, NO marcar la tarea como `done`;
  abrir bug en `progress/impl_category_filter.md` y reportar al
  reviewer. Cubre: **R32 (smoke)**.

- [x] **T15 — Documentar trazabilidad en
  `progress/impl_category_filter.md`.** El archivo debe incluir
  como mínimo:
  - Cuenta final exacta de tests (`/npm run test/` output).
  - Mapa `R<n> → archivo::test` para los 34 requirements.
  - Output relevante de `next build` (líneas que muestran
    `/work` como dinámica y `/work/[slug]` como SSG).
  - Nota explícita: "0 modificaciones a `<ProjectCard>`, 0
    dependencias nuevas, 0 cambios en `content/projects/*.mdx`,
    0 `\"use client\"` introducidos". Cubre: **trazabilidad
    obligatoria de `docs/specs.md`**.
