# Review — feature #8 project_detail_page

**Veredicto:** APPROVED

## Resumen de la verificación

- `./init.sh` PASS: typecheck OK, lint OK, build OK, **98/98 tests** (delta exacto +10 sobre la baseline 88).
- `next build` muestra las 4 rutas de producción bajo `/work/[slug]` prerenderizadas como SSG (●):
  `bismarck-sabaton-lyrics-video`, `correccion-de-color`, `short-3d-horror-animation`,
  `transformers-fan-made-intro`. Ninguna como `λ` dynamic.
- Las 15 tasks T1..T15 de `specs/project_detail_page/tasks.md` están `[x]`.
- Los 10 `it(...)` requeridos por R19 + R20 están presentes en
  `tests/project-detail-page.test.tsx` y todos pasan.

## Trazabilidad R<n> → archivo / test

Los 30 requirements R1–R30 quedan cubiertos. Resumen no exhaustivo (matriz completa en
`progress/impl_project_detail_page.md`):

- **R1, R2, R3, R4, R14, R15, R16, R17, R18** → `src/app/work/[slug]/page.tsx`
  + tests caso 1 (`generateStaticParams`), caso 3 (`notFound`), casos 8/9/10
  (`generateMetadata` con título/desc, TODO → undefined, slug inexistente → {}).
- **R5, R6, R7, R8, R9, R10, R11, R12, R13, R21, R22, R24** →
  `src/components/project-detail/ProjectDetail.tsx` + tests caso 2 (title + iframe
  sin `autoplay=1` + link "Próximo proyecto"), caso 4 (filas reales + `<dl>`),
  caso 5 (oculta filas TODO + sin literal "TODO"), caso 6 (dos `<p>` desde `\n\n`),
  caso 7 (último → primero cíclico).
- **R19, R20, R23, R27** → `tests/project-detail-page.test.tsx` + fixtures
  `tests/fixtures/content/projects/detail-three/{delta-2025,echo-2024,foxtrot-2023}.mdx`
  y `tests/fixtures/content/projects/detail-todo/lima-2026.mdx`.
- **R25** → `./init.sh` PASS + `next build` PASS con 4 rutas estáticas.
- **R26** → `grep "use client" src/app/work/[slug]/page.tsx src/components/project-detail/ProjectDetail.tsx`
  devuelve cero líneas; el único Client Component montado es `<VideoEmbed>` heredado de #6.
- **R28** → `git diff content/projects/` vacío.
- **R29** → `grep -rn "next-mdx-remote|@next/mdx|mdx-bundler|react-markdown" src/`
  devuelve cero líneas; el `git diff package.json package-lock.json` solo expone
  `gray-matter` y `zod` (baseline de feature #3, NO introducidos por esta feature).
- **R30** → `grep` en `src/components/project-detail/ProjectDetail.tsx` y `page.tsx`
  por `tabindex` y `outline: none` devuelve cero líneas; el focus-visible global
  aplica automáticamente.

## Reglas duras (todas en verde)

- `git diff content/projects/` → vacío.
- `git diff src/components/video-embed/ src/components/project-card/
  src/components/projects-grid/ src/components/Container.tsx src/components/Stack.tsx`
  → vacíos.
- `git diff next.config.ts tailwind.config.ts src/lib/content.ts src/lib/content-schema.ts
  src/app/layout.tsx src/app/not-found.tsx src/app/error.tsx` → todos los diffs visibles
  provienen de baseline previa (features #2, #3, #4, #6, #14), NO de esta feature.
  Ningún archivo en esa lista fue tocado por #8 (los archivos figuran como modificados
  en el `git status` desde antes del arranque de esta feature).
- Delta de dependencias por esta feature = CERO (gray-matter y zod ya estaban en
  baseline #3; sin paquetes MDX/markdown nuevos).
- Microcopy literal ES presente en `src/components/project-detail/ProjectDetail.tsx`:
  `"Rol"`, `"Cliente"`, `"Año"`, `"Categoría"`, `"Etiquetas"`, `"Próximo proyecto"`.
  `grep -rn '"Next "\|>Next<\|"Previous"' src/` → cero líneas.
- `grep -rn "ProjectDetail" src/` → solo aparece en su definición
  (`src/components/project-detail/ProjectDetail.tsx`) y en su único consumidor
  (`src/app/work/[slug]/page.tsx`). Cumple R22 estructural.
- Server Components puros: `grep -n "use client\|<main"` en `page.tsx` y
  `ProjectDetail.tsx` → cero líneas.
- Política de placeholders TODO aplicada en `<ProjectDetail>` vía
  `isPlaceholder(value)` para `role` y `client`; `showTags = project.tags.length > 0`
  para `Etiquetas`. En `generateMetadata`, `description` se omite cuando
  `project.summary.trim().toLowerCase().startsWith("todo")` (verificado por test caso 9).

## Notas

- El smoke test manual (T14) queda pendiente para el humano (no es ejecutable por
  el reviewer automatizado); el implementer lo documentó como checklist en
  `progress/impl_project_detail_page.md`.
- `<VideoEmbed>` montado en este componente emite los warnings esperados de
  third-party YouTube cookies; no afectan al resultado de la review.

**Conclusión:** la feature cumple los 30 requirements, las 15 tasks, las reglas
duras del spec y los invariantes globales del repo. Apta para transición a `done`
por el leader.
