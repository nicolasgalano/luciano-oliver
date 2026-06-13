# Implementación — feature #9 `category_filter`

## Estado

- **Status:** `implemented` — listo para reviewer.
- **Spec:** `specs/category_filter/` (requirements R1–R34, design 11
  decisiones, tasks T1–T15 todas marcadas `[x]`).
- **`./init.sh`:** PASS.
  - `npm run typecheck` → exit 0.
  - `npm run lint` → exit 0 (sólo warning preexistente
    `no-img-element` en `ToolsGrid.tsx` de #10, no introducido por
    esta feature).
  - `npm run test` → **136/136 verdes** (baseline 118 post-#10 + 18
    nuevos: 9 helpers + 4 UI + 5 integración).
  - `npm run build` → exit 0. Output relevante:
    ```
    Route (app)                                   Size  First Load JS
    ┌ ○ /                                      1.49 kB         112 kB
    ├ ○ /_not-found                              123 B         103 kB
    ├ ○ /about                                   485 B         108 kB
    ├ ƒ /work                                    173 B         111 kB
    └ ● /work/[slug]                           1.49 kB         112 kB
        ├ /work/bismarck-sabaton-lyrics-video
        ├ /work/correccion-de-color
        ├ /work/short-3d-horror-animation
        └ /work/transformers-fan-made-intro
    ○  (Static)   prerendered as static content
    ●  (SSG)      prerendered as static HTML (uses generateStaticParams)
    ƒ  (Dynamic)  server-rendered on demand
    ```
    `/work` pasa a `ƒ` (Dynamic) por consumir `searchParams` — como
    R32 lo predice. `/work/[slug]` sigue `●` (SSG, 4 slugs
    prerendered). El resto de las rutas no cambian de status.

## Archivos creados

- `src/lib/category-filter.ts` — helpers puros
  `resolveActiveCategory(raw)` y `filterProjectsByCategory(projects,
  category)`. Sin IO, sin React, sin Next. Cubre R17, R18.
- `src/components/category-filter/CategoryFilter.tsx` — Server
  Component. `<nav aria-label="Filtros de categoría">` con 5
  `<Link>`. Cubre R7–R13, R21.
- `tests/category-filter.test.ts` — 9 casos del helper.
- `tests/category-filter-ui.test.tsx` — 4 casos del componente.
- `tests/work-category-filter.test.tsx` — 5 casos de integración con
  `searchParams: Promise.resolve({...})`.
- `tests/fixtures/content/projects/category-mixed/` — 4 fixtures
  válidos:
  - `mvi-2025-a.mdx` (music-video, featured).
  - `mvi-2024-b.mdx` (music-video).
  - `cmm-2023-c.mdx` (commercial).
  - `nar-2022-d.mdx` (narrative).
  - `motion-graphics` intencionalmente sin fixture (ejercita R15).

## Archivos modificados

- `src/app/work/page.tsx` — async, consume
  `searchParams: Promise<{ category?: string | string[] }>`,
  orquesta `resolveActiveCategory` + `getAllProjects` +
  `filterProjectsByCategory` + `<CategoryFilter>` inyectado como
  `filter` prop.
- `src/components/projects-grid/ProjectsGrid.tsx` — cambio
  **aditivo**: añade props opcionales `emptyMessage?: string` y
  `filter?: ReactNode`. Backwards compat preservada (default empty
  msg literal igual, sin filtro = sin `<nav>`). Cubre R14, R20, R30.
- `tests/projects-grid.test.tsx` — adaptado (T6): cada `render(<WorkPage
  />)` → `await WorkPage({ searchParams: Promise.resolve({}) })` +
  `render(element)`. Asserts inalterados. Los 5 tests siguen verdes.

## Trazabilidad R<n> → archivo / test

| R<n> | Archivo / test |
|------|----------------|
| R1 | `src/app/work/page.tsx` — sigue siendo el archivo de la ruta `/work`, no se renombra ni duplica. Verificable en `ls src/app/work/page.tsx`. |
| R2 | `src/app/work/page.tsx` — `searchParams: Promise<{...}>`, sin `"use client"`, hace `await searchParams`. Verificable por inspección + `tests/work-category-filter.test.tsx`. |
| R3 | `tests/work-category-filter.test.tsx::renders all four projects when no category param is provided` |
| R4 | `tests/work-category-filter.test.tsx::filters to music-video when ?category=music-video` |
| R5 | `tests/category-filter.test.ts::returns null when raw is an unknown slug` + `tests/category-filter.test.ts::returns null when raw has different casing (case sensitive)` + `tests/work-category-filter.test.tsx::falls back to all when ?category=foo (unknown slug)` |
| R6 | `tests/category-filter.test.ts::returns null when raw is an array of strings` + `tests/work-category-filter.test.tsx::falls back to all when ?category is provided multiple times (string[])` |
| R7 | `tests/category-filter-ui.test.tsx::renders five chips with Spanish labels in enum order` |
| R8 | `tests/category-filter-ui.test.tsx::renders five chips with Spanish labels in enum order` (los 5 chips siempre, derivados del enum, incluido `motion-graphics` sin fixtures) |
| R9 | `tests/category-filter-ui.test.tsx::renders hrefs derived from the enum` |
| R10 | `tests/category-filter-ui.test.tsx::marks 'Todas' as active when activeCategory is null` + `tests/category-filter-ui.test.tsx::marks the matching chip as active when activeCategory is set` + cada caso de `tests/work-category-filter.test.tsx` verifica `aria-current="page"` del chip apropiado |
| R11 | `src/components/category-filter/CategoryFilter.tsx` — constantes `CHIP_ACTIVE` (`border-text bg-text text-bg`) y `CHIP_INACTIVE` (`border-border text-text-muted bg-transparent hover:text-text hover:border-text-muted focus-visible:text-text focus-visible:border-text-muted`). Padding `px-3 md:px-4 py-1.5`, `rounded-full`, `text-sm`, transición. Cero hex hardcoded, cero `accent`. Verificación por inspección + grep. |
| R12 | `tests/category-filter-ui.test.tsx::renders five chips with Spanish labels in enum order` (asertea `<nav aria-label="Filtros de categoría">`) + `tests/work-category-filter.test.tsx::renders the category-specific empty state ...` (asertea que el `<nav>` renderiza incluso con catálogo filtrado vacío). |
| R13 | `src/components/category-filter/CategoryFilter.tsx` — firma `{ activeCategory: ProjectCategory \| null }`, Server Component, no lee `searchParams`. Verificable por inspección + `tests/category-filter-ui.test.tsx` (renderiza directamente con esa prop). |
| R14 | `tests/projects-grid.test.tsx::renders the empty state message when there are no projects` (default empty msg cuando no se pasa `emptyMessage`) + `tests/work-category-filter.test.tsx::renders the category-specific empty state when ?category=motion-graphics has no projects` (mensaje custom cuando se pasa `emptyMessage`). |
| R15 | `tests/work-category-filter.test.tsx::renders the category-specific empty state when ?category=motion-graphics has no projects` |
| R16 | `tests/projects-grid.test.tsx::renders the empty state message when there are no projects` (catálogo vacío sin filtro, usa default genérico). Adicionalmente, en `src/app/work/page.tsx`: `emptyMessage = activeCategory !== null ? EMPTY_CATEGORY_MESSAGE : undefined` — verificable por inspección. |
| R17 | `tests/category-filter.test.ts::resolveActiveCategory` (6 casos: undefined, "", enum match, slug desconocido, string[], mayúsculas). |
| R18 | `tests/category-filter.test.ts::filterProjectsByCategory` (3 casos: null, match, no match). |
| R19 | `src/app/work/page.tsx` (orquestación). Verificado en runtime por `tests/work-category-filter.test.tsx` (5 casos). |
| R20 | `tests/projects-grid.test.tsx` (5 tests pasando sin pasar `filter`, ni `emptyMessage` custom — backwards compat) + `tests/work-category-filter.test.tsx` (todos los renders confirman que el filtro vive dentro de `<ProjectsGrid>` entre `<h1>` y grid, accesible vía `screen.getByRole("navigation", { name: /filtros de categoría/i })`). |
| R21 | `src/components/category-filter/CategoryFilter.tsx` — el archivo vive en `src/components/category-filter/CategoryFilter.tsx` (subcarpeta kebab + PascalCase). Verificable en `ls`. |
| R22 | `tests/work-category-filter.test.tsx::filters to music-video when ?category=music-video` — renderiza `WorkPage` server-side y asertea **exactamente** 2 cards (no 4 con CSS-hidden ni ningún reactor cliente). |
| R23 | `grep -rn "use client" src/app/work/page.tsx src/components/category-filter/ src/components/projects-grid/ src/lib/category-filter.ts` → 0 líneas. Verificado en T10. |
| R24 | `git diff package.json` y `git diff package-lock.json` desde el inicio de la sesión: **vacío**. Los diffs preexistentes (`gray-matter`, `zod`) son de #3 `content_schema` y son anteriores a esta sesión. Verificado en T12. |
| R25 | Diff no incluye `src/components/project-card/`, `src/components/video-embed/`, `src/components/project-detail/`, `src/components/Container.tsx`, `src/components/Stack.tsx`, `src/components/site-header/`, `src/components/site-footer/`, `src/lib/content.ts`, `src/lib/content-schema.ts`, `src/lib/site-config.ts`, `src/styles/*`, `tailwind.config.ts`, `next.config.ts`, ni `content/projects/*.mdx`. El único componente preexistente modificado es `<ProjectsGrid>` (aditivo). Verificado en T11. |
| R26 | `tests/fixtures/content/projects/category-mixed/` — 4 `.mdx` válidos: `mvi-2025-a` (music-video, 2025, featured), `mvi-2024-b` (music-video, 2024), `cmm-2023-c` (commercial, 2023), `nar-2022-d` (narrative, 2022). Verificado por la integración: `tests/work-category-filter.test.tsx` renderiza sin lanzar Zod errors. |
| R27 | `tests/category-filter.test.ts` (9 tests, todos verdes). |
| R28 | `tests/category-filter-ui.test.tsx` (4 tests, todos verdes). |
| R29 | `tests/work-category-filter.test.tsx` (5 tests, todos verdes). |
| R30 | `tests/projects-grid.test.tsx` — 5/5 tests siguen verdes tras T6 (adaptación mecánica de renders para pasar `searchParams: Promise.resolve({})`; ningún assert se cambió). |
| R31 | Microcopy literal verificado en código + tests: `"Todas"`, `"Publicidad"`, `"Videoclip"`, `"Narrativa"`, `"Motion graphics"`, `"Filtros de categoría"` (nav aria-label), `"No hay proyectos en esta categoría todavía."` (mensaje vacío específico), `"Todavía no hay proyectos publicados. Volvé pronto."` (mensaje vacío genérico, intocado). Aserciones en `tests/category-filter-ui.test.tsx` y `tests/work-category-filter.test.tsx`. |
| R32 | `./init.sh` PASS, **136 tests** (118 + 18). `npm run build` exit 0. `/work` aparece como `ƒ` (Dynamic), `/work/[slug]` como `●` (SSG, 4 slugs prerendered). Resto de rutas sin cambio. |
| R33 | No se exporta `metadata` ni `generateMetadata` desde `src/app/work/page.tsx`. Verificable en inspección. |
| R34 | Cero paginación, cero sort selector, cero búsqueda por texto, cero filtros combinables. Una sola categoría a la vez vía URL. Verificable por inspección. |

## Decisiones y desvíos

- **Ajuste de baseline (no es desvío, es contexto):** El spec se
  redactó cuando la base de tests era 98 (post-#8). En paralelo a la
  redacción del spec, otra instancia cerró la feature #10
  `about_page`, llevando la base a 118 tests. Por lo tanto el delta
  esperado por la suite tras #9 es **118 + 18 = 136 tests**, no
  ~108 como decía R32 literalmente. El espíritu de R32 ("tests verdes
  + ruta `/work` dinámica `ƒ` + `/work/[slug]` SSG `●`") está
  cumplido; el conteo nominal del rango fijo (105–110) está obsoleto
  por el cierre de #10 en paralelo. **Resultado final:** 136 tests
  verdes, output de build muestra `/work` `ƒ` y `/work/[slug]` `●`
  con 4 slugs prerendered.
- **Casts `as` en `category-filter.ts`:** dos casts puntuales
  (`PROJECT_CATEGORIES as ReadonlyArray<string>` y
  `raw as ProjectCategory`) justificados por la mecánica de
  TypeScript tras `.includes` sobre tuple readonly (ver
  `design.md` §"Decisión 2"). ESLint no se quejó, no fue necesario
  silenciar.
- **`aria-current` en TSX:** se utilizó la sintaxis
  `{...(active ? { "aria-current": "page" as const } : {})}` para
  no emitir `aria-current` cuando el chip no está activo (R10 lo
  requiere). El `as const` es necesario para satisfacer el tipo
  literal de `aria-current` en `next/link`.
- **`<Container>` se mantiene idéntico:** `Container size="default"
  as="section" className="mt-12 md:mt-16"` en `src/app/work/page.tsx`
  es bit-a-bit igual al estado pre-#9.
- **`tests/projects-grid.test.tsx` adaptado, no duplicado:** los
  asserts se conservaron tal cual; sólo se cambió el patrón de
  invocación para acomodar la firma async de `WorkPage`. Los casos
  positivos de filtro viven en `tests/work-category-filter.test.tsx`,
  no aquí.

## Smoke test (manual)

Realizado con `npm run dev` + `curl`. Cada URL inspeccionada por
`data-testid="project-card-..."` y `aria-current="page"`:

- `/work` → 4 cards productivas; `aria-current="page"` en chip
  "Todas". HTML server-rendered.
- `/work?category=music-video` → 1 card
  (`project-card-bismarck-sabaton-lyrics-video`);
  `aria-current="page"` en chip "Videoclip". HTML server-rendered
  con sólo 1 card en el árbol (no 4 con CSS-hidden — R22 cumplido).
- `/work?category=foo` → 4 cards productivas; `aria-current="page"`
  en chip "Todas"; URL queda `?category=foo` sin redirect (R5
  cumplido).
- `/work?category=motion-graphics` → 2 cards productivas
  (`correccion-de-color`, `transformers-fan-made-intro` —ambos
  productivos tienen `category: motion-graphics`);
  `aria-current="page"` en chip "Motion graphics". El mensaje
  específico de empty no se dispara con la data productiva (el
  comportamiento de empty state está cubierto en
  `tests/work-category-filter.test.tsx` con el fixture
  `category-mixed/` que sí deja `motion-graphics` vacío).

Adicionalmente, el chip activo se renderiza con la clase
`border-text bg-text text-bg` (contraste invertido, sin accent —
Decisión 8 de design.md).

## Invariantes verificadas

- **0 `"use client"` introducidos** en archivos nuevos / modificados:
  ```bash
  grep -rn "use client" src/app/work/page.tsx \
    src/components/category-filter/ \
    src/components/projects-grid/ \
    src/lib/category-filter.ts
  ```
  → 0 líneas.
- **0 dependencias nuevas:** `git diff package.json` y `git diff
  package-lock.json` desde el inicio de la sesión están vacíos
  (los diffs preexistentes son de #3 `content_schema`, no de #9).
- **0 cambios en `content/projects/*.mdx`** (los 4 productivos).
- **0 modificaciones a `<ProjectCard>`, `<VideoEmbed>`,
  `<ProjectDetail>`, `<Container>`, `<Stack>`, `<SiteHeader>`,
  `<SiteFooter>`, `src/lib/content.ts`, `src/lib/content-schema.ts`,
  `src/lib/site-config.ts`, `tailwind.config.ts`, `next.config.ts`.**

## Pendiente para reviewer

- Validar trazabilidad R<n> → test (esta sección).
- Validar invariantes (greps documentados arriba).
- Confirmar que `feature_list.json` puede pasar `#9` a `done` y
  mover el resumen a `progress/history.md`.
- Confirmar `./init.sh` PASS local en el entorno del reviewer.
- Eventualmente, retrofit del baseline en `R32` del spec si se
  considera necesario (opcional; el espíritu del requirement está
  cumplido y el conteo exacto está documentado aquí).
