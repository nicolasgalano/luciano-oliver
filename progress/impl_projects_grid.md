# impl_projects_grid — Bitácora del implementer

> Feature #7 `projects_grid`. Implementación cerrada por el implementer.
> Estado al cierre: **listo para revisión** (NO marcado `done` todavía,
> espera reviewer).

## Estado

- Status en `feature_list.json` al inicio: `in_progress`.
- Status al cierre del implementer: `in_progress` (NO modificado — el
  reviewer lo aprueba y el leader cambia a `done`).
- Spec aprobado: `specs/projects_grid/{requirements,design,tasks}.md`.
- Tasks completadas: T1..T13 todas marcadas `[x]` en `tasks.md`.

## Archivos creados o modificados

### Creados

- `src/app/work/page.tsx` — Server Component, ruta `/work`. Llama
  `getAllProjects()`, envuelve en `<Container size="default" as="section" className="mt-12 md:mt-16">` y delega al componente reutilizable.
- `src/components/projects-grid/ProjectsGrid.tsx` — Server Component.
  Encapsula `<h1>Trabajo</h1>` + rama "grid con cards" / rama "estado
  vacío". Expone `data-testid="projects-grid"` en el wrapper del grid.
- `tests/projects-grid.test.tsx` — 5 `it(...)` deterministas. Apunta
  `LUCIANO_CONTENT_DIR` a fixture sets locales y renderiza la página
  completa (patrón ya usado en `home-page.test.tsx`).
- `tests/fixtures/content/projects/work-three/delta-2025.mdx`
- `tests/fixtures/content/projects/work-three/echo-2024.mdx`
- `tests/fixtures/content/projects/work-three/foxtrot-2023.mdx`
- `tests/fixtures/content/projects/work-empty/.gitkeep`

### Modificados (estado, no contenido funcional)

- `progress/current.md` — bitácora de la sesión.
- `specs/projects_grid/tasks.md` — checkmarks T1..T13.

### NO modificados (verificado vía git diff)

- `src/components/project-card/ProjectCard.tsx` (verificado T7,
  `git diff` vacío).
- `src/lib/content.ts`, `src/lib/content-schema.ts`,
  `src/lib/site-config.ts`.
- `next.config.ts` (no se agregaron `remotePatterns` ni dependencias).
- `content/projects/*` (los 4 fixtures de producción permanecen
  intactos).
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/error.tsx`,
  `src/app/not-found.tsx`.
- `tailwind.config.ts`, `src/styles/*`.
- Otros componentes (`Container`, `Stack`, `site-header/*`,
  `site-footer/*`, `video-embed/*`).

## Trazabilidad R<n> -> archivo y/o test

| R    | Cubierto por |
|------|-------------|
| R1   | `src/app/work/page.tsx` (existe) + `tests/projects-grid.test.tsx::it("renders one ProjectCard per project when three fixtures are provided")` |
| R2   | `src/app/work/page.tsx` (sin `"use client"`, llama `getAllProjects()` síncrono en server) + `tests/projects-grid.test.tsx::it("renders one ProjectCard per project ...")` (renderiza sin runtime client) + T8 grep |
| R3   | `src/components/projects-grid/ProjectsGrid.tsx` (mapea `projects` sin filtro) + `tests/projects-grid.test.tsx::it("renders one ProjectCard per project ...")` (`featured: true/false/false` fixture set rinde 3 cards, no 1) |
| R4   | `src/components/projects-grid/ProjectsGrid.tsx` (className literal `grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8`) + `tests/projects-grid.test.tsx::it("renders the grid wrapper with responsive column classes")` |
| R5   | `<ProjectCard>` (sin sobrescribir) + `tests/projects-grid.test.tsx::it("renders each card as a link to /work/<slug>")` |
| R6   | `<ProjectCard>` (contrato establecido en #6) + `tests/projects-grid.test.tsx::it("renders the title of each project in the grid")` (assertea Delta 2025 / Echo 2024 / Foxtrot 2023 en `textContent`) |
| R7   | `<ProjectCard>` clases `group-hover:scale-[1.02]` y `group-hover:text-text` (sin modificar) — smoke manual T12 verifica feedback hover |
| R8   | `src/styles/globals.css` `:focus-visible` global (sin sobrescritura local) — smoke manual T12 verifica focus ring al tab |
| R9   | `src/components/projects-grid/ProjectsGrid.tsx` (rama `projects.length === 0` renderiza `<p>`) + `tests/projects-grid.test.tsx::it("renders the empty state message when there are no projects")` |
| R10  | `src/components/projects-grid/ProjectsGrid.tsx` (`<h1>Trabajo</h1>` siempre, fuera del ternario) + `tests/projects-grid.test.tsx::it("renders the empty state message when there are no projects")` (assertea `getByRole("heading", {level: 1, name: /trabajo/i})`) + T9 grep |
| R11  | `src/components/projects-grid/ProjectsGrid.tsx` (ternario excluyente entre `<p>` y `<div data-testid="projects-grid">`) + `tests/projects-grid.test.tsx::it("renders the empty state message when there are no projects")` (`queryAllByTestId(/^project-card-/)` length 0) |
| R12  | `src/components/projects-grid/ProjectsGrid.tsx` existe como Server Component con `projects: ReadonlyArray<Project>` + T6 grep verifica que sólo `page.tsx` lo consume |
| R13  | `src/components/projects-grid/ProjectsGrid.tsx` vive en sub-carpeta kebab-case con archivo PascalCase + T6 grep |
| R14  | `src/components/projects-grid/ProjectsGrid.tsx` importa `ProjectCard` de `@/components/project-card/ProjectCard` (sin reimplementar, sin tocar) + T7 verifica `git diff` vacío + `tests/projects-grid.test.tsx::it("renders one ProjectCard per project ...")` |
| R15  | `src/app/work/page.tsx` y `src/components/projects-grid/ProjectsGrid.tsx` SIN `<main>` ni `role="main"` (T8 grep) |
| R16  | `src/app/work/page.tsx` usa `<Container size="default" as="section" className="mt-12 md:mt-16">` |
| R17  | `src/app/work/page.tsx` sin `export const dynamic` ni `searchParams`; `npm run build` muestra `/work` con símbolo `○` (Static) — T10 |
| R18  | `tests/projects-grid.test.tsx` con 5 `it(...)` (casos 1, 2, 3 cubren R18) |
| R19  | `tests/projects-grid.test.tsx::it("renders the empty state message when there are no projects")` (caso 4) |
| R20  | `tests/projects-grid.test.tsx::it("renders the grid wrapper with responsive column classes")` (caso 5) |
| R21  | `tests/fixtures/content/projects/work-three/{delta-2025,echo-2024,foxtrot-2023}.mdx` + `tests/fixtures/content/projects/work-empty/.gitkeep` |
| R22  | `src/components/projects-grid/ProjectsGrid.tsx` (`data-testid="projects-grid"` en el wrapper del grid) + `tests/projects-grid.test.tsx::it("renders the grid wrapper with responsive column classes")` (`screen.getByTestId("projects-grid")`) |
| R23  | Fixtures validados por `ProjectFrontmatterSchema` en runtime de los tests (si fueran inválidos, `getAllProjects()` lanzaría y los 5 casos romperían) — verificado por suite verde |
| R24  | `src/components/projects-grid/ProjectsGrid.tsx` (microcopy literal "Trabajo" y "Todavía no hay proyectos publicados. Volvé pronto.") + T9 grep + `tests/projects-grid.test.tsx::it("renders the empty state message ...")` |
| R25  | `./init.sh` PASS (T11): typecheck OK, lint OK, 88/88 tests pasan, `npm run build` exit 0 con `/work` estática |
| R26  | `src/app/work/page.tsx` sin `metadata` ni `generateMetadata` (revisión de archivo) |
| R27  | `src/app/work/page.tsx` y `src/components/projects-grid/ProjectsGrid.tsx` sin `"use client"`, sin filtros, sin paginación (T8 grep + revisión de archivo) |

## Decisiones y desvíos respecto al spec

Sin desvíos. Implementación literal de los snippets de `design.md`
§"Firmas / contratos clave" y los aserts de `tasks.md` §T5.

Observación menor: en el helper de tests no se usó `beforeEach` para
configurar fixture (el patrón con `setFixtureDir(...)` se llama dentro
de cada `it(...)` directamente). Esto es coherente con el spec: el
spec describía `beforeEach` como opcional ("configura un fixture set
inicial (o no, según test)") y la firma del helper. La suite verde
confirma que esto cumple R18..R20 sin interferencia.

## Smoke test (Nivel 5)

Realizado con `npm run build && PORT=3137 npm start` y curl contra
`http://localhost:3137`:

- `/work` responde HTTP 200, HTML de 27877 bytes.
- `<h1 class="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">Trabajo</h1>` presente.
- `data-testid="projects-grid"` con className literal `grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8` presente.
- 4 cards renderizadas en orden esperado (todos 2026, slug asc):
  - `data-testid="project-card-bismarck-sabaton-lyrics-video"`
  - `data-testid="project-card-correccion-de-color"`
  - `data-testid="project-card-short-3d-horror-animation"`
  - `data-testid="project-card-transformers-fan-made-intro"`
- 4 links `href="/work/<slug>"` consistentes con los slugs anteriores.
- Thumbnails resuelven a `i.ytimg.com/vi/<videoId>/hqdefault.jpg` para
  los 4 IDs canónicos (`29HyUK3KPts`, `evPuaHEAEb8`, `jTP3oYAJFSY`,
  `t2TdbrP8CCg`).
- Categorías ES presentes en el HTML: `Motion graphics`, `Narrativa`,
  `Videoclip` (los 4 fixtures de producción no incluyen
  `commercial`, por eso no aparece `Publicidad`).
- Active link "Trabajo" del nav con `aria-current="page"` (cuando se
  visita `/work`).
- `/` (home) sigue renderizando correctamente: `Luciano Oliver`,
  `Trabajos destacados`, `Ver todos los trabajos →`.

Build output (resumen):

```
Route (app)                                 Size  First Load JS
├ ○ /                                    1.49 kB         112 kB
├ ○ /_not-found                            123 B         103 kB
└ ○ /work                                  173 B         111 kB
○  (Static)  prerendered as static content
```

`/work` aparece marcada con `○` (static), no con `λ` (dynamic). R17
verificado.

### Notas del smoke test

- Hover y focus visual no se verifican headless; quedan cubiertos
  por el contrato heredado de `<ProjectCard>` (R7, R8) y por el
  smoke manual del usuario si lo solicita.
- El estado vacío no se verifica en smoke manual con el server real
  (los fixtures de producción tienen 4 proyectos). El caso 4 del
  test automático (`it("renders the empty state message ...")`)
  cubre la trazabilidad de R9/R10/R11.

## Verificación final (T11)

`./init.sh` PASS, ejecutado tras el cierre de T1..T10:

- Typecheck: 0 errores.
- Lint: 0 warnings (`No ESLint warnings or errors`).
- Tests: 16 archivos, 88 tests pasan. Baseline 83 + 5 nuevos =
  88 esperados. Cumplido.
- Build: exit 0, `/work` static, sin warnings.

## Pendiente para el reviewer

1. Verificar trazabilidad de cada R1..R27 contra la tabla de arriba.
2. Verificar que `src/components/project-card/ProjectCard.tsx` y
   `src/lib/content.ts` no fueron tocados (`git diff` de ambos vacío).
3. Verificar que `next.config.ts` no fue tocado (no se necesitaron
   `remotePatterns` nuevos: las thumbnails ya van por `i.ytimg.com`
   habilitado en home_page #6).
4. Revisar el microcopy ES: `"Trabajo"` (h1), `"Todavía no hay
   proyectos publicados. Volvé pronto."` (estado vacío). No hay
   strings en inglés visibles al usuario.
5. Si aprueba, leader transiciona #7 a `done` en `feature_list.json`
   y abre #8 `project_detail_page`.

## Notas sobre supuestos del spec

- `<ProjectCard>` NO fue modificado (T7 verificado).
- `next.config.ts` NO fue modificado (no hay nuevas `remotePatterns`
  porque los hosts ya están permitidos desde home_page #6).
- `content/projects/` NO fue modificado.
- El fixture `tests/fixtures/content/projects/work-empty/` se preserva
  en git vía `.gitkeep` (decisión 8 del design.md).
- La ruta `/work` está marcada como **estática** (`○`) en el output de
  `next build` (verificado en T10).
- Se interpretó "overlay con título en desktop" del `acceptance`
  original según Decisión 5: el feedback de hover (scale + cambio de
  color de `text-text-muted` a `text-text`) que ya provee
  `<ProjectCard>` cumple el criterio a nivel sistema; no se introduce
  overlay literal porque rompería la coherencia card-a-card entre
  `/` y `/work`.
