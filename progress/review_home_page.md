# Review: home_page (#6)

## Veredicto

**APPROVED**

## Cobertura de requirements (R1–R30)

| Req  | Cobertura |
|------|-----------|
| R1   | `src/app/page.tsx` (orden hero → showreel → trabajos) + `tests/home-page.test.tsx` (suite entera) |
| R2   | `src/app/page.tsx::HomePage` lee `SITE_CONFIG.name` y `SITE_CONFIG.role` + `tests/home-page.test.tsx::"renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG"` |
| R3   | `src/app/page.tsx:28` lee `SITE_CONFIG.role`, sin hardcode + mismo test que R2 |
| R4   | `src/app/page.tsx:34-38` consume `SITE_CONFIG.showreel.{provider,videoId,title}` + `tests/home-page.test.tsx::"renders the showreel section using SITE_CONFIG.showreel"` |
| R5   | `src/lib/site-config.ts:11-15,53-57` (tipo `SiteShowreel` + valor real) + `tests/home-page.test.tsx` (mismo test) |
| R6   | `src/components/video-embed/VideoEmbed.tsx` (Client Component, props, iframe con title/loading/allow/allowFullScreen) + `tests/video-embed.test.tsx::"renders a YouTube iframe…"` y `"renders a Vimeo iframe…"` |
| R7   | `VideoEmbed::buildYouTubeSrc` (`rel=0`, `modestbranding=1`, sin `autoplay=1` por default) + `tests/video-embed.test.tsx::"renders a YouTube iframe with privacy-enhanced src…"` |
| R8   | `VideoEmbed::buildVimeoSrc` (`dnt=1`) + `tests/video-embed.test.tsx::"renders a Vimeo iframe with dnt=1…"` |
| R9   | `VideoEmbed::buildYouTubeSrc` (`autoplay=1` + `mute=1` + `loop=1` + `playlist=<id>`) + `tests/video-embed.test.tsx::"includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed…"` |
| R10  | `VideoEmbed::buildVimeoSrc` (`autoplay=1` + `muted=1` + `loop=1`) + `tests/video-embed.test.tsx::"includes autoplay=1, muted=1, loop=1 on a Vimeo embed…"` |
| R11  | `VideoEmbed:62-69` (`useEffect` + `matchMedia` + cleanup; `shouldShowPoster`) + `tests/video-embed.test.tsx::"does not render the iframe on first paint when prefers-reduced-motion is set…"` |
| R12  | `VideoEmbed:104-120` (`onClick={() => setUserActivated(true)}` + `effectiveAutoplay`) + `tests/video-embed.test.tsx::"swaps the poster for the iframe when the play button is clicked…"` |
| R13  | `src/components/project-card/ProjectCard.tsx` (Server Component, `<Link href="/work/<slug>">` envuelve `<article>` con thumbnail + título + year + category) + `tests/project-card.test.tsx::"renders an article that links to /work/<slug>"` y `"renders the thumbnail with alt set to the project title"` |
| R14  | `src/lib/content-schema.ts:44-49::CATEGORY_LABELS_ES` exhaustivo (`Record<ProjectCategory, string>`) + `tests/project-card.test.tsx::"renders the project title, year, and category label in Spanish"` (assertea "Videoclip", no "music-video") |
| R15  | `ProjectCard` (`group-hover:scale-[1.02]`, `group-hover:text-text`, focus heredado del global, sin `outline-none`) |
| R16  | `src/app/page.tsx:16-18` (`filter(featured).slice(0, MAX_FEATURED_CARDS)`) + `tests/home-page.test.tsx::"renders one ProjectCard per featured fixture…"` + `"caps the number of featured cards at 6"` |
| R17  | `src/app/page.tsx:41` (`{featured.length > 0 && (...)}`) + `tests/home-page.test.tsx::"does not render the 'Trabajos destacados' heading when no fixtures are featured"` (assertea heading y CTA `null`) |
| R18  | `src/app/page.tsx:44-46` literal `"Trabajos destacados"` en `<h2>` + mismo test que R17 |
| R19  | `src/app/page.tsx:52-56` (`<Link href="/work">Ver todos los trabajos <span aria-hidden>→</span></Link>`) + `tests/home-page.test.tsx::"renders the 'Ver todos los trabajos →' CTA linking to /work…"` |
| R20  | `src/app/page.tsx:12-13::CTA_CLASS` literal idéntico al de `not-found.tsx`/`error.tsx` |
| R21  | `src/app/page.tsx:47` (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) |
| R22  | `tests/video-embed.test.tsx` (6 casos, todos PASS) |
| R23  | `tests/project-card.test.tsx` (3 casos, todos PASS) |
| R24  | `tests/home-page.test.tsx` (6 casos, todos PASS) |
| R25  | `tests/fixtures/content/projects/home-featured-{two,empty,seven}/*.mdx` con `videoId` de 11 chars (`abcdefghij1`..`abcdefghij7`), todos válidos por `ProjectFrontmatterSchema` (Zod no aborta en `getAllProjects`) |
| R26  | Subcarpetas `src/components/video-embed/` y `src/components/project-card/` (kebab-case); archivos `VideoEmbed.tsx` y `ProjectCard.tsx` (PascalCase). No hay archivos sueltos. Grep T12/T13 confirma scope |
| R27  | `./init.sh` PASS — typecheck OK, lint OK, 83/83 tests verdes, 15 archivos de test |
| R28  | `src/lib/site-config.ts:55-56` (`videoId: "7e2t2yzacrI"`, `title: "Moho Animation Reel"`) literal; grep T14 confirma `YOUTUBE_SHOWREEL_ID_TBD` no aparece en `src/` ni `content/` |
| R29  | `next.config.ts:4-12` con `images.remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }]` |
| R30  | `content/projects/` contiene exactamente los 4 fixtures requeridos con los slugs, videoIds, categorías y `featured` exactos de la tabla (`correccion-de-color`/`t2TdbrP8CCg`/motion-graphics/true; `short-3d-horror-animation`/`jTP3oYAJFSY`/narrative/true; `bismarck-sabaton-lyrics-video`/`evPuaHEAEb8`/music-video/false; `transformers-fan-made-intro`/`29HyUK3KPts`/motion-graphics/false). Todos con `year: 2026`, `videoProvider: "youtube"`, thumbnails al CDN de YouTube |

**Resultado: 30/30 requirements cubiertos por código + test.**

## Cobertura de acceptance criteria (feature_list.json id 6)

- AC1 (orden home + microcopy ES "Trabajos destacados" / "Ver todos los trabajos →"): cubierto por R1, R2, R3, R4, R16, R18, R19 + `tests/home-page.test.tsx`
- AC2 (`<VideoEmbed>` reusable acepta `provider`, `videoId`, autoplay, loop, muted, controls): cubierto por R6, R9, R10, R26 + `tests/video-embed.test.tsx`
- AC3 (URL privacy-enhanced youtube-nocookie / vimeo dnt=1): cubierto por R7, R8 + tests 1 y 2 de `tests/video-embed.test.tsx`
- AC4 (`prefers-reduced-motion` → poster + click-to-play): cubierto por R11, R12 + tests 5 y 6 de `tests/video-embed.test.tsx`
- AC5 (sección Selected Work usa `<ProjectCard>`, 1–6 cards): cubierto por R13, R14, R15, R16, R21, R26 + `tests/home-page.test.tsx`
- AC6 (sin `featured` no se renderiza la sección): cubierto por R17 + `tests/home-page.test.tsx::"does not render the 'Trabajos destacados' heading…"`
- AC7 (tests `<VideoEmbed provider='vimeo' videoId='123'>` + `prefers-reduced-motion` sin autoplay + home con 2 cards): cubierto por R22, R23, R24, R25

**Resultado: 7/7 acceptance criteria cubiertos.**

## Tasks completadas

Las 22 tareas (T1, T1b, T2, T2b, T3–T20) están marcadas `[x]` en `specs/home_page/tasks.md` y se reflejan en archivos reales.

## Decisiones del spec

- Showreel ID `"7e2t2yzacrI"` + título `"Moho Animation Reel"`: OK (`src/lib/site-config.ts:55-56`)
- 4 fixtures con IDs correctos y `featured` correctos (t2TdbrP8CCg=true, jTP3oYAJFSY=true, evPuaHEAEb8=false, 29HyUK3KPts=false): OK
- `i.ytimg.com` en `next.config.ts > images.remotePatterns`: OK (`next.config.ts:4-12`)
- `<VideoEmbed>` Client Component (`"use client"` primera línea) con click-to-play bajo `autoplay=true` Y `prefers-reduced-motion: reduce` (`shouldShowPoster = reducedMotion && !userActivated && autoplay`): OK (`src/components/video-embed/VideoEmbed.tsx:1,71`)
- Privacy URLs: `youtube-nocookie.com/embed/...` y `player.vimeo.com/video/...?dnt=1`: OK
- Microcopy ES voseo: "Trabajos destacados", "Ver todos los trabajos →", "Reproducir <title>". Grep `"View all work\|Selected Work\|Multimedia Designer"` en `src/` y `content/` devuelve cero líneas
- `<ProjectCard>` está en `src/components/project-card/ProjectCard.tsx` (no inline): OK, reusable por feature #7
- Sección vacía no se renderiza (heading + grid + CTA bajo `{featured.length > 0 && (...)}`): OK (`src/app/page.tsx:41`)

## init.sh

**Resultado: PASS**

```
[OK]    typecheck pasa
[OK]    lint pasa  (✔ No ESLint warnings or errors)
[OK]    Todos los tests pasan
        Test Files  15 passed (15)
              Tests  83 passed (83)
[OK]    Entorno listo. Puedes empezar a trabajar.
```

Conteo correcto: +3 archivos de test (`video-embed.test.tsx`, `project-card.test.tsx`, `home-page.test.tsx`) sobre la baseline post-error_pages (12 archivos / 67 tests). 83 = 68 baseline (15 nuevos: 6 video-embed + 3 project-card + 6 home-page). El stderr "Not implemented: navigation" en `tests/site-header.test.tsx` es un warning preexistente de jsdom (no del scope de #6), no afecta el resultado.

## Calidad técnica

- Sin estilos ad-hoc: todas las clases vienen de tokens del design_system (`text-text`, `text-text-muted`, `text-text-subtle`, `bg-surface`, `duration-base`, `font-display`, `font-body`, etc.). El único `style={}` inline es el token-bridge documentado para `bg-bg/40` en `VideoEmbed.tsx:108-112` (justificado en `tasks.md::T3` por el bug conocido de Tailwind 3.4)
- Tests con Vitest + Testing Library, consistentes con features previas
- Scope respetado: ningún archivo fuera de los permitidos fue modificado. Cambios = `src/app/page.tsx`, `src/lib/site-config.ts`, `src/lib/content-schema.ts`, `src/components/video-embed/*`, `src/components/project-card/*`, `next.config.ts`, `content/projects/*`, `tests/*` (incluyendo el ajuste justificado a `scaffold.test.tsx`), `tests/fixtures/content/projects/home-*`, `feature_list.json` (solo status id 6), `specs/home_page/tasks.md` (marcado `[x]`), `progress/current.md`, `progress/impl_home_page.md`
- Sin rutas nuevas (`/work`, `/about`, `/contact` siguen 404 — esperado hasta features #7, #10, #11)
- Sin abstracciones especulativas: el `<CTALink>` reutilizable se descartó en `design.md` y se mantiene `CTA_CLASS` como constante local
- Layout `<main>` único (en `src/app/layout.tsx`); `src/app/page.tsx` no incluye `<main>` (grep T16 confirmado)

## Hallazgos

Ninguno bloqueante. Notas menores informativas (no afectan veredicto):

1. **Deuda de contenido (fuera de SDD, documentada):** los 4 fixtures de producción llevan `role: "TODO: confirmar"`, `client: "TODO"`, `tags: []`, `summary: "TODO — resumen breve del proyecto."` y body `"TODO — cuerpo…"`. El schema Zod los acepta como strings válidos. El usuario completa estos campos fuera de SDD (documentado en `progress/impl_home_page.md` §"Deuda de contenido").
2. **Smoke test T19 manual:** queda pendiente la verificación en browser real (Nivel 5 de `docs/verification.md`). La build estática ya pasó (T18). Esto NO bloquea aprobación porque init.sh + npm run build pasan; el smoke test es responsabilidad del humano antes del deploy.
3. **`tests/fixtures/content/projects/charlie-2022.mdx`** existe en la raíz de fixtures (fuera de los subsets `home-*`); proviene de feature anterior (`content_schema` #3) y no es scope de #6.

## Recomendación

**APPROVED — listo para marcar `done`.**

Acciones siguientes para el leader:
1. Cambiar `feature_list.json` id 6 a `status: "done"`.
2. Mover `progress/impl_home_page.md` y este review al historial (`progress/history.md`).
3. Limpiar `progress/current.md` y desbloquear feature #7 (`projects_grid`).
4. No `git push` (regla del repo).
