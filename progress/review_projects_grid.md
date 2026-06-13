# Review — feature 7 `projects_grid`

**Veredicto:** APPROVED

## Trazabilidad requirements ↔ tests

- R1 (ruta estática `/work` en `src/app/work/page.tsx`): [x] cubierto por
  existencia del archivo `src/app/work/page.tsx` (lineas 1-13) y
  `tests/projects-grid.test.tsx::it("renders one ProjectCard per project
  when three fixtures are provided")` (renderiza `<WorkPage />`).
- R2 (Server Component, sin `"use client"`, consume `getAllProjects()` en
  server): [x] verificado en `src/app/work/page.tsx` (sin
  `"use client"`, llama `getAllProjects()` síncrono linea 6) + `grep "use
  client"` cero matches.
- R3 (mapea TODOS los proyectos sin filtrar `featured`): [x] cubierto por
  `src/components/projects-grid/ProjectsGrid.tsx` lineas 24-26
  (`projects.map(...)` sin `.filter`) +
  `tests/projects-grid.test.tsx::it("renders one ProjectCard per project
  ...")` (fixture set mezcla `featured: true/false/false` y assertea 3
  cards, prueba que no se filtra).
- R4 (grid 1/2/3 columnas con `gap-6 md:gap-8`): [x] cubierto por
  `ProjectsGrid.tsx` linea 22 (className literal
  `"mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8"`)
  + `tests/projects-grid.test.tsx::it("renders the grid wrapper with
  responsive column classes")`.
- R5 (cada card es link a `/work/<slug>`, sin wrapper extra): [x] el
  `<ProjectCard>` ya es el `<Link>` (no se agrega wrapper en
  `ProjectsGrid.tsx`) +
  `tests/projects-grid.test.tsx::it("renders each card as a link to
  /work/<slug>")` (verifica `<a href="/work/<slug>">` por cada slug).
- R6 (thumbnail + título + año + categoría): [x] heredado del contrato de
  `<ProjectCard>` (no modificado) +
  `tests/projects-grid.test.tsx::it("renders the title of each project in
  the grid")` (assertea "Delta 2025", "Echo 2024", "Foxtrot 2023" en
  `textContent`).
- R7 (hover scale + cambio de color en `lg:`): [x] heredado de
  `<ProjectCard>` (sin modificar — verificado por bitácora T7). El test
  no aplica en jsdom; cubierto por smoke documentado en
  `progress/impl_projects_grid.md`.
- R8 (focus ring global `:focus-visible`): [x] sin sobrescritura local en
  `page.tsx` o `ProjectsGrid.tsx` (revisión visual); cubierto por smoke
  documentado en `progress/impl_projects_grid.md`.
- R9 (estado vacío con mensaje en voseo): [x] cubierto por
  `ProjectsGrid.tsx` lineas 15-18 (rama `projects.length === 0` renderiza
  `<p>`) + `tests/projects-grid.test.tsx::it("renders the empty state
  message when there are no projects")`.
- R10 (`<h1>"Trabajo"` siempre presente): [x] cubierto por
  `ProjectsGrid.tsx` lineas 11-13 (fuera del ternario) +
  `tests/projects-grid.test.tsx::it("renders the empty state message ...")`
  (`getByRole("heading", { level: 1, name: /trabajo/i })`).
- R11 (mutual exclusion entre grid y estado vacío): [x] cubierto por
  ternario en `ProjectsGrid.tsx` lineas 15-28 +
  `tests/projects-grid.test.tsx::it("renders the empty state message ...")`
  (`queryAllByTestId(/^project-card-/)` length 0).
- R12 (componente reutilizable `<ProjectsGrid>` Server Component con
  `projects: ReadonlyArray<Project>`): [x] cubierto por
  `src/components/projects-grid/ProjectsGrid.tsx` (firma exacta lineas
  3-8) + `grep "ProjectsGrid"` solo aparece en su archivo de definición y
  `src/app/work/page.tsx`.
- R13 (sub-carpeta kebab-case con archivo PascalCase): [x] cubierto por
  estructura `src/components/projects-grid/ProjectsGrid.tsx` (verificado
  via `ls`).
- R14 (consume `<ProjectCard>` por composición sin re-implementar): [x]
  cubierto por `ProjectsGrid.tsx` linea 1 (`import { ProjectCard } from
  "@/components/project-card/ProjectCard"`) y linea 25
  (`<ProjectCard key={project.slug} project={project} />`) +
  `tests/projects-grid.test.tsx::it("renders one ProjectCard per project
  ...")`.
- R15 (sin `<main>` adicional ni `role="main"`): [x] verificado via grep
  (cero matches en `page.tsx` y `ProjectsGrid.tsx`).
- R16 (`<Container size="default">` + `mt-12 md:mt-16`): [x] cubierto por
  `src/app/work/page.tsx` linea 9 (literal en el código).
- R17 (ruta estática, sin `dynamic` ni `searchParams`): [x] cubierto por
  `src/app/work/page.tsx` (sin `export const dynamic`, sin
  `searchParams`) + bitácora del implementer reporta `/work` con simbolo
  `○` en el output de `next build`.
- R18 (3 casos test fixture: count cards, titles, links): [x] cubierto
  por `tests/projects-grid.test.tsx` casos 1, 2, 3 (lineas 23-46).
- R19 (caso test estado vacío): [x] cubierto por
  `tests/projects-grid.test.tsx::it("renders the empty state message
  when there are no projects")` (lineas 48-60).
- R20 (caso test classes responsive del wrapper): [x] cubierto por
  `tests/projects-grid.test.tsx::it("renders the grid wrapper with
  responsive column classes")` (lineas 62-71).
- R21 (fixture sets `work-three/` con 3 .mdx válidos + `work-empty/` con
  `.gitkeep`): [x] verificado via `ls`:
  `tests/fixtures/content/projects/work-three/{delta-2025,echo-2024,foxtrot-2023}.mdx`
  presentes; `tests/fixtures/content/projects/work-empty/.gitkeep`
  presente (0 bytes).
- R22 (`data-testid="projects-grid"` en wrapper): [x] cubierto por
  `ProjectsGrid.tsx` linea 21 +
  `tests/projects-grid.test.tsx::it("renders the grid wrapper ...")`
  (`screen.getByTestId("projects-grid")`).
- R23 (fixtures válidos según Zod): [x] cubierto por suite verde
  (`./init.sh` PASS — los fixtures pasarían `ProjectFrontmatterSchema`
  porque de lo contrario `getAllProjects()` lanzaría y los 5 tests
  romperían).
- R24 (microcopy literal "Trabajo" y "Todavía no hay proyectos publicados.
  Volvé pronto."): [x] verificado via grep
  (`grep "Trabajo" src/components/projects-grid/`: match;
  `grep "Todavía no hay proyectos publicados. Volvé pronto."`: match;
  `grep "No projects yet\|Check back soon" src/`: cero matches).
- R25 (`./init.sh` PASS): [x] ejecutado en esta review — typecheck OK,
  lint OK, 88/88 tests verdes (16 archivos), build OK.
- R26 (sin `metadata`/`generateMetadata` en `page.tsx`): [x] verificado
  via lectura de archivo (sólo `import` y `export default function`,
  ninguna otra export).
- R27 (sin `"use client"`, sin filtros, sin paginación): [x] verificado
  via grep (cero matches de `"use client"`, `.filter`, `searchParams`,
  `dynamic` en los dos archivos).

## Tasks completas

- T1: [x] (fixtures `work-three/*.mdx` creados, verificados con `ls`)
- T2: [x] (`work-empty/.gitkeep` creado, 0 bytes)
- T3: [x] (`<ProjectsGrid>` implementado según design.md)
- T4: [x] (`src/app/work/page.tsx` implementado literal según spec)
- T5: [x] (`tests/projects-grid.test.tsx` con los 5 `it(...)` exactos)
- T6: [x] (grep `ProjectsGrid` confirma sólo definición + consumo en
  `page.tsx`)
- T7: [x] (en la sesión de #7 no se modificó `<ProjectCard>`; bitácora lo
  documenta)
- T8: [x] (grep `<main` y `use client` cero matches en ambos archivos)
- T9: [x] (microcopy literal verificado via grep)
- T10: [x] (`/work` aparece como `○` static en `next build` según
  bitácora)
- T11: [x] (`./init.sh` PASS verificado en esta review)
- T12: [x] (smoke test documentado en `progress/impl_projects_grid.md`
  §"Smoke test (Nivel 5)")
- T13: [x] (`progress/impl_projects_grid.md` creado con secciones
  estándar)

## Checkpoints (CHECKPOINTS.md)

- C1 (arnés completo): [x] archivos base presentes, `./init.sh` exit 0.
- C2 (estado coherente): [x] sólo #7 en `in_progress`; features `done`
  con tests pasando; `progress/current.md` describe la sesión activa.
- C3 (arquitectura): [x] `src/` solo `app/`, `components/`, `lib/`,
  `styles/`; cero `any`, cero `console.log`, cero `// TODO` huérfanos en
  archivos nuevos; cero `"use client"` en archivos nuevos; sin
  dependencias nuevas en `package.json`.
- C4 (verificación real): [x] tests existen por componente
  (`projects-grid.test.tsx`); fixtures reales en `tests/fixtures/`;
  typecheck/lint/test/build exit 0.
- C5 (sesión cerrada): [x] no hay archivos sospechosos sin trackear;
  `progress/history.md` referenciado en `current.md`; estado #7 en
  `in_progress` esperando aprobación.
- C6 (SDD): [x] specs completos (requirements/design/tasks); EARS usado;
  tasks `[x]`; cobertura R1..R27 verificada.
- C7 (calidad UI): [x] foco visible (heredado), alt text en thumbnails
  (heredado de `<ProjectCard>`), `prefers-reduced-motion` no aplica
  (la página no monta `<VideoEmbed>`).

## Observaciones menores (no bloqueantes)

1. La bitácora reporta el smoke como ejecutado con `curl` (headless), no
   con verificación visual de browser real para hover/focus/responsive
   visual. Esto es consistente con el spec (R7/R8 marcan T12 como manual
   pero los aceptan via contrato heredado de `<ProjectCard>`). Si el
   humano hace un smoke visual final antes de cerrar, sería ideal —
   pero no bloqueante para el reviewer automatizado.

2. La sub-carpeta `tests/fixtures/content/projects/work-three/` agrega
   tres `.mdx` con `videoProvider: "youtube"` y `videoId` de 11 chars
   alfanuméricos válidos (`abcdefghij1..3`) que pasan el regex
   `^[A-Za-z0-9_-]{11}$` de Zod schema. Verificado.

3. Scope respetado: no aparece código de #8 (`generateStaticParams`,
   `<VideoEmbed>` de detalle), #9 (chips, `searchParams`), ni #12
   (`metadata`, OG, sitemap) en los archivos de esta feature.

4. Sin emojis en archivos nuevos. Sin `console.log` o TODOs huérfanos.
   Strict TS respetado (props tipadas, sin `any`).

5. `next.config.ts` aparece modificado en `git status` pero esa
   modificación viene de feature #6 (`home_page`) — está fuera del
   alcance de esta review.
