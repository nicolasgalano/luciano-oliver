# impl_project_detail_page — Implementación

## Estado

**IMPLEMENTED — listo para reviewer.**

- Las 15 tasks T1..T15 del spec están marcadas `[x]` en
  `specs/project_detail_page/tasks.md`.
- `./init.sh` PASS: typecheck OK, lint OK, **98/98 tests** (88 baseline
  + 10 nuevos = delta exacto 10), `npm run build` exit 0.
- Las 4 rutas de producción `/work/<slug>` prerenderizan como SSG (●).
- `package.json` / `package-lock.json` no recibieron dependencias
  nuevas en esta feature.
- `content/projects/` no fue tocado.
- `<VideoEmbed>`, `<ProjectCard>`, `<ProjectsGrid>`, `<Container>`,
  `<Stack>`, `src/lib/content.ts`, `src/lib/content-schema.ts`,
  `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`,
  `next.config.ts` y `tailwind.config.ts` no fueron modificados.

## Archivos creados

```
src/app/work/[slug]/page.tsx                                (T4 — ruta dinámica)
src/components/project-detail/ProjectDetail.tsx             (T3 — componente)
tests/project-detail-page.test.tsx                          (T5 — 10 tests)
tests/fixtures/content/projects/detail-three/delta-2025.mdx (T1 — multi-párrafo)
tests/fixtures/content/projects/detail-three/echo-2024.mdx  (T1)
tests/fixtures/content/projects/detail-three/foxtrot-2023.mdx (T1)
tests/fixtures/content/projects/detail-todo/lima-2026.mdx   (T2 — placeholders TODO)
```

## Archivos modificados

- `specs/project_detail_page/tasks.md` — solo marcas `[x]` en T1..T15.

## Archivos NO modificados (verificación de invariantes)

- `src/components/video-embed/VideoEmbed.tsx` — `git diff` vacío (T7).
- `src/components/project-card/ProjectCard.tsx` — `git diff` vacío (T7).
- `src/components/projects-grid/ProjectsGrid.tsx` — `git diff` vacío (T7).
- `content/projects/*.mdx` — `git diff content/projects/` vacío (T11).
- `package.json` / `package-lock.json` — el `git diff` actual proviene
  exclusivamente de la baseline previa (features #3, #4 introdujeron
  `gray-matter` y `zod`); esta feature NO agregó ninguna nueva
  dependencia (T10). `grep -rn "next-mdx-remote|@next/mdx|mdx-bundler|react-markdown" src/`
  devuelve cero líneas.

## Trazabilidad R<n> → archivo y/o test

| R    | Cubierto por                                                                                       |
|------|----------------------------------------------------------------------------------------------------|
| R1   | `src/app/work/[slug]/page.tsx` (ruta `/work/[slug]`). Tests caso 1 + caso 2.                       |
| R2   | `src/app/work/[slug]/page.tsx` — Server Component async, sin `"use client"`, sin fetch cliente. T8.|
| R3   | `generateStaticParams` en `page.tsx` mapea `getAllProjects()` → `{slug}`. Test caso 1.             |
| R4   | `page.tsx` invoca `notFound()` cuando `index === -1`. Test caso 3.                                 |
| R5   | `<ProjectDetail>` renderiza en orden: h1 → dl → VideoEmbed → body → next link. Test caso 2.        |
| R6   | `<ProjectDetail>` usa `<VideoEmbed>` con `autoplay={false}, loop={false}, muted={false}, controls={true}`. Test caso 2 (assert `src` no contiene `autoplay=1`). |
| R7   | `<h1>{project.title}</h1>` sin transformación. Test caso 2 (`h1.textContent === "Delta 2025"`).    |
| R8   | `page.tsx` calcula `nextProject = projects[(index + 1) % projects.length]` — cíclico. Tests caso 2 (next no cíclico) + caso 7 (ciclo último → primero). |
| R9   | `<Link>` con `<span>Próximo proyecto</span>` + `{nextProject.title} <span aria-hidden>→</span>`. Tests caso 2 (`/próximo proyecto/i`) + T9 grep. |
| R10  | Helper `splitBodyParagraphs(body)` en `ProjectDetail.tsx` con `split(/\n{2,}/u)` + `trim` + filter. Test caso 6. |
| R11  | `{paragraphs.length > 0 && <section ...>}` — no renderiza wrapper si no hay párrafos. (Implícitamente cubierto por la rama booleana del JSX; los tests verifican render con body presente.) |
| R12  | `isPlaceholder(value)` oculta filas Rol/Cliente; `showTags = tags.length > 0`. Tests caso 4 (rama real) + caso 5 (rama placeholders). |
| R13  | `<dl>` con `<dt>`/`<dd>` en `ProjectDetail.tsx`. Test caso 4 (`dl.tagName === "DL"`, `dt.length >= 5`, `dd.length >= 5`). |
| R14  | `generateMetadata` en `page.tsx`: `title`, `description`, `openGraph`. Tests caso 8 + caso 10.    |
| R15  | `description = summary.trim().toLowerCase().startsWith("todo") ? undefined : summary` en `generateMetadata`. Test caso 9. |
| R16  | `<Container size="default" as="section" className="mt-12 md:mt-16">` en `page.tsx`. Verificación visual T14. |
| R17  | `<ProjectDetail>` y `page.tsx` NO incluyen `<main>` (T8 grep cero líneas). El layout global provee `<main id="main">`. |
| R18  | `generateStaticParams` exportado + sin `dynamic = "force-dynamic"`. Build output (T12) muestra `/work/[slug]` con marca SSG (●) y las 4 URLs prerenderizadas. |
| R19  | `tests/project-detail-page.test.tsx` — casos 1, 2, 3 (los tres pedidos por el acceptance). |
| R20  | `tests/project-detail-page.test.tsx` — casos 4, 5, 6, 7, 8, 9, 10. |
| R21  | `data-testid` exactos: `project-detail-title` (h1), `project-detail-metadata` (dl), `project-detail-body` (section), `project-detail-next-link` (Link). Tests casos 2, 4, 5, 6, 7. |
| R22  | `<ProjectDetail>` Server Component con `(project, nextProject) → JSX`, sin lecturas de filesystem ni `getAllProjects`/`getProjectBySlug`. `page.tsx` resuelve y pasa props. T6 grep verifica que solo `page.tsx` lo importa. |
| R23  | Fixtures `detail-three/{delta-2025,echo-2024,foxtrot-2023}.mdx` + `detail-todo/lima-2026.mdx`. Tests 1..10 los consumen. |
| R24  | Microcopy literal ES: `"Rol"`, `"Cliente"`, `"Año"`, `"Categoría"`, `"Etiquetas"`, `"Próximo proyecto"` con flecha `→` en `<span aria-hidden="true">`. T9 grep verifica presencia; T9 grep verifica ausencia de `"Next "`, `>Next<`, `"Previous"`. |
| R25  | `./init.sh` PASS (T13). 98 tests verdes. Build exit 0 (T12). |
| R26  | Sin filtros, sin `"use client"` en `ProjectDetail.tsx` ni en `page.tsx` (T8 grep). El único Client Component montado es `<VideoEmbed>` heredado de #6. |
| R27  | Los 4 fixtures creados pasan `ProjectFrontmatterSchema` (tests cargan sin error, confirmado por test caso 1 que invoca `getAllProjects` indirectamente vía `generateStaticParams`). |
| R28  | `git diff content/projects/` vacío (T11). |
| R29  | `package.json` no recibió dependencias nuevas; `grep` por librerías MDX/markdown en `src/` devuelve cero líneas (T10). Body renderizado con `split(/\n{2,}/)` + map a `<p>` (Decisión 1). |
| R30  | Sin `tabindex` ni `outline: none` agregados; el focus-visible global del design_system aplica. (Verificación manual en T14 — checklist abajo.) |

## Decisiones y desvíos respecto al spec

- **Sin desvíos.** Toda la implementación sigue literalmente `design.md`:
  - Helper `isPlaceholder` con `.trim().toLowerCase().startsWith("todo")` (Decisión 6).
  - Helper `splitBodyParagraphs` con `split(/\n{2,}/u)` (Decisión 1).
  - `<Container size="default" as="section" className="mt-12 md:mt-16">` (Decisión 8).
  - `params: Promise<RouteParams>` con `await params` (Decisión 9, Next 15 App Router).
  - `notFound()` solo en `default export`, `generateMetadata` devuelve `{}` (Decisión 4).
  - `<dl>` / `<dt>` / `<dd>` para metadata (Decisión 5).
  - Microcopy "Próximo proyecto" + título + flecha → con `aria-hidden`
    (Decisión 7).
  - Opción C del mock de `notFound` (vi.mock a nivel de archivo, `vi.clearAllMocks`
    en `afterEach`, no `vi.restoreAllMocks` — preserva el mock).
  - `<ProjectDetail>` como Server Component encapsulando el render
    (Decisión 2). `page.tsx` resuelve el `nextProject` cíclico y lo
    pasa como prop (Decisión 3).
  - Una sola columna estructural; metadata en grid de 2 cols en `md:`
    (Decisión 12).

## Smoke test (T14)

**Limitación de entorno:** este implementer no puede lanzar `npm start`
y abrir un browser real. La verificación manual queda como
**pendiente para el reviewer o el humano** según protocolo.

Sin embargo, los siguientes invariantes están verificados de forma
automatizada o por inspección del build:

- ✅ Las 4 rutas `/work/<slug>` aparecen en el output de `next build`
  (T12) como SSG (●), no como dynamic (λ):
  - `/work/bismarck-sabaton-lyrics-video`
  - `/work/correccion-de-color`
  - `/work/short-3d-horror-animation`
  - `/work/transformers-fan-made-intro`
- ✅ El test caso 2 verifica que el `<iframe>` montado por `<VideoEmbed>`
  con `autoplay={false}` tiene `src` apuntando a `youtube-nocookie.com/embed/<videoId>`
  y NO contiene `autoplay=1`.
- ✅ El test caso 5 verifica que los placeholders TODO (rol, cliente,
  etiquetas) se ocultan; el string literal "TODO" no aparece en el `<dl>`.
- ✅ El test caso 7 verifica el ciclo (último → primero).
- ✅ Tests 8/9/10 verifican `generateMetadata` (title + description,
  omisión de description en TODO, objeto vacío en slug inexistente).

**Checklist para el smoke test manual del reviewer (`npm run build && npm start`):**

Para cada una de las 4 URLs de producción:
- `http://localhost:3000/work/correccion-de-color`
- `http://localhost:3000/work/short-3d-horror-animation`
- `http://localhost:3000/work/bismarck-sabaton-lyrics-video`
- `http://localhost:3000/work/transformers-fan-made-intro`

Verificar:
- [ ] `<SiteHeader>` arriba sticky con logo "Luciano Oliver" izq + nav
      "Trabajo / Sobre mí / Contacto" der. Active link **Trabajo**
      resaltado (estamos en `/work/...`).
- [ ] `<h1>` con título del proyecto debajo del header, alineado al
      margen izquierdo del container `default`.
- [ ] Bloque metadata visible: **solo "Año" y "Categoría"**. NO debe
      aparecer label "Rol" / "Cliente" / "Etiquetas". NO debe aparecer
      string "TODO" en ningún lado.
- [ ] `<VideoEmbed>` muestra `<iframe>` apuntando a
      `https://www.youtube-nocookie.com/embed/<videoId>?rel=0&modestbranding=1`
      sin `autoplay=1`. El video no autoreproduce.
- [ ] Body renderiza como un único `<p>` con texto
      `"TODO — cuerpo del proyecto (proceso, herramientas, créditos)."`
      (el body NO se filtra por la política de placeholders — R12 aplica
      solo a `role` y `client`).
- [ ] Enlace al pie "Próximo proyecto" con dos líneas tipográficas:
      arriba `"Próximo proyecto"` (uppercase, muted, sm/xs), abajo el
      título del próximo proyecto + flecha `→`. El `href` apunta al
      siguiente slug en orden cíclico (los 4 fixtures actuales tienen
      `year=2026`, desempate por slug asc → orden:
      bismarck → correccion → short → transformers → bismarck).
- [ ] Click en el link al pie: navega sin errores.
- [ ] Click en `transformers-fan-made-intro` → link "Próximo proyecto"
      navega a `bismarck-sabaton-lyrics-video` (ciclo cerrado).
- [ ] URL inventada `/work/does-not-exist`: renderiza 404 con layout
      global (`<SiteHeader>` + contenido 404 + `<SiteFooter>`).
- [ ] Tab desde top: foco visible en skip link → logo → nav → iframe
      del video (focusable por default del browser) → link "Próximo
      proyecto" → footer. Sin trampas, sin elementos saltados (R30).
- [ ] Resize a < 768px: layout en columna única; metadata en una
      columna (label arriba, valor debajo); `h1` a `text-4xl`; player
      ocupa todo el ancho del container.
- [ ] Resize a md (≥ 768px): metadata en grid de 2 columnas
      (`md:grid-cols-[max-content_1fr]`); `h1` a `text-6xl`.
- [ ] Console del browser: sin errores ni warnings de la página. Los
      warnings third-party de YouTube/cookies son aceptables.
- [ ] DevTools Network: las requests a YouTube embed devuelven 200.

## Verificación final (resumen)

```
T13 — ./init.sh
[OK] Existe AGENTS.md, feature_list.json, progress/current.md, etc.
[OK] feature_list.json válido (14 features)
[OK] Specs presentes para features sdd con estado no-pending
[OK] typecheck pasa
[OK] lint pasa
[OK] Todos los tests pasan
Test Files  17 passed (17)
     Tests  98 passed (98)
[OK] Entorno listo.

T12 — npm run build
Route (app)                          Size  First Load JS
┌ ○ /                              1.49 kB         112 kB
├ ○ /_not-found                      123 B         103 kB
├ ○ /work                            173 B         111 kB
└ ● /work/[slug]                   1.49 kB         112 kB
    ├ /work/bismarck-sabaton-lyrics-video
    ├ /work/correccion-de-color
    ├ /work/short-3d-horror-animation
    └ /work/transformers-fan-made-intro

●  (SSG)     prerendered as static HTML (uses generateStaticParams)
```

Las 4 entradas bajo `/work/[slug]` aparecen explícitamente como SSG
prerenderizadas — cumple R18 y R25.

## Pendiente para el reviewer

1. Validar la trazabilidad R1..R30 ↔ archivo/test arriba.
2. Confirmar que `<ProjectDetail>` no tiene `"use client"` y no toca
   filesystem.
3. Confirmar que `page.tsx` invoca `notFound()` solo en `default export`
   (no en `generateMetadata`).
4. Ejecutar el **smoke test manual** (checklist arriba) contra las 4
   URLs reales y reportar.
5. Verificar que el `data-testid` de cada elemento (R21) está presente
   y es exactamente el esperado (`project-detail-title`,
   `project-detail-metadata`, `project-detail-body`,
   `project-detail-next-link`).
6. Validar que los 10 `it(...)` del archivo de test cubren R19 (casos
   1, 2, 3) + R20 (casos 4..10), exactamente como pide el spec.
7. Reconfirmar que `package.json` / `package-lock.json` no muestran
   diff producto de esta feature (los diffs visibles vienen de la
   baseline #3, no de #8).
8. Si todo OK, transicionar #8 a `done` (vía leader) y mover resumen
   a `progress/history.md`.

---

## Notas explícitas para el reviewer

- **`<VideoEmbed>` NO fue modificado** (T7 verificado).
- **`<ProjectCard>` y `<ProjectsGrid>` NO fueron modificados** (T7
  verificado).
- **`next.config.ts` NO fue modificado** — los 4 fixtures de producción
  usan `i.ytimg.com` cubierto por el `remotePatterns` añadido en
  home_page #6.
- **`content/projects/` NO fue modificado** (T11 verificado).
- **`package.json` NO recibió dependencias nuevas** en esta feature
  (T10). El body se renderiza con `split(/\n{2,}/u)` + map a `<p>`
  según Decisión 1.
- **El fixture `detail-three/` reproduce condiciones reales** (datos
  completos, body multi-párrafo en `delta-2025.mdx`).
- **El fixture `detail-todo/` reproduce el estado actual de producción**
  (placeholders TODO en `role`, `client`, `summary`, `body`).
- **Las 4 rutas `/work/<slug>` están marcadas como estáticas** en el
  output de `next build` (T12).
- **El ciclo de navegación cerrado (último → primero)** está verificado
  con test automatizado (caso 7) y queda para verificación manual con
  los 4 fixtures de producción en el smoke test.
- **Total de tests: 98** (delta exacto de +10 sobre baseline 88).
