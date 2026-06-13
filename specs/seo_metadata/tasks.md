# Tasks — `seo_metadata`

> Orden estricto. Cada task es atómico y referencia los `R<n>` que cubre.
> El implementer marca `[x]` al completar y registra trazabilidad en
> `progress/impl_seo_metadata.md`.

## Fase 1 — Fundación: helper `seo.ts` y constantes

- [x] T1 — Crear `src/lib/seo.ts` con `SITE_URL`, `DEFAULT_OG_IMAGE`,
  `getCanonicalPath(input)`, `buildPersonJsonLd()` y
  `buildVideoObjectJsonLd(project)`. JSDoc breve en cada export
  explicando intención. Cubre: R9, R10, R11.

- [x] T2 — Crear `tests/seo-helper.test.ts` con los 6 casos de
  `getCanonicalPath` y un caso para `DEFAULT_OG_IMAGE` (verifica
  shape) y un caso para `buildPersonJsonLd()` (verifica `name`,
  `jobTitle`, `email`, `url`, `sameAs` derivados de SITE_CONFIG y
  SITE_URL). Cubre: R41 (+ smoke de R10, R11, R25).

## Fase 2 — Metadata global del layout

- [x] T3 — En `src/app/layout.tsx`, agregar `export const metadata: Metadata`
  (sin tocar el JSX) con: `metadataBase`, `title` (default + template),
  `description`, `openGraph` (type, siteName, locale, url, title,
  description, images), `twitter` (card, title, description, images),
  `alternates.canonical`, `robots`. Importar `SITE_URL` y
  `DEFAULT_OG_IMAGE` de `@/lib/seo`. Cubre: R1, R2, R3, R4, R5, R6.

- [x] T4 — Crear `tests/layout-metadata.test.ts` que importa `metadata`
  desde `@/app/layout` y verifica los 6 puntos enumerados en R32.
  Cubre: R32.

## Fase 3 — OG image asset

- [x] T5 — Crear `scripts/generate-og-default.mjs` que construye el
  PNG 1200×630 manualmente (signature + IHDR + IDAT comprimido con
  `zlib.deflateSync` + IEND, CRC32 propio). Patrón visual: fondo
  `#0B0B0F`, barra blanca `#FAFAFA` filas 280–350, cols 200–1000.
  El script DEBE ser idempotente y self-contained (sin imports
  externos a node:zlib, node:fs, node:buffer, node:path). Cubre: R8.

- [x] T6 — Ejecutar `node scripts/generate-og-default.mjs` para
  generar `public/og-default.png`. Verificar manualmente: archivo
  existe, tamaño ≤ 200 KB, abre como imagen 1200×630 en file
  explorer. Cubre: R7.

- [x] T7 — Crear `tests/og-image.test.ts` que lee el PNG y verifica
  signature, IHDR (ancho 1200, alto 630) y `fileSize ≤ 200 * 1024`.
  Cubre: R42.

## Fase 4 — Metadata de páginas estáticas

- [x] T8 — En `src/app/page.tsx`, agregar `export const metadata: Metadata`
  (o `generateMetadata`) con title="Inicio", description igual a R3,
  canonical "/", openGraph + twitter con `DEFAULT_OG_IMAGE`. Cubre: R12.

- [x] T9 — En `src/app/page.tsx`, agregar el `<script type="application/ld+json">`
  con `buildPersonJsonLd()` serializado vía
  `dangerouslySetInnerHTML`. Insertarlo como primer hijo del fragment
  retornado (antes del `<Container>` del hero). Cubre: R25.

- [x] T10 — Crear `tests/home-metadata.test.tsx` con dos `it`:
  (a) verifica `metadata.title`, `alternates.canonical`,
  `openGraph.images`;
  (b) renderiza `<HomePage />` con un fixture de proyectos y verifica
  presencia de `<script type="application/ld+json">` cuyo JSON
  parseado contiene `@type: "Person"`, `name: "Luciano Oliver"`, y
  los tres `sameAs`. Cubre: R33.

- [x] T11 — En `src/app/work/page.tsx`, agregar
  `export const metadata: Metadata` (const, NO función) con los
  campos de R13. Cubre: R13, R14.

- [x] T12 — Crear `tests/work-metadata.test.ts` con los assertions
  de R34. Cubre: R34.

## Fase 5 — Metadata de páginas dinámicas y existentes

- [x] T13 — En `src/app/work/[slug]/page.tsx`, ampliar
  `generateMetadata`: mantener `title` y `description` actuales
  (regla TODO heredada); agregar `alternates.canonical`,
  `openGraph.url`, `openGraph.type: "article"`, `openGraph.images`,
  `twitter.{card,title,description,images}`. Cubre: R17, R18.

- [x] T14 — En `src/app/work/[slug]/page.tsx`, agregar
  `<script type="application/ld+json">` con `buildVideoObjectJsonLd(project)`
  serializado. Insertar antes del `<ProjectDetail>` dentro del
  `<Container>` o como sibling del Container — decisión: como hijo
  directo del JSX retornado, antes del `<Container>` (evita afectar
  estilos). Cubre: R26, R27.

- [x] T15 — Crear `tests/project-detail-metadata.test.ts` con los
  assertions de R35 usando el fixture `detail-three`. Importar
  `generateMetadata` desde `@/app/work/[slug]/page` y `__resetProjectsCache`.
  Mockear `next/navigation.notFound` como en `project-detail-page.test.tsx`.
  Cubre: R35.

- [x] T16 — En `src/app/about/page.tsx`, ampliar `generateMetadata`
  para incluir `alternates.canonical`, `openGraph` (url, title,
  description, images), `twitter` (card, title, description, images).
  El `title` y `description` actuales NO cambian. Cubre: R15.

- [x] T17 — Crear `tests/about-metadata.test.ts` con los assertions
  de R36. Reusa el fixture path de `tests/about-page.test.tsx`. Cubre: R36.

- [x] T18 — En `src/app/contact/page.tsx`, ampliar `generateMetadata`
  para incluir `alternates.canonical`, `openGraph` (url, title,
  description, images), `twitter` (card, title, description, images).
  El `title` y `description` actuales NO cambian. Cubre: R16.

- [x] T19 — Crear `tests/contact-metadata.test.ts` con los assertions
  de R37. Cubre: R37.

## Fase 6 — Sitemap y robots

- [x] T20 — Crear `src/app/sitemap.ts` con la implementación del
  diseño (4 entradas estáticas + N dinámicas por proyecto). Cubre:
  R19, R20, R21, R22, R23.

- [x] T21 — Crear `tests/sitemap.test.ts` con dos `it`:
  (a) fixture `detail-three` (3 proyectos) → 7 entradas, verifica
  URLs y `changeFrequency`/`priority`;
  (b) fixture sin proyectos (crear `tests/fixtures/content/projects/empty/`
  vacío si no existe equivalente, o reusar `work-empty` si ya está vacío
  — verificar) → 4 entradas. Usar `setFixtureDir` + `__resetProjectsCache`.
  Cubre: R38, R39.

- [x] T22 — Crear `src/app/robots.ts` con la implementación del diseño.
  Cubre: R24.

- [x] T23 — Crear `tests/robots.test.ts` con los assertions de R40.
  Cubre: R40.

## Fase 7 — Verificación e integración

- [x] T24 — Ejecutar `./init.sh` localmente. Confirmar:
  - typecheck OK (`tsc --noEmit`);
  - lint OK (`next lint`);
  - tests verdes: baseline 148 + nuevos (rango esperado 160–166);
  - `npm run build` exit 0;
  - rutas en build muestran `/sitemap.xml` y `/robots.txt` (Next las
    genera desde los handlers TS).
  Cubre: R31.

- [x] T25 — Verificar manualmente que ningún test existente cambió
  de aserción. Diff de los archivos en `tests/` que NO sean nuevos
  debe ser vacío (los tests previos no se tocan). Cubre: R31.

- [x] T26 — Escribir trazabilidad completa en
  `progress/impl_seo_metadata.md` mapeando cada `R<n>` a su(s)
  test(s) concreto(s). Cubre: meta (proceso SDD).

- [x] T27 — Sanity check de "sin dependencias nuevas": `git diff
  package.json package-lock.json` debe estar vacío. Cubre: R28.

- [x] T28 — Sanity check de "sin tocar site-config ni content":
  `git status content/` vacío; `git diff src/lib/site-config.ts`
  vacío. Cubre: R29, R30.
