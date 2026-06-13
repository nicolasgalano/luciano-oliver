# projects_grid — Tasks

> Checklist ejecutable. El `implementer` marca `[x]` al cierre de
> cada task. El `reviewer` rechaza si quedan `[ ]` sin justificación
> o si falta cobertura de algún `R<n>` declarado en
> `requirements.md`. Cada task referencia los `R<n>` que cubre.
>
> Orden recomendado: fixtures de test → componente `<ProjectsGrid>` →
> ruta `/work` → tests → invariantes (greps) → verificación final.
> No empezar la página hasta tener el componente listo (typecheck
> guía el orden). No empezar los tests hasta tener fixtures, ruta y
> componente listos.

---

## Fixtures de test

- [x] **T1 — Crear subset `tests/fixtures/content/projects/work-three/`
  con 3 archivos `.mdx` válidos.** Crear los tres archivos según
  `design.md` §"Fixtures de test (`tests/fixtures/content/projects/work-three/*.mdx`)":
  - `delta-2025.mdx`: `slug: "delta-2025"`, `year: 2025`,
    `category: "commercial"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij1"`, `thumbnail: "/thumbnails/delta.jpg"`,
    `tags: ["test"]`, `featured: true`, `title: "Delta 2025"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Delta fixture for
    work grid."`, body `"Body."`.
  - `echo-2024.mdx`: `slug: "echo-2024"`, `year: 2024`,
    `category: "music-video"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij2"`, `thumbnail: "/thumbnails/echo.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "Echo 2024"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Echo fixture for
    work grid."`, body `"Body."`.
  - `foxtrot-2023.mdx`: `slug: "foxtrot-2023"`, `year: 2023`,
    `category: "motion-graphics"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij3"`, `thumbnail: "/thumbnails/foxtrot.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "Foxtrot 2023"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Foxtrot fixture
    for work grid."`, body `"Body."`.

  Verificar que los tres pasen `ProjectFrontmatterSchema` (correr
  `npm run typecheck` o un script ad-hoc de validación). El orden
  determinista esperado tras `getAllProjects()` es `[delta-2025,
  echo-2024, foxtrot-2023]` (year desc). Cubre: **R21, R23**.

- [x] **T2 — Crear subset `tests/fixtures/content/projects/work-empty/`
  con `.gitkeep`.** Crear el directorio físicamente y dentro un
  único archivo `.gitkeep` vacío (0 bytes). El loader filtra entradas
  por `.endsWith(".mdx")` así que `.gitkeep` se ignora y
  `getAllProjects()` devuelve `[]` al apuntar `LUCIANO_CONTENT_DIR`
  acá. Verificar con `ls -la
  tests/fixtures/content/projects/work-empty/` que el directorio
  exista y contenga exactamente `.gitkeep`. Cubre: **R21**.

---

## Componente reutilizable

- [x] **T3 — Crear `src/components/projects-grid/ProjectsGrid.tsx`
  (Server Component).** Sin `"use client"`. Implementar según
  `design.md` §"Firmas / contratos clave":
  - Imports: `Project` (type) de `@/lib/content`, `ProjectCard` de
    `@/components/project-card/ProjectCard`.
  - Tipo de props: `type ProjectsGridProps = { projects:
    ReadonlyArray<Project>; }`.
  - Componente: `export function ProjectsGrid({ projects }:
    ProjectsGridProps) { ... }`.
  - Render:
    1. `<section>` exterior sin `aria-label` ni `id`.
    2. Dentro, `<h1 className="font-display text-5xl md:text-6xl
       font-semibold tracking-tight text-text">Trabajo</h1>`
       (siempre, catálogo lleno o vacío).
    3. Si `projects.length === 0`:
       ```tsx
       <p className="mt-8 font-body text-base md:text-lg text-text-muted">
         Todavía no hay proyectos publicados. Volvé pronto.
       </p>
       ```
    4. Si `projects.length > 0`:
       ```tsx
       <div
         data-testid="projects-grid"
         className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8"
       >
         {projects.map((project) => (
           <ProjectCard key={project.slug} project={project} />
         ))}
       </div>
       ```
  - **No** introducir clases hover ni focus alrededor de las cards
    (los provee el componente). **No** introducir `<main>`. **No**
    importar de `content/` ni usar `fs`.
  Cubre: **R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14,
  R15, R22, R24, R27**.

---

## Ruta

- [x] **T4 — Crear `src/app/work/page.tsx` (Server Component).** Sin
  `"use client"`, sin `export const dynamic`, sin `metadata`, sin
  `generateMetadata`. Implementación literal:
  ```tsx
  import { Container } from "@/components/Container";
  import { ProjectsGrid } from "@/components/projects-grid/ProjectsGrid";
  import { getAllProjects } from "@/lib/content";

  export default function WorkPage() {
    const projects = getAllProjects();

    return (
      <Container size="default" as="section" className="mt-12 md:mt-16">
        <ProjectsGrid projects={projects} />
      </Container>
    );
  }
  ```
  - NO incluir `<main>` (el layout global ya lo provee).
  - NO leer del filesystem directamente (`getAllProjects()` lo hace
    en `lib/`).
  - NO consumir `searchParams` (lo hace #9 `category_filter`).
  Cubre: **R1, R2, R15, R16, R17, R26, R27**.

---

## Tests automáticos

- [x] **T5 — Crear `tests/projects-grid.test.tsx`.** Estructura
  según `design.md` §"Patrón de los tests":
  - Imports: `path` de `node:path`; `{ afterEach, beforeEach,
    describe, expect, it, vi }` de `vitest`; `{ cleanup, render,
    screen }` de `@testing-library/react`; `WorkPage` (default
    export) de `@/app/work/page`; `__resetProjectsCache` de
    `@/lib/content`.
  - Constante: `const FIXTURE_ROOT = path.resolve(__dirname,
    "fixtures", "content", "projects");`.
  - Helper:
    ```ts
    function setFixtureDir(subset: string): void {
      vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
      __resetProjectsCache();
    }
    ```
  - `describe("<WorkPage>", () => { ... })` con `afterEach` que
    ejecuta `cleanup()`, `vi.unstubAllEnvs()`, `__resetProjectsCache()`,
    `vi.restoreAllMocks()`.
  - **No** instalar `window.matchMedia` (la página no monta
    `<VideoEmbed>`).
  - Tests:
    1. `it("renders one ProjectCard per project when three fixtures are provided")`:
       ```ts
       setFixtureDir("work-three");
       render(<WorkPage />);
       const cards = screen.queryAllByTestId(/^project-card-/);
       expect(cards).toHaveLength(3);
       ```
       Cubre: **R1, R2, R3, R14**.
    2. `it("renders the title of each project in the grid")`:
       ```ts
       setFixtureDir("work-three");
       const { container } = render(<WorkPage />);
       const text = container.textContent ?? "";
       expect(text).toContain("Delta 2025");
       expect(text).toContain("Echo 2024");
       expect(text).toContain("Foxtrot 2023");
       ```
       Cubre: **R6**.
    3. `it("renders each card as a link to /work/<slug>")`:
       ```ts
       setFixtureDir("work-three");
       const { container } = render(<WorkPage />);
       for (const slug of ["delta-2025", "echo-2024", "foxtrot-2023"]) {
         const link = container.querySelector(`a[href="/work/${slug}"]`);
         expect(link).not.toBeNull();
       }
       ```
       Cubre: **R5**.
    4. `it("renders the empty state message when there are no projects")`:
       ```ts
       setFixtureDir("work-empty");
       render(<WorkPage />);
       expect(screen.queryAllByTestId(/^project-card-/)).toHaveLength(0);
       expect(
         screen.queryByText(
           /todavía no hay proyectos publicados\. volvé pronto\./i,
         ),
       ).not.toBeNull();
       expect(
         screen.getByRole("heading", { level: 1, name: /trabajo/i }),
       ).toBeInTheDocument();
       ```
       Cubre: **R9, R10, R11**.
    5. `it("renders the grid wrapper with responsive column classes")`:
       ```ts
       setFixtureDir("work-three");
       render(<WorkPage />);
       const grid = screen.getByTestId("projects-grid");
       const className = grid.getAttribute("class") ?? "";
       expect(className).toContain("grid");
       expect(className).toContain("grid-cols-1");
       expect(className).toContain("md:grid-cols-2");
       expect(className).toContain("lg:grid-cols-3");
       ```
       Cubre: **R4, R22**.
  Cubre suite entera: **R18, R19, R20, R23**.

---

## Verificaciones de invariantes (greps y typecheck)

- [x] **T6 — Verificar que `<ProjectsGrid>` solo se importa desde
  `src/app/work/page.tsx` en esta feature.** Correr
  `grep -rn "ProjectsGrid" src/` y confirmar que aparece únicamente
  en `src/components/projects-grid/ProjectsGrid.tsx` (definición y
  export) y `src/app/work/page.tsx` (consumo). NO debe aparecer en
  `src/app/page.tsx` (la home sigue usando su grid inline con
  `<ProjectCard>` directo). El uso futuro en #9 `category_filter`
  está fuera de esta feature. Cubre: **R12, R13** (estructural).

- [x] **T7 — Verificar que `<ProjectCard>` no fue modificado.**
  Correr `git diff src/components/project-card/ProjectCard.tsx` y
  confirmar que el output está vacío. Si el archivo fue tocado,
  revertir y reportar `blocked` en `progress/impl_projects_grid.md`
  (el spec prohíbe explícitamente modificar el componente en esta
  feature; ver `requirements.md` §"Notas para implementer y reviewer"
  primer bullet). Cubre: **R14** (estructural).

- [x] **T8 — Verificar que `src/app/work/page.tsx` NO incluye
  `<main>` ni `"use client"`.** Correr:
  - `grep "<main" src/app/work/page.tsx` → debe devolver cero líneas.
  - `grep "use client" src/app/work/page.tsx` → debe devolver cero
    líneas.
  - `grep "<main" src/components/projects-grid/ProjectsGrid.tsx` →
    debe devolver cero líneas.
  - `grep "use client" src/components/projects-grid/ProjectsGrid.tsx`
    → debe devolver cero líneas.
  Cubre: **R2, R15, R27**.

- [x] **T9 — Verificar que el microcopy literal está correcto.**
  Correr:
  - `grep -n "Trabajo" src/components/projects-grid/ProjectsGrid.tsx`
    → al menos una línea (el `<h1>`).
  - `grep -n "Todavía no hay proyectos publicados. Volvé pronto."
    src/components/projects-grid/ProjectsGrid.tsx` → exactamente una
    línea.
  - `grep -rn "No projects yet" src/` → cero líneas (no debe quedar
    inglés residual).
  - `grep -rn "Check back soon" src/` → cero líneas.
  Cubre: **R24**.

- [x] **T10 — Verificar que la ruta `/work` está habilitada como
  estática.** Tras `npm run build`, inspeccionar el output: debe
  aparecer la línea correspondiente a `/work` con el símbolo `○`
  (static), no `λ` (dynamic). Si el output muestra `λ`, revisar que
  `page.tsx` no exporte `dynamic = "force-dynamic"` ni consuma
  `searchParams`. Cubre: **R17, R25**.

---

## Verificación final

- [x] **T11 — Ejecutar `./init.sh` y confirmar PASS.** Typecheck
  cero errores, lint cero warnings, todos los tests verdes
  (incluido el nuevo `tests/projects-grid.test.tsx` con 5 `it(...)`),
  `npm run build` exit 0. El número total de tests debe crecer en
  exactamente 5 respecto a la baseline post-home_page (83 tests).
  Si falla cualquier paso, ANOTAR en
  `progress/impl_projects_grid.md` y parar con status `blocked`.
  Cubre: **R25**.

- [x] **T12 — Smoke test manual (Nivel 5).** Ejecutar `npm run
  build && npm start`, abrir `http://localhost:3000/work` y
  verificar con checklist en `progress/impl_projects_grid.md`:
  - Header arriba (sticky), logo "Luciano Oliver" izquierda, nav
    "Trabajo/Sobre mí/Contacto" derecha. Active link **"Trabajo"**
    resaltado (estamos en `/work`).
  - `<h1>Trabajo</h1>` debajo del header, alineado al margen
    izquierdo del container.
  - Grid de 4 cards (los 4 fixtures de producción reales:
    `correccion-de-color`, `short-3d-horror-animation`,
    `bismarck-sabaton-lyrics-video`, `transformers-fan-made-intro`)
    en orden `year` desc (todos 2026 → desempate por `slug` asc:
    `bismarck-sabaton-lyrics-video`, `correccion-de-color`,
    `short-3d-horror-animation`, `transformers-fan-made-intro`).
  - Cada card muestra: thumbnail (cargado desde
    `https://i.ytimg.com/vi/<videoId>/hqdefault.jpg` vía
    `next/image`), título, año (`2026`), categoría en español
    (`Motion graphics`, `Narrativa`, `Videoclip`).
  - Hover sobre card: thumbnail escala ~2%, título cambia de
    `text-text-muted` a `text-text` (más claro).
  - Tab desde top: foco visible (anillo amber 2px del design_system)
    en skip link → logo → nav links → cada card → footer. Sin
    trampas. Cada card individualmente es focusable.
  - Click sobre una card: navega a `/work/<slug>` → 404 (esperado
    hasta feature #8 `project_detail_page`).
  - Resize a < 768px: 1 columna (cards apiladas a ancho completo).
    Resize a md (≥ 768px): 2 columnas. Resize a lg (≥ 1024px): 3
    columnas. Con 4 fixtures, la fila inferior en lg tiene 1 card
    (3 + 1).
  - Footer abajo: mailto + redes + año actual.
  - Console del browser: sin errores ni warnings. Las thumbnails de
    `i.ytimg.com` deben resolver 200 OK (verificar en DevTools →
    Network).
  - **Estado vacío:** para verificarlo manualmente sin tocar
    `content/projects/` real, NO se requiere prueba en este smoke;
    el caso 4 del test automático ya lo cubre. El reviewer puede
    opcionalmente apuntar `LUCIANO_CONTENT_DIR` a `work-empty/` en
    una shell ad-hoc (`LUCIANO_CONTENT_DIR=tests/fixtures/content/projects/work-empty
    npm start`) y verificar que aparece el mensaje en español, pero
    no es obligatorio.

  Documentar todo lo anterior con captures o checklist en
  `progress/impl_projects_grid.md` §"Smoke test".

- [x] **T13 — Documentar trazabilidad en
  `progress/impl_projects_grid.md`.** Crear el archivo con secciones
  estándar:
  - Estado.
  - Archivos creados o modificados.
  - Trazabilidad R<n> → archivo y/o test (los 27 requirements R1–R27
    mapeados a archivo concreto y/o `it(...)` concreto).
  - Decisiones y desvíos respecto al spec (si hay alguno).
  - Smoke test (checklist completo de T12).
  - Pendiente para el reviewer.

  Mantener nota explícita sobre:
  - `<ProjectCard>` NO fue modificado (T7 verificado).
  - `next.config.ts` NO fue modificado (no hay nuevas
    `remotePatterns`).
  - `content/projects/` NO fue modificado.
  - El fixture `work-empty/` se preserva en git vía `.gitkeep`.
  - La ruta `/work` está marcada como estática en el output de
    `next build`.
  Cubre: **R25** (verificación documental).

---

## Cobertura R<n> ↔ Task

| R    | Cubierto por             |
|------|--------------------------|
| R1   | T4, T5 (caso 1)          |
| R2   | T4, T5 (caso 1), T8      |
| R3   | T3, T5 (caso 1)          |
| R4   | T3, T5 (caso 5)          |
| R5   | T3, T5 (caso 3)          |
| R6   | T3, T5 (caso 2)          |
| R7   | T3, T12 (manual)         |
| R8   | T3, T12 (manual)         |
| R9   | T3, T5 (caso 4)          |
| R10  | T3, T5 (caso 4), T9      |
| R11  | T3, T5 (caso 4)          |
| R12  | T3, T6                   |
| R13  | T3, T6                   |
| R14  | T3, T5 (caso 1), T7      |
| R15  | T3, T4, T8               |
| R16  | T4                       |
| R17  | T4, T10                  |
| R18  | T5                       |
| R19  | T5                       |
| R20  | T5                       |
| R21  | T1, T2                   |
| R22  | T3, T5 (caso 5)          |
| R23  | T1, T2, T5               |
| R24  | T3, T9                   |
| R25  | T10, T11, T13            |
| R26  | T4                       |
| R27  | T3, T4, T8               |
