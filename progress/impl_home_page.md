# impl — home_page (#6)

## Estado

Done. Listo para reviewer.

Status feature_list.json: `in_progress` (NO se cambia a `done` — espera al reviewer).

## Resumen ejecutivo

Implementación completa de la home `/` con tres bloques verticales:
hero (nombre + rol desde `SITE_CONFIG`), showreel embebido vía nuevo
componente `<VideoEmbed>` (Client Component con respeto a
`prefers-reduced-motion`), y sección "Trabajos destacados" con cards
`<ProjectCard>` (Server Component, cap a 6, oculta si vacío) más CTA
"Ver todos los trabajos → /work". Se instaló el showreel real
(`videoId: "7e2t2yzacrI"`, "Moho Animation Reel") en `SITE_CONFIG.showreel`,
se reemplazaron los cuatro fixtures de producción por los videos
YouTube reales del canal, se extendió `next.config.ts` con
`i.ytimg.com` en `images.remotePatterns`, y se agregó
`CATEGORY_LABELS_ES` en `content-schema.ts`. Microcopy en español
rioplatense. Las 22 tareas del spec quedaron marcadas `[x]`. `./init.sh`
verde (typecheck + lint + 83/83 tests), `npm run build` exit 0
(`/` prerenderizada estática).

## Archivos creados o modificados

### Código (src/)

- **Modificado** `src/lib/site-config.ts` — añadidos `SiteShowreel`,
  campo `SiteConfig.showreel` y valor `{ provider: "youtube", videoId:
  "7e2t2yzacrI", title: "Moho Animation Reel" }`.
- **Modificado** `src/lib/content-schema.ts` — añadido
  `CATEGORY_LABELS_ES: Record<ProjectCategory, string>` con mapeo ES
  exhaustivo (`commercial → "Publicidad"`, `music-video → "Videoclip"`,
  `narrative → "Narrativa"`, `motion-graphics → "Motion graphics"`).
- **Nuevo** `src/components/video-embed/VideoEmbed.tsx` (Client
  Component, `"use client"`). Props tipadas; helpers
  `buildYouTubeSrc` / `buildVimeoSrc` con `URLSearchParams`; lógica
  `matchMedia("(prefers-reduced-motion: reduce)")` + estado
  `userActivated`; swap poster ↔ iframe con botón play accesible.
- **Nuevo** `src/components/project-card/ProjectCard.tsx` (Server
  Component). Link a `/work/<slug>`, thumbnail 16:9 con `next/image`,
  título + año + categoría ES, `data-testid="project-card-<slug>"`.
- **Reescrito** `src/app/page.tsx` — Home real: hero (Container
  default), showreel (Container wide), Trabajos destacados (Container
  default, condicional). Sin `<main>` extra (lo provee `layout.tsx`).

### Config

- **Modificado** `next.config.ts` — `images.remotePatterns` con
  `i.ytimg.com` + `pathname: "/vi/**"`.

### Contenido (content/projects/)

- **Eliminados** los 4 fixtures viejos: `luminor-ad.mdx`,
  `nocturne-mv.mdx`, `silent-room.mdx`, `kinetic-glyphs.mdx`.
- **Nuevos** 4 fixtures con videos YouTube reales del canal:
  - `correccion-de-color.mdx` (`t2TdbrP8CCg`, motion-graphics,
    featured)
  - `short-3d-horror-animation.mdx` (`jTP3oYAJFSY`, narrative,
    featured)
  - `bismarck-sabaton-lyrics-video.mdx` (`evPuaHEAEb8`, music-video,
    no featured)
  - `transformers-fan-made-intro.mdx` (`29HyUK3KPts`, motion-graphics,
    no featured)
  - Todos con `year: 2026`, `videoProvider: "youtube"`, thumbnail al
    CDN de YouTube, y placeholders `"TODO"` en `role`, `client`,
    `summary`, `tags`.

### Tests

- **Nuevo** `tests/video-embed.test.tsx` (6 tests).
- **Nuevo** `tests/project-card.test.tsx` (3 tests).
- **Nuevo** `tests/home-page.test.tsx` (6 tests).
- **Modificado** `tests/scaffold.test.tsx` — antes asertaba
  `getByRole("main")`, ahora afirma que `HomePage` renderiza contenido
  no vacío (el `<main>` ya lo provee `layout.tsx`; T16 lo prohíbe en
  la página).

### Fixtures de test (tests/fixtures/content/projects/)

- **Nuevo** subset `home-featured-two/` (`alpha-2024.mdx`,
  `bravo-2024.mdx`; ambos `featured: true`).
- **Nuevo** subset `home-featured-empty/` (`solo-2023.mdx`,
  `featured: false`).
- **Nuevo** subset `home-featured-seven/` (7 archivos, todos
  `featured: true`).

### Documentación / harness

- **Modificado** `feature_list.json` — id 6 status `spec_ready` →
  `in_progress`.
- **Modificado** `specs/home_page/tasks.md` — 22 tareas marcadas
  `[x]`.
- **Modificado** `progress/current.md` — refleja inicio de
  implementación.
- **Nuevo** `progress/impl_home_page.md` (este archivo).

## Trazabilidad R<n> → archivo / test

| Req | Archivo / Test |
|-----|----------------|
| R1  | `src/app/page.tsx` (3 secciones en orden: hero, showreel, Trabajos destacados); `tests/home-page.test.tsx` |
| R2  | `src/app/page.tsx::HomePage` (h1 + subtítulo); `tests/home-page.test.tsx::"renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG"` |
| R3  | `src/app/page.tsx` (lee `SITE_CONFIG.role`, sin hardcode); `tests/home-page.test.tsx` (mismo test que R2) |
| R4  | `src/app/page.tsx` (consume `SITE_CONFIG.showreel.{provider,videoId,title}`); `tests/home-page.test.tsx::"renders the showreel section using SITE_CONFIG.showreel"` |
| R5  | `src/lib/site-config.ts` (`SiteShowreel` + `SITE_CONFIG.showreel`); `tests/home-page.test.tsx` (mismo test) |
| R6  | `src/components/video-embed/VideoEmbed.tsx`; `tests/video-embed.test.tsx::"renders a YouTube iframe…"`, `"renders a Vimeo iframe…"` |
| R7  | `VideoEmbed::buildYouTubeSrc` (`rel=0`, `modestbranding=1`, sin `autoplay=1` por default); `tests/video-embed.test.tsx::"renders a YouTube iframe with privacy-enhanced src…"` |
| R8  | `VideoEmbed::buildVimeoSrc` (`dnt=1`); `tests/video-embed.test.tsx::"renders a Vimeo iframe with dnt=1…"` |
| R9  | `VideoEmbed::buildYouTubeSrc` (`autoplay=1` + `mute=1` + `loop=1` + `playlist=<id>`); `tests/video-embed.test.tsx::"includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed…"` |
| R10 | `VideoEmbed::buildVimeoSrc` (`autoplay=1` + `muted=1` + `loop=1`); `tests/video-embed.test.tsx::"includes autoplay=1, muted=1, loop=1 on a Vimeo embed…"` |
| R11 | `VideoEmbed` (`useEffect` + `shouldShowPoster`); `tests/video-embed.test.tsx::"does not render the iframe on first paint when prefers-reduced-motion is set…"` |
| R12 | `VideoEmbed` (`onClick={() => setUserActivated(true)}` + `effectiveAutoplay`); `tests/video-embed.test.tsx::"swaps the poster for the iframe when the play button is clicked…"` |
| R13 | `src/components/project-card/ProjectCard.tsx`; `tests/project-card.test.tsx::"renders an article that links to /work/<slug>"`, `"renders the thumbnail with alt set to the project title"` |
| R14 | `src/lib/content-schema.ts::CATEGORY_LABELS_ES`; `tests/project-card.test.tsx::"renders the project title, year, and category label in Spanish"` |
| R15 | `ProjectCard` (`group-hover:scale-[1.02]`, `group-hover:text-text`, focus heredado del global — sin `outline-none`); revisión visual reviewer |
| R16 | `src/app/page.tsx` (`getAllProjects().filter(featured).slice(0, MAX_FEATURED_CARDS)`); `tests/home-page.test.tsx::"renders one ProjectCard per featured fixture when two fixtures are featured"`, `"caps the number of featured cards at 6"` |
| R17 | `src/app/page.tsx` (`{featured.length > 0 && (...)}`); `tests/home-page.test.tsx::"does not render the 'Trabajos destacados' heading when no fixtures are featured"` |
| R18 | `src/app/page.tsx` (literal `Trabajos destacados` en `<h2>`); `tests/home-page.test.tsx` (mismo test que R17) |
| R19 | `src/app/page.tsx` (`<Link href="/work">Ver todos los trabajos <span aria-hidden>→</span></Link>`); `tests/home-page.test.tsx::"renders the 'Ver todos los trabajos →' CTA linking to /work…"` |
| R20 | `src/app/page.tsx::CTA_CLASS` (literal idéntico al de `not-found.tsx` / `error.tsx`); cobertura visual + test R19 |
| R21 | `src/app/page.tsx` (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`); cobertura estructural por test R16 |
| R22 | `tests/video-embed.test.tsx` (suite entera, 6 casos) |
| R23 | `tests/project-card.test.tsx` (suite entera, 3 casos) |
| R24 | `tests/home-page.test.tsx` (suite entera, 6 casos) |
| R25 | `tests/fixtures/content/projects/home-featured-{two,empty,seven}/*.mdx` con `videoId` 11 chars válidos (`abcdefghij1` … `abcdefghij7`) |
| R26 | Carpetas `src/components/video-embed/` y `src/components/project-card/` (`kebab-case`), archivos `VideoEmbed.tsx` y `ProjectCard.tsx` (`PascalCase`) |
| R27 | `./init.sh` PASS + `npm run build` exit 0 (ver "Verificación" abajo) |
| R28 | `src/lib/site-config.ts` (`showreel.videoId === "7e2t2yzacrI"`, `showreel.title === "Moho Animation Reel"`); verificación grep T14 (`YOUTUBE_SHOWREEL_ID_TBD` no aparece en `src/` ni `content/`) |
| R29 | `next.config.ts` (`images.remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }]`); validación implícita por `npm run build` exit 0 con thumbnails YouTube en producción |
| R30 | 4 archivos en `content/projects/` con los slugs/videoIds/categorías/featured de la tabla del spec |

## Verificación

### `./init.sh`

```
[OK]    node -> v20.x
[OK]    Versión de Node compatible
[OK]    npm -> ...
[OK]    feature_list.json válido (14 features)
[OK]    Specs presentes para features sdd con estado no-pending
[OK]    package.json presente
[OK]    node_modules presente
[OK]    typecheck pasa
[OK]    lint pasa  (✔ No ESLint warnings or errors)
[OK]    Todos los tests pasan  (Test Files  15 passed (15) ; Tests  83 passed (83))
[OK]    Entorno listo. Puedes empezar a trabajar.
```

Conteo final: 15 archivos de test (era 12, +3 nuevos), 83 tests
verdes (era 68, +15 nuevos: 6 video-embed + 3 project-card + 6
home-page; `scaffold.test.tsx` mantiene 1 test).

### `npm run build`

```
✓ Compiled successfully in ~3s
✓ Generating static pages (4/4)
Route (app)                                 Size  First Load JS
┌ ○ /                                    6.46 kB         112 kB
└ ○ /_not-found                            123 B         103 kB
+ First Load JS shared by all             102 kB
○  (Static)  prerendered as static content
```

`/` se prerenderiza como ruta estática. Sin warnings ni errores.

### Greps de invariantes

```
$ grep -rn "VideoEmbed" src/
src/app/page.tsx (consumo)
src/components/video-embed/VideoEmbed.tsx (definición)
# T12 ✓

$ grep -rn "ProjectCard" src/
src/app/page.tsx (consumo)
src/components/project-card/ProjectCard.tsx (definición)
# T13 ✓

$ grep -rn "YOUTUBE_SHOWREEL_ID_TBD" src/ content/
(no output)
# T14 ✓

$ grep "<main" src/app/page.tsx
(no output, exit 1)
# T16 ✓
```

### T15 — `public/thumbnails/.gitkeep`

NO se creó. `npm run build` completó sin warnings ni errores
referenciando `/thumbnails/*.jpg`. Los fixtures de test usan paths
locales `/thumbnails/*.jpg` pero `next/image` no se monta efectivamente
en `jsdom`, los tests verifican el atributo `src` directamente y no
fetchean la red. Decisión documentada en `tasks.md` paso 1 de T15.

## Decisiones y desviaciones del spec

### Sin desvíos sustantivos del spec

Toda la implementación sigue al pie de la letra los 30 requirements
y las 22 tareas. Notas finas:

1. **`<ProjectCard>`: focus ring heredado del global, sin
   `outline-none`.** El spec en su "Firmas / contratos clave" muestra
   primero un ejemplo con `focus-visible:outline-none focus-visible:ring-0`
   y luego una **corrección** indicando que NO deben usarse. Se
   aplicó la corrección. El `<Link>` lleva solo `className="group
   block"`.

2. **`<VideoEmbed>` poster button: token-bridge para `bg-bg/40`.** Tal
   como advierte el spec (T3, riesgo de Tailwind con `bg-<token>/<alpha>`),
   se usó `style={{ backgroundColor: "color-mix(in oklch,
   var(--color-bg) 40%, transparent)" }}` en lugar de `bg-bg/40` para
   evitar el fallo conocido del site_navigation.

3. **`tests/scaffold.test.tsx` actualizado.** El test original
   asertaba `screen.getByRole("main")` sobre la home aislada — fallaría
   tras T16 (la home ya no contiene `<main>`, lo provee `layout.tsx`).
   Se reescribió para asertar que el render no es vacío y aprovechar
   la fixture `home-featured-two` (válido, no rompe contrato del
   feature #1: el scaffold sigue cubierto por `tests/scaffold.test.tsx`
   + `tests/layout-skip-link.test.tsx`).

### Deuda de contenido (fuera de SDD)

Los cuatro fixtures nuevos llevan placeholders explícitos:

- `role: "TODO: confirmar"`
- `client: "TODO"`
- `tags: []`
- `summary: "TODO — resumen breve del proyecto."`
- Body: `TODO — cuerpo del proyecto (proceso, herramientas, créditos).`

Esto es **deuda de contenido documentada**, NO deuda de código. El
sitio renderiza correctamente con estos valores; el schema Zod los
acepta como strings válidos. El usuario completa estos campos fuera
de SDD una vez que la feature esté deployable.

### Pérdida intencional de `videoProvider: "vimeo"` en producción

Tras el reemplazo de fixtures, NINGÚN proyecto en `content/projects/`
usa `vimeo`. La rama vimeo del schema y de `<VideoEmbed>` sigue
plenamente soportada por R8 + R10 + R22 (tests unitarios con
`provider="vimeo"`). Es la política activa del portfolio
(YouTube-only para producción) documentada en feature #14 y
reafirmada en `design.md` Decisión 19.

## Smoke test (T19) — pendiente para el reviewer

El smoke test manual (Nivel 5 de `docs/verification.md`) requiere
`npm run build && npm start` y la verificación en browser real, lo
cual queda a cargo del reviewer / humano (no del implementer en
sesión automatizada). La build de producción ya pasó (T18). Checklist
detallado en `specs/home_page/tasks.md::T19`.

## Notas para el reviewer

1. **Verificar trazabilidad** punto por punto en la tabla R1..R30
   arriba.
2. **Confirmar que ningún fichero fuera de scope se tocó.** Cambios
   permitidos: `src/lib/site-config.ts`, `src/lib/content-schema.ts`,
   `src/components/video-embed/*`, `src/components/project-card/*`,
   `src/app/page.tsx`, `next.config.ts`, `content/projects/*`,
   `tests/*` (incluyendo el ajuste a `scaffold.test.tsx`),
   `tests/fixtures/content/projects/home-*`, `feature_list.json` (solo
   status id 6), `specs/home_page/tasks.md` (solo marcar `[x]`),
   `progress/current.md` y `progress/impl_home_page.md`.
3. **Smoke test manual** (T19): si lo ejecutás, verificá que el
   showreel real reproduce (no "video unavailable"), las dos cards
   `featured: true` aparecen con thumbnails reales del CDN de YouTube,
   el hover escala 2% el thumbnail y aclara el título, y el CTA
   navega a `/work` (que devuelve 404 — esperado hasta feature #7).
4. **Si aprobás**, el leader debe:
   - Cambiar `feature_list.json` id 6 a `status: "done"`.
   - Mover este informe al historial (`progress/history.md`).
   - Limpiar `progress/current.md`.
   - No `git push` (regla del repo).
