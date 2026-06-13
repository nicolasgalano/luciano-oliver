# Review — feature #9 `category_filter`

**Veredicto:** APPROVED

## Resumen ejecutivo (3–5 líneas)

Implementación coincide bit-a-bit con el spec aprobado. Helpers puros
en `src/lib/category-filter.ts` (sin IO, sin React/Next), Server
Component `<CategoryFilter>` en `src/components/category-filter/`,
cambio aditivo en `<ProjectsGrid>` con props `emptyMessage?` y
`filter?: ReactNode`, página `/work` orquesta `searchParams: Promise<>`
de Next 15 y delega resolución/filtrado a los helpers.
`./init.sh` PASS: typecheck 0, lint 0 (sólo warning preexistente de
`<img>` en `ToolsGrid.tsx` de #10, no introducido por #9), **136/136
tests verdes** (baseline 118 post-#10 + 18 nuevos = 136, dentro del
rango ajustado 130–145). `next build` exit 0, `/work` marcada `ƒ`
(Dynamic) y `/work/[slug]` `●` (SSG, 4 slugs prerendered).

## Trazabilidad requirements ↔ tests (R1–R34)

- **R1**: [x] `src/app/work/page.tsx` único archivo de la ruta `/work`.
- **R2**: [x] `searchParams: Promise<{...}>`, sin `"use client"`,
  `await searchParams` (línea 22). Verificado en
  `tests/work-category-filter.test.tsx` (5 casos).
- **R3**: [x] `tests/work-category-filter.test.tsx::renders all four projects when no category param is provided`.
- **R4**: [x] `tests/work-category-filter.test.tsx::filters to music-video when ?category=music-video` (exactamente 2 cards).
- **R5**: [x] `tests/category-filter.test.ts::returns null when raw is an unknown slug` + `::returns null when raw has different casing` + `tests/work-category-filter.test.tsx::falls back to all when ?category=foo`.
- **R6**: [x] `tests/category-filter.test.ts::returns null when raw is an array of strings` + `tests/work-category-filter.test.tsx::falls back to all when ?category is provided multiple times (string[])`.
- **R7**: [x] `tests/category-filter-ui.test.tsx::renders five chips with Spanish labels in enum order` (orden literal: Todas, Publicidad, Videoclip, Narrativa, Motion graphics).
- **R8**: [x] Chips siempre derivados del enum (Motion graphics presente aunque fixture set no tenga proyectos). Cubierto por mismo test de R7 + integración con motion-graphics.
- **R9**: [x] `tests/category-filter-ui.test.tsx::renders hrefs derived from the enum` (Todas→/work; resto→/work?category=slug exacto del enum).
- **R10**: [x] `tests/category-filter-ui.test.tsx::marks 'Todas' as active when activeCategory is null` + `::marks the matching chip as active when activeCategory is set` + cada uno de los 5 casos en `tests/work-category-filter.test.tsx` assertea `aria-current="page"` del chip correspondiente.
- **R11**: [x] `src/components/category-filter/CategoryFilter.tsx` (líneas 13-17): `CHIP_BASE` con `px-3 md:px-4 py-1.5 rounded-full text-sm border transition-colors duration-base ease-out`; `CHIP_ACTIVE = "border-text bg-text text-bg"` (contraste invertido, no accent); `CHIP_INACTIVE` con `border-border text-text-muted bg-transparent hover:text-text hover:border-text-muted focus-visible:*`. Cero hex hardcoded, cero `accent`, cero deps nuevas.
- **R12**: [x] `<nav aria-label="Filtros de categoría">` siempre renderiza. Verificado en `tests/category-filter-ui.test.tsx` y `tests/work-category-filter.test.tsx::renders the category-specific empty state ...` (nav presente con catálogo filtrado vacío).
- **R13**: [x] `src/components/category-filter/CategoryFilter.tsx` firma `{ activeCategory: ProjectCategory | null }`, Server Component, no lee searchParams. Verificado en tests UI (render directo con la prop).
- **R14**: [x] `tests/projects-grid.test.tsx::renders the empty state message when there are no projects` (default literal preservado) + `tests/work-category-filter.test.tsx::renders the category-specific empty state ...` (`emptyMessage` custom funciona). Firma final incluye `emptyMessage?: string`.
- **R15**: [x] `tests/work-category-filter.test.tsx::renders the category-specific empty state when ?category=motion-graphics has no projects` assertea texto literal `"No hay proyectos en esta categoría todavía."`.
- **R16**: [x] `src/app/work/page.tsx` línea 29-30: `emptyMessage = activeCategory !== null ? EMPTY_CATEGORY_MESSAGE : undefined` — cuando no hay filtro activo no se pasa `emptyMessage` y el default genérico aplica. Cubierto por `tests/projects-grid.test.tsx::renders the empty state message when there are no projects`.
- **R17**: [x] `tests/category-filter.test.ts::resolveActiveCategory` describe block (6 sub-cases: undefined, "", enum match exacto, slug desconocido, string[], mayúsculas).
- **R18**: [x] `tests/category-filter.test.ts::filterProjectsByCategory` describe block (3 sub-cases: null, match preservando orden, no match → []).
- **R19**: [x] `src/app/work/page.tsx` líneas 19-40 orquesta exactamente los 6 pasos del spec. Verificado en runtime por los 5 tests de integración.
- **R20**: [x] `<ProjectsGrid>` firma final `{ projects, emptyMessage?, filter? }`. Backwards compat verificada: `tests/projects-grid.test.tsx` 5/5 verdes sin pasar `filter` ni `emptyMessage` custom.
- **R21**: [x] Archivo en `src/components/category-filter/CategoryFilter.tsx` (subcarpeta kebab + PascalCase). Verificado con `ls`.
- **R22**: [x] `tests/work-category-filter.test.tsx::filters to music-video when ?category=music-video` assertea exactamente 2 cards en el árbol DOM (no 4 con CSS hidden).
- **R23**: [x] `grep -rn "use client" src/app/work/page.tsx src/components/category-filter/ src/components/projects-grid/ src/lib/category-filter.ts` → 0 líneas (exit 1). Verificado en review.
- **R24**: [x] `git diff package.json` muestra sólo `gray-matter` (de #3) y `zod` (de #3); no aparece `clsx`, `classnames`, `radix-ui`, `headless-ui`, ni libs de form state. Delta de #9 = 0 deps.
- **R25**: [x] `git diff` sobre todos los archivos protegidos vacío (las carpetas `project-card/`, `video-embed/`, `project-detail/`, `Container.tsx`, `Stack.tsx`, `site-header/`, `site-footer/`, `lib/content.ts`, `lib/content-schema.ts`, `lib/site-config.ts`, `content/projects/` son untracked nuevas de features anteriores; ninguna diff M sobre archivo trackeado relacionado a esos paths). `globals.css` tiene diff preexistente (+75 líneas de #2/#6) sin contenido de category-filter (`grep -iE "categor|filter|chip"` → 0 líneas). `next.config.ts` y `tailwind.config.ts` idem (diffs de #6/#2, sin contenido de #9).
- **R26**: [x] `tests/fixtures/content/projects/category-mixed/` con 4 `.mdx` válidos: `mvi-2025-a` (music-video, featured, year 2025), `mvi-2024-b` (music-video, 2024), `cmm-2023-c` (commercial, 2023), `nar-2022-d` (narrative, 2022). Cero `motion-graphics` (intencional). Frontmatter conforme a `ProjectFrontmatterSchema` (tests integración pasan sin Zod errors).
- **R27**: [x] `tests/category-filter.test.ts` con 9 cases (6 resolveActiveCategory + 3 filterProjectsByCategory), todos verdes.
- **R28**: [x] `tests/category-filter-ui.test.tsx` con 4 cases (chips/labels/orden, hrefs, activo null, activo set), todos verdes.
- **R29**: [x] `tests/work-category-filter.test.tsx` con 5 cases usando `await WorkPage({ searchParams: Promise.resolve({...}) })` exacto (sin filtro, music-video, foo, string[], motion-graphics), todos verdes.
- **R30**: [x] `tests/projects-grid.test.tsx` 5/5 verdes tras adaptación mecánica (sólo renders convertidos a async; asserts inalterados).
- **R31**: [x] Microcopy literal verificado por grep:
  - `"Filtros de categoría"` en `CategoryFilter.tsx:23` (aria-label nav).
  - `"Todas"`, `"Publicidad"`, `"Videoclip"`, `"Narrativa"`, `"Motion graphics"` asserts en `tests/category-filter-ui.test.tsx`.
  - `"No hay proyectos en esta categoría todavía."` en `src/app/work/page.tsx:17`, asserted en integración.
  - `"Todavía no hay proyectos publicados. Volvé pronto."` en `ProjectsGrid.tsx:13` (preservado intacto).
  - `grep ">All<\|'All'\|\"All\"\|>Music Video<\|>Commercial<" src/` → 0 líneas (exit 1).
- **R32**: [x] `./init.sh` PASS: typecheck 0, lint 0 warnings nuevos, **136 tests verdes** (entre 130 y 145 según ajuste de baseline post-#10), `npm run build` exit 0. `/work` `ƒ` (Dynamic), `/work/[slug]` `●` (SSG, 4 slugs prerendered), `/`, `/about`, `/_not-found` `○` (Static) sin cambio.
- **R33**: [x] `src/app/work/page.tsx` no exporta `metadata` ni `generateMetadata` (líneas 1-41 inspeccionadas).
- **R34**: [x] No hay paginación, sort selector, búsqueda, filtros combinables. Una sola categoría por vez vía URL.

## Tasks completas (T1–T15)

- T1: [x] Fixtures `category-mixed/` (4 archivos válidos).
- T2: [x] Helpers puros en `src/lib/category-filter.ts`.
- T3: [x] Componente `<CategoryFilter>` Server Component.
- T4: [x] Refactor aditivo de `<ProjectsGrid>`.
- T5: [x] Refactor de `src/app/work/page.tsx` (async + searchParams).
- T6: [x] `tests/projects-grid.test.tsx` adaptado, 5/5 verdes.
- T7: [x] `tests/category-filter.test.ts` (9 tests verdes).
- T8: [x] `tests/category-filter-ui.test.tsx` (4 tests verdes).
- T9: [x] `tests/work-category-filter.test.tsx` (5 tests verdes).
- T10: [x] Grep `"use client"` en archivos del scope → 0 líneas.
- T11: [x] Sin archivos prohibidos modificados.
- T12: [x] Cero dependencias nuevas en package.json/package-lock.json.
- T13: [x] `./init.sh` PASS (typecheck + lint + 136 tests + build OK).
- T14: [x] Smoke manual documentado en impl report (4 URLs probadas).
- T15: [x] Trazabilidad documentada en `progress/impl_category_filter.md`.

## Checkpoints (C1–C7)

- C1: [x] Arnés completo + `./init.sh` exit 0.
- C2: [x] Sólo `#9` `in_progress`, demás `done`/`pending` coherentes.
- C3: [x] `src/` respeta arquitectura, cero `any`, cero `console.log`, cero `"use client"` injustificado en scope de #9, cero deps nuevas.
- C4: [x] 22 archivos de test, fixtures reales en `tests/fixtures/`, typecheck/lint/test/build verdes.
- C5: [x] Sin archivos sospechosos; `progress/history.md` y `progress/impl_category_filter.md` reflejan el estado.
- C6: [x] Spec completo (`requirements.md`, `design.md`, `tasks.md`) + cobertura R<n> → test verificada arriba.
- C7: [x] Foco visible (clases `focus-visible:*`), alt text de cards intacto (no se tocó `<ProjectCard>`), contraste AA del chip activo (invertido contra fondo dark), sin nuevos warnings en consola.

## Verificación final

- **Conteo de tests:** 136 (baseline 118 post-#10 + 18 nuevos: 9 + 4 + 5). Dentro del rango 130–145 acordado para el ajuste de baseline.
- **Output `next build`:** `/work` `ƒ` (Dynamic), `/work/[slug]` `●` (SSG, 4 slugs prerendered), `/`, `/about`, `/_not-found` `○` (Static).
- **Reglas duras:** 0 `"use client"`, 0 deps nuevas, 0 modificaciones a archivos prohibidos, 0 strings en inglés visibles al usuario, microcopy exacto.

Apruebo el cierre de #9. El leader puede pasar `status` de `in_progress` a `done` en `feature_list.json` y mover el resumen a `progress/history.md`.
