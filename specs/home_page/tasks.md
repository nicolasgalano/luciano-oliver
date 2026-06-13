# home_page — Tasks

> Checklist ejecutable. El `implementer` marca `[x]` al cierre de cada
> task. El `reviewer` rechaza si quedan `[ ]` sin justificación o si
> falta cobertura de algún `R<n>` declarado en
> `requirements.md`. Cada task referencia los `R<n>` que cubre.
>
> Orden recomendado: capa de dominio (config + schema) → componentes
> reutilizables → página → fixtures + tests → smoke + cierre. No
> empezar la página hasta tener los componentes y la config listos
> (typecheck guía el orden).

---

## Capa de dominio (config + labels)

- [x] **T1 — Extender `src/lib/site-config.ts` con el campo
  `showreel` (valores reales).** Añadir el tipo `SiteShowreel = {
  readonly provider: "youtube" | "vimeo"; readonly videoId: string;
  readonly title: string }`; sumar `readonly showreel: SiteShowreel`
  al tipo `SiteConfig`; en la constante `SITE_CONFIG`, añadir el
  campo con los valores reales confirmados por el usuario en sesión
  2026-06-05:
  ```ts
  showreel: {
    provider: "youtube",
    videoId: "7e2t2yzacrI",          // "Moho Animation Reel"
    title: "Moho Animation Reel",
  },
  ```
  Mantener `as const`. NO modificar campos existentes (`name`,
  `role`, `email`, `social`, `nav`). Verificar
  `grep -rn "YOUTUBE_SHOWREEL_ID_TBD" src/` devuelve **cero
  líneas** (el placeholder solo vive en el spec como convención
  documentada para futuras rotaciones, NO en `src/`). Cubre: **R4,
  R5, R28**.

- [x] **T1b — Extender `next.config.ts` con
  `images.remotePatterns` para `i.ytimg.com`.** Reemplazar el
  contenido actual (que es `const nextConfig: NextConfig = {};`)
  por:
  ```ts
  import type { NextConfig } from "next";

  const nextConfig: NextConfig = {
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "i.ytimg.com",
          pathname: "/vi/**",
        },
      ],
    },
  };

  export default nextConfig;
  ```
  Necesario para que `next/image` cargue las thumbnails de YouTube
  CDN (`https://i.ytimg.com/vi/<videoId>/hqdefault.jpg`) que usan
  los cuatro fixtures de producción (T2b). Sin esta config el
  build/runtime falla con `Invalid src prop ... hostname
  "i.ytimg.com" is not configured`. Cubre: **R29**.

- [x] **T2 — Añadir `CATEGORY_LABELS_ES` en
  `src/lib/content-schema.ts`.** Inmediatamente después de
  `export type ProjectVideoProvider`, agregar:
  ```ts
  export const CATEGORY_LABELS_ES: Record<ProjectCategory, string> = {
    "commercial":       "Publicidad",
    "music-video":      "Videoclip",
    "narrative":        "Narrativa",
    "motion-graphics":  "Motion graphics",
  };
  ```
  El tipo `Record<ProjectCategory, string>` debe hacer que
  `npm run typecheck` falle si una categoría del enum no tiene
  label. NO tocar `ProjectFrontmatterSchema` ni el resto del módulo.
  Cubre: **R14**.

- [x] **T2b — Reemplazar los 4 fixtures de producción en
  `content/projects/` por los 4 videos YouTube reales del canal del
  usuario.**

  **Paso 1: borrar los cuatro `.mdx` actuales:**
  - `content/projects/luminor-ad.mdx`
  - `content/projects/nocturne-mv.mdx`
  - `content/projects/silent-room.mdx`
  - `content/projects/kinetic-glyphs.mdx`

  **Paso 2: crear los cuatro nuevos `.mdx`** (forma completa en
  `design.md` §"Fixtures de producción — reemplazo"; resumen
  obligatorio aquí):

  | Archivo                                                | slug                             | videoId       | title                                              | category          | featured |
  |--------------------------------------------------------|----------------------------------|---------------|----------------------------------------------------|-------------------|----------|
  | `content/projects/correccion-de-color.mdx`             | `correccion-de-color`            | `t2TdbrP8CCg` | `Corrección de Color (Color Correction)`           | `motion-graphics` | `true`   |
  | `content/projects/short-3d-horror-animation.mdx`       | `short-3d-horror-animation`      | `jTP3oYAJFSY` | `Short 3D Horror Animation`                        | `narrative`       | `true`   |
  | `content/projects/bismarck-sabaton-lyrics-video.mdx`   | `bismarck-sabaton-lyrics-video`  | `evPuaHEAEb8` | `Bismarck - Sabaton (Short Fan-made Lyrics Video)` | `music-video`     | `false`  |
  | `content/projects/transformers-fan-made-intro.mdx`     | `transformers-fan-made-intro`    | `29HyUK3KPts` | `Transformers - Fan-made Intro`                    | `motion-graphics` | `false`  |

  Para los cuatro, en frontmatter:
  - `year: 2026`
  - `videoProvider: "youtube"`
  - `thumbnail: "https://i.ytimg.com/vi/<videoId>/hqdefault.jpg"` (con el videoId correspondiente)
  - `role: "TODO: confirmar"`
  - `client: "TODO"`
  - `tags: []`
  - `summary: "TODO — resumen breve del proyecto."`

  Body de cada `.mdx`: línea única `TODO — cuerpo del proyecto
  (proceso, herramientas, créditos).`. El usuario completará
  `role`, `client`, `summary`, `tags` y el body fuera de SDD.

  **Paso 3 — verificación:**
  - `ls content/projects/` debe devolver exactamente cuatro
    archivos (los cuatro nuevos).
  - `getAllProjects()` debe retornar exactamente cuatro
    proyectos sin errores de Zod.
  - Tras T1b y T2b, `npm run build` debe construir las thumbnails
    (next/image las fetcha del CDN de YouTube) sin errores.

  **Justificación de la categoría `motion-graphics` para
  "Corrección de Color"** (documentada también en `design.md`
  Decisión 19): la pieza es post-producción/finishing (color
  grading), no advertising contratado por cliente. `commercial`
  implica "anuncio para cliente" (uso previo en `luminor-ad`).
  `motion-graphics` es el bucket más cercano a craft audiovisual
  en el enum actual. Si en feature #9 se añade un slot
  `color-grading` / `finishing`, el fixture se reasigna.

  Cubre: **R29 (consumo del CDN), R30**.

---

## Componentes reutilizables

- [x] **T3 — Crear `src/components/video-embed/VideoEmbed.tsx`
  (Client Component).** Primera línea: `"use client";`. Implementar
  según `design.md` §"Firmas / contratos clave":
  - Props tipadas (`provider`, `videoId`, `title`, `thumbnail?`,
    `aspectRatio?`, `autoplay?`, `loop?`, `muted?`, `controls?`).
  - Helpers `buildYouTubeSrc` y `buildVimeoSrc` con
    `URLSearchParams`: YouTube añade `rel=0`, `modestbranding=1`,
    y condicionalmente `autoplay=1`, `mute=1`, `loop=1 +
    playlist=<id>`, `controls=0`; Vimeo añade `dnt=1`, y
    condicionalmente `autoplay=1`, `muted=1`, `loop=1`,
    `controls=0`.
  - Estado `reducedMotion` (default `false`) actualizado en
    `useEffect` vía `window.matchMedia("(prefers-reduced-motion:
    reduce)")` con suscripción `addEventListener("change", …)` y
    cleanup.
  - Estado `userActivated` para el swap poster→iframe.
  - `shouldShowPoster = reducedMotion && !userActivated && autoplay`.
  - Wrapper `relative w-full overflow-hidden rounded-md` con un
    hijo spacer `<div className="aspect-[16/9]" />` y el contenido
    (iframe o poster) en `absolute inset-0 h-full w-full`.
  - Iframe con `title`, `loading="lazy"`, `allow="accelerometer;
    autoplay; clipboard-write; encrypted-media; gyroscope;
    picture-in-picture; web-share"`, `allowFullScreen`,
    `className="absolute inset-0 h-full w-full border-0"`.
  - Poster: si `thumbnail` está presente, `<Image src={thumbnail}
    alt="" fill sizes="100vw" className="object-cover" />`; sobre
    eso, `<button type="button" aria-label={Reproducir ${title}}
    onClick={() => setUserActivated(true)}>` con un glyph `▶`
    en `font-display text-4xl md:text-5xl` y `aria-hidden="true"`.
  Cubre: **R6, R7, R8, R9, R10, R11, R12, R26**.

  **Fallback de Tailwind `bg-bg/40` / `bg-bg/30`:** si las clases
  no se resuelven en CSS (mismo bug verificado en site_navigation,
  ver `progress/impl_site_navigation.md` "Decisión 3"), reemplazar
  por `style={{ backgroundColor: "color-mix(in oklch,
  var(--color-bg) 40%, transparent)" }}` con comentario
  `/* token-bridge: Tailwind 3.4 no resuelve bg-<token>/<alpha> con
  var(--token); ver site_navigation T7 */`.

- [x] **T4 — Crear `src/components/project-card/ProjectCard.tsx`
  (Server Component).** Sin `"use client"`. Implementar según
  `design.md`:
  - Props `{ project: Project }` (tipo importado de
    `@/lib/content`).
  - `<Link href={/work/${slug}} className="group block"
    data-testid={project-card-${slug}}>` que envuelve un
    `<article>`.
  - **Importante:** NO incluir clases `focus-visible:outline-none`
    ni `focus-visible:ring-0` en el `<Link>`. Dejar que herede el
    `:focus-visible` global del design_system.
  - Thumbnail: `<div className="relative aspect-[16/9]
    overflow-hidden rounded-sm bg-surface">` con `<Image
    src={thumbnail} alt={title} fill sizes="(min-width:1024px)
    33vw, (min-width:768px) 50vw, 100vw"
    className="object-cover transition-transform duration-base
    ease-out group-hover:scale-[1.02]" />`.
  - Metadata: `<div className="flex flex-col gap-1">` con `<h3
    className="font-display text-lg font-medium text-text-muted
    transition-colors duration-base ease-out
    group-hover:text-text">{title}</h3>` y `<p className="font-body
    text-xs uppercase tracking-wide
    text-text-subtle">{year} <span aria-hidden="true">·</span>
    {CATEGORY_LABELS_ES[category]}</p>`.
  Cubre: **R13, R14, R15, R26**.

---

## Página

- [x] **T5 — Reescribir `src/app/page.tsx`.** Reemplazar el stub
  actual (`<main><h1>Luciano Oliver</h1></main>`) por la home real:
  - Imports: `Link` (next/link), `Container`, `Stack`,
    `ProjectCard`, `VideoEmbed`, `getAllProjects`, `SITE_CONFIG`.
  - Constantes locales: `const MAX_FEATURED_CARDS = 6;` y
    `const CTA_CLASS = "inline-flex items-center gap-2 text-base
    md:text-lg font-medium text-text transition-colors
    duration-base ease-out hover:text-accent
    focus-visible:text-accent";`.
  - Default export `HomePage` (Server Component) que:
    1. Llama `getAllProjects().filter(p => p.featured).slice(0,
       MAX_FEATURED_CARDS)` y guarda en `featured`.
    2. Retorna un Fragment con tres `<Container>`:
       - Hero: `<Container size="default" as="section"
         className="mt-12 md:mt-16">` con `<Stack direction="column"
         gap="3" align="start">` que contiene `<h1>{SITE_CONFIG.name}</h1>`
         (`font-display text-5xl md:text-6xl font-semibold
         tracking-tight text-text`) y `<p>{SITE_CONFIG.role}</p>`
         (`font-body text-base md:text-lg font-medium
         text-text-muted`).
       - Showreel: `<Container size="wide" as="section"
         className="mt-16 md:mt-20">` con `<VideoEmbed
         provider={SITE_CONFIG.showreel.provider}
         videoId={SITE_CONFIG.showreel.videoId}
         title={SITE_CONFIG.showreel.title} />`.
       - Selected work (condicional): `{featured.length > 0 && (
         <Container size="default" as="section" className="mt-20
         md:mt-24"> … </Container> )}` con `<h2>Trabajos
         destacados</h2>` (`font-display text-3xl md:text-4xl
         font-medium tracking-tight text-text`), el grid `<div
         className="grid grid-cols-1 gap-6 md:grid-cols-2
         lg:grid-cols-3 md:gap-8">` con `<ProjectCard>` por cada
         featured, y el CTA `<div className="mt-4"><Link
         href="/work" className={CTA_CLASS}>Ver todos los trabajos
         <span aria-hidden="true">→</span></Link></div>`.
  - NO incluir `<main>` adicional (el layout ya lo provee).
  - NO exportar `metadata` (feature #12 lo añadirá).
  Cubre: **R1, R2, R3, R4, R16, R17, R18, R19, R20, R21**.

---

## Fixtures de test

- [x] **T6 — Crear subset
  `tests/fixtures/content/projects/home-featured-two/`.** Dos
  archivos `.mdx` válidos con `featured: true`:
  - `alpha-2024.mdx`: `slug: "alpha-2024"`, `year: 2024`,
    `category: "music-video"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij1"`, `thumbnail: "/thumbnails/alpha.jpg"`,
    `tags: ["test"]`, `featured: true`, `summary: "Alpha fixture for
    home featured-two."`, body breve.
  - `bravo-2024.mdx`: `slug: "bravo-2024"`, `year: 2024`,
    `category: "commercial"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij2"`, `thumbnail: "/thumbnails/bravo.jpg"`,
    `tags: ["test"]`, `featured: true`, `summary: "Bravo fixture for
    home featured-two."`, body breve.
  Verificar que ambos pasen `ProjectFrontmatterSchema` (correr
  `npm run typecheck` o un script ad-hoc de validación). Cubre:
  **R25** (validez del fixture set), apoyo a **R16, R24**.

- [x] **T7 — Crear subset
  `tests/fixtures/content/projects/home-featured-empty/`.** Un
  único archivo `solo-2023.mdx` con `featured: false` y todos los
  demás campos válidos. Cubre: **R25**, apoyo a **R17, R24**.

- [x] **T8 — Crear subset
  `tests/fixtures/content/projects/home-featured-seven/`.** Siete
  archivos `.mdx`, todos con `featured: true`, slugs únicos
  (`one-2024`, `two-2024`, `three-2024`, `four-2023`, `five-2023`,
  `six-2022`, `seven-2022`), `videoId` únicos de 11 chars válidos
  (`abcdefghij1` … `abcdefghij7`), todos con `videoProvider:
  "youtube"`. Cubre: **R25**, apoyo a **R16, R24**.

---

## Tests automáticos

- [x] **T9 — Crear `tests/video-embed.test.tsx`.** Estructura:
  `describe("VideoEmbed", …)` con `beforeEach` que mockea
  `window.matchMedia` y `afterEach` que ejecuta `cleanup()` +
  `vi.restoreAllMocks()`. Tests:
  1. `it("renders a YouTube iframe with privacy-enhanced src for the given videoId")` —
     render con `provider="youtube" videoId="abc123" title="Test"`;
     `const src = container.querySelector("iframe")!.getAttribute("src")!`;
     `expect(src).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abc123\?/)`;
     `expect(src).toContain("rel=0")`; `expect(src).toContain("modestbranding=1")`;
     `expect(src).not.toContain("autoplay=1")`. Cubre: **R6, R7**.
  2. `it("renders a Vimeo iframe with dnt=1 for the given videoId")` —
     render con `provider="vimeo" videoId="123456" title="Test"`;
     `expect(src).toMatch(/^https:\/\/player\.vimeo\.com\/video\/123456\?/)`;
     `expect(src).toContain("dnt=1")`;
     `expect(src).not.toContain("autoplay=1")`. Cubre: **R6, R8**.
  3. `it("includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed when autoplay+loop+muted are set")` —
     render con `provider="youtube" videoId="xyz789" autoplay loop muted title="T"`
     y mock de `matchMedia` con `matches: false`;
     `expect(src).toContain("autoplay=1")`; `expect(src).toContain("mute=1")`;
     `expect(src).toContain("loop=1")`; `expect(src).toContain("playlist=xyz789")`.
     Cubre: **R9**.
  4. `it("includes autoplay=1, muted=1, loop=1 on a Vimeo embed when autoplay+loop+muted are set")` —
     análogo con `provider="vimeo"`. Cubre: **R10**.
  5. `it("does not render the iframe on first paint when prefers-reduced-motion is set, shows a play button instead")` —
     mock de `matchMedia` con `matches: true` para
     `prefers-reduced-motion`; render con `autoplay`, `title="Showreel"`;
     `expect(container.querySelector("iframe")).toBeNull()`;
     `expect(screen.getByRole("button", { name: /reproducir showreel/i })).toBeInTheDocument()`.
     Cubre: **R11**.
  6. `it("swaps the poster for the iframe when the play button is clicked under prefers-reduced-motion")` —
     mismo setup; `fireEvent.click(screen.getByRole("button", { name:
     /reproducir/i }))`; assertea `container.querySelector("iframe")` no
     null y que su `src` contiene `autoplay=1` (porque `autoplay` era true).
     Cubre: **R12**.

- [x] **T10 — Crear `tests/project-card.test.tsx`.** `describe(…)`
  con `afterEach(cleanup)`. Definir un fixture inline `PROJECT:
  Project` (ver `design.md` §"Patrón de los tests"). Tests:
  1. `it("renders an article that links to /work/<slug>")` —
     `expect(screen.getByRole("link")).toHaveAttribute("href",
     "/work/alpha-2024")`. Cubre: **R13**.
  2. `it("renders the thumbnail with alt set to the project title")` —
     `expect(screen.getByRole("img", { name: /alpha 2024/i }))
     .toBeInTheDocument()` (o `getByAltText("Alpha 2024")`). Cubre:
     **R13**.
  3. `it("renders the project title, year, and category label in Spanish")` —
     assertea `getByRole("heading", { level: 3 }).textContent === "Alpha 2024"`,
     y que el container `textContent` contiene `"2024"` y
     `"Videoclip"` (label ES de `music-video`). Cubre: **R13, R14**.

- [x] **T11 — Crear `tests/home-page.test.tsx`.** `describe(…)` con
  un helper `setFixtureDir(path: string)` que setea
  `process.env.LUCIANO_CONTENT_DIR` y llama `__resetProjectsCache()`
  (importado de `@/lib/content`). `beforeEach`: mockea
  `window.matchMedia` con `matches: false` (para que `<VideoEmbed>`
  monte el iframe sin poster). `afterEach`: `cleanup()` +
  `vi.restoreAllMocks()` + `__resetProjectsCache()` + restaurar
  `delete process.env.LUCIANO_CONTENT_DIR`. Tests:
  1. `it("renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG")` —
     `setFixtureDir("tests/fixtures/content/projects/home-featured-two")`;
     render `<HomePage />` (default export); assertea
     `getByRole("heading", { level: 1 }).textContent === "Luciano Oliver"`
     y que el body contenga el string `SITE_CONFIG.role`. Cubre:
     **R2, R3**.
  2. `it("renders the showreel section using SITE_CONFIG.showreel")` —
     mismo fixture; assertea que existe un `<iframe>` cuyo `src`
     contenga `SITE_CONFIG.showreel.videoId` (es decir,
     `"YOUTUBE_SHOWREEL_ID_TBD"` mientras el placeholder no se
     reemplace) y que el dominio sea `youtube-nocookie.com`. Cubre:
     **R4, R5**.
  3. `it("renders one ProjectCard per featured fixture when two fixtures are featured")` —
     fixture `home-featured-two`; assertea
     `queryAllByTestId(/^project-card-/).length === 2` y que los
     slugs presentes son `alpha-2024` y `bravo-2024`. Cubre: **R16**.
  4. `it("does not render the 'Trabajos destacados' heading when no fixtures are featured")` —
     `setFixtureDir("tests/fixtures/content/projects/home-featured-empty")`;
     `expect(screen.queryByRole("heading", { level: 2, name:
     /trabajos destacados/i })).toBeNull()` y
     `expect(screen.queryByRole("link", { name: /ver todos los
     trabajos/i })).toBeNull()`. Cubre: **R17, R18**.
  5. `it("renders the 'Ver todos los trabajos →' CTA linking to /work when there is at least one featured project")` —
     fixture `home-featured-two`; assertea
     `screen.getByRole("link", { name: /ver todos los trabajos/i })
     .toHaveAttribute("href", "/work")`. Cubre: **R19, R20**.
  6. `it("caps the number of featured cards at 6")` —
     `setFixtureDir("tests/fixtures/content/projects/home-featured-seven")`;
     assertea `queryAllByTestId(/^project-card-/).length === 6`.
     Cubre: **R16**.

  Cubre suite entera: **R22 (via T9), R23 (via T10), R24**.

---

## Verificaciones de invariantes (greps y typecheck)

- [x] **T12 — Verificar que `<VideoEmbed>` solo se importa desde
  `src/app/page.tsx` en esta feature.** Correr `grep -rn
  "VideoEmbed" src/` y confirmar que aparece únicamente en
  `src/components/video-embed/VideoEmbed.tsx` (definición) y
  `src/app/page.tsx` (consumo). El uso futuro en
  `src/app/work/[slug]/page.tsx` ocurre en feature #8. Cubre:
  **R26** (estructural).

- [x] **T13 — Verificar que `<ProjectCard>` solo se importa desde
  `src/app/page.tsx` en esta feature.** Mismo patrón con grep.
  El uso futuro en `src/app/work/page.tsx` ocurre en feature #7.
  Cubre: **R26** (estructural).

- [x] **T14 — Confirmar que el placeholder
  `YOUTUBE_SHOWREEL_ID_TBD` NO aparece en `src/` ni en
  `content/`.** `grep -rn "YOUTUBE_SHOWREEL_ID_TBD" src/ content/`
  debe devolver **cero líneas**. El placeholder solo vive como
  convención documentada en `specs/home_page/{requirements,design}.md`
  para futuras rotaciones del showreel. El valor canónico en
  `src/lib/site-config.ts` es el ID real `"7e2t2yzacrI"`. Cubre:
  **R5, R28**.

- [x] **T15 — Crear `public/thumbnails/.gitkeep` solo si lo
  exigen los fixtures de TEST.** Tras T2b, los fixtures de
  PRODUCCIÓN ya no referencian `/thumbnails/*.jpg` (usan
  `https://i.ytimg.com/...`), así que la carpeta no es estrictamente
  necesaria para `npm run build`. PERO los fixtures de TEST creados
  en T6/T7/T8 todavía referencian paths locales `/thumbnails/*.jpg`
  para evitar fetch a red en los tests unitarios. Como next/image
  no se monta efectivamente en jsdom (los tests verifican el atributo
  `src` literal del `<img>`), `/thumbnails/*.jpg` inexistente NO
  rompe los tests.

  **Acción concreta:**
  1. Si tras T2b–T11 `npm run build` PASA sin warnings de
     `/thumbnails/*.jpg` 404, **omitir** crear `public/thumbnails/`
     (los warnings podrían aparecer si `npm run build` decide
     ejecutar tests fixtures por error de configuración, lo cual
     no debería).
  2. Si aparecen warnings o errores referenciando
     `/thumbnails/*.jpg` que rompan el build, crear
     `public/thumbnails/.gitkeep` como mitigación.

  Documentar la decisión efectiva en `progress/impl_home_page.md`.
  Cubre: **R27** (no rompe el build).

- [x] **T16 — Confirmar que `src/app/page.tsx` NO incluye
  `<main>`.** El layout global ya provee el `<main id="main">`. Un
  `<main>` adicional rompería la regla "un solo landmark `main` por
  documento" (WCAG / HTML5). Grep `grep "<main" src/app/page.tsx`
  debe devolver cero líneas. Cubre: **R1** (no contradice
  layout-skip-link).

---

## Verificación final

- [x] **T17 — Ejecutar `./init.sh` y confirmar PASS.** Typecheck
  cero errores, lint cero warnings, todos los tests verdes
  (incluidos los tres nuevos archivos: `video-embed.test.tsx`,
  `project-card.test.tsx`, `home-page.test.tsx`). El número total
  de tests debe crecer respecto a la baseline (post-error_pages =
  67 tests / 12 archivos según `progress/impl_error_pages.md`). Si
  falla cualquier paso, ANOTAR en `progress/impl_home_page.md` y
  parar con status `blocked`. Cubre: **R27**.

- [x] **T18 — Ejecutar `npm run build` y confirmar exit 0.** El
  build debe completarse sin errores ni warnings. `/` debe
  prerenderizarse como ruta estática. Cubre: **R27** (Nivel 4 de
  `docs/verification.md`).

- [x] **T19 — Smoke test manual (Nivel 5).** Ejecutar `npm run
  build && npm start`, abrir `http://localhost:3000/` y verificar
  con checklist en `progress/impl_home_page.md`:
  - Header arriba (sticky), logo "Luciano Oliver" izquierda, nav
    "Trabajo/Sobre mí/Contacto" derecha. Active link none
    (estamos en `/`).
  - Hero: `<h1>` "Luciano Oliver" en grande, debajo subtítulo
    "Diseñador Multimedia y Editor" en gris muted.
  - Showreel: iframe `youtube-nocookie.com/embed/7e2t2yzacrI?...`
    visible y reproducible (video "Moho Animation Reel" real, debe
    mostrar el poster de YouTube y permitir play sin errores).
  - Sección "Trabajos destacados": heading `<h2>`, debajo
    exactamente 2 cards (los `featured: true` tras T2b:
    `correccion-de-color` y `short-3d-horror-animation`). Las cards
    muestran thumbnail del CDN de YouTube (`i.ytimg.com/vi/<id>/hqdefault.jpg`
    cargado via `next/image`), título, `"2026 · Motion graphics"`
    y `"2026 · Narrativa"` respectivamente.
  - Hover sobre card: thumbnail escala 2% y título cambia a
    blanco.
  - CTA "Ver todos los trabajos →" al pie de la sección, click
    navega a `/work` (que renderiza 404 — esperado hasta feature
    #7).
  - Footer abajo: mailto + redes + año actual.
  - Resize a < 768px: cards apiladas (1 columna). Resize a md:
    2 columnas. Resize a lg: 3 columnas.
  - Tab desde top: foco visible (anillo amber 2px) en skip link →
    logo → nav links → cards → CTA → footer. Sin trampas.
  - Con DevTools → Rendering → Emulate CSS media feature
    `prefers-reduced-motion: reduce` activado: refrescar `/`. El
    showreel del home NO autoplay (autoplay está false por
    default; el iframe se monta normalmente con `src` que NO
    incluye `autoplay=1`). Para verificar el path de poster +
    click-to-play, el reviewer puede usar la página de detalle del
    proyecto en una iteración futura, o invocar `<VideoEmbed
    autoplay … />` desde una página de prueba temporal y luego
    descartarla.
  - Console del browser: sin errores ni warnings. Las thumbnails
    de `i.ytimg.com` deben resolver 200 OK (verificar en DevTools
    → Network). El showreel real debe cargar sin "video
    unavailable".

  Documentar todo lo anterior con captures o checklist en
  `progress/impl_home_page.md` §"Smoke test".

- [x] **T20 — Documentar trazabilidad en
  `progress/impl_home_page.md`.** Crear el archivo con secciones
  estándar (Estado / Archivos creados o modificados / Trazabilidad
  R<n> → archivo o test / Decisiones y desvíos / Smoke test /
  Pendiente para el reviewer). La tabla de trazabilidad debe
  mapear los **30 requirements** (R1–R30) a archivo y/o test
  concreto. Mantener nota explícita sobre:
  - Showreel real instalado: `videoId: "7e2t2yzacrI"`, título
    `"Moho Animation Reel"` (no hay deuda pendiente para el
    showreel).
  - `next.config.ts` extendido con `i.ytimg.com` en
    `images.remotePatterns` (T1b).
  - Los 4 fixtures de producción fueron reemplazados (T2b);
    NO queda ningún `videoProvider: "vimeo"` en `content/projects/`.
  - **Deuda de contenido (fuera de SDD):** los cuatro fixtures
    nuevos tienen `role: "TODO: confirmar"`, `client: "TODO"`,
    `summary: "TODO — resumen breve del proyecto."`, `tags: []`
    y body `"TODO — cuerpo del proyecto ..."`. El usuario
    completará estos campos fuera de SDD una vez que la feature
    esté implementada y deployable.
  - El patrón `YOUTUBE_SHOWREEL_ID_TBD` queda solo como
    convención documentada en el spec para futuras rotaciones
    del showreel; T14 verifica que NO aparezca literalmente en
    `src/` ni en `content/`.
  Cubre: **R27** (verificación documental).

---

## Cobertura R<n> ↔ Task

| R       | Cubierto por          |
|---------|-----------------------|
| R1      | T5, T11, T16          |
| R2, R3  | T5, T11               |
| R4      | T1, T5, T11           |
| R5      | T1, T11, T14          |
| R6      | T3, T9                |
| R7      | T3, T9                |
| R8      | T3, T9                |
| R9      | T3, T9                |
| R10     | T3, T9                |
| R11     | T3, T9                |
| R12     | T3, T9                |
| R13     | T4, T10               |
| R14     | T2, T4, T10           |
| R15     | T4, T19 (manual)      |
| R16     | T5, T8, T11           |
| R17     | T5, T7, T11           |
| R18     | T5, T11               |
| R19     | T5, T11               |
| R20     | T5, T11               |
| R21     | T5, T19 (manual)      |
| R22     | T9                    |
| R23     | T10                   |
| R24     | T11                   |
| R25     | T6, T7, T8            |
| R26     | T3, T4, T12, T13      |
| R27     | T15, T17, T18, T20    |
| R28     | T1, T14, T19          |
| R29     | T1b, T2b, T18, T19    |
| R30     | T2b, T19, T20         |
