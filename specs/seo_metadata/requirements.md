# Requirements — `seo_metadata`

> EARS estricto. Cada `R<n>` es verificable por al menos un test concreto.
> Esta feature SOLO agrega metadata, sitemap, robots, OG image y JSON-LD;
> nunca rompe los assertions de metadata existentes (#8 `/work/[slug]`,
> #10 `/about`, #11 `/contact`).

---

## R1 — `metadataBase` global

El sistema DEBE definir `metadata.metadataBase` en `src/app/layout.tsx`
como `new URL("https://lucianoliver.com")` para que Next 15 resuelva
todas las URLs relativas de `openGraph.images`, `twitter.images` y
`alternates.canonical` contra el host del sitio.

## R2 — Title template global

El sistema DEBE definir `metadata.title` en `src/app/layout.tsx` como un
objeto con la forma:

- `default: "Luciano Oliver — Diseñador Multimedia y Editor"`
- `template: "%s — Luciano Oliver"`

para que cada página devuelva solo el title de su segmento y Next
componga el title final.

## R3 — Description global

El sistema DEBE definir `metadata.description` en `src/app/layout.tsx`
con el valor literal `"Portfolio de Luciano Oliver — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`.

## R4 — Open Graph global

El sistema DEBE definir `metadata.openGraph` en `src/app/layout.tsx` con
los campos: `type: "website"`, `siteName: "Luciano Oliver"`,
`locale: "es_AR"`, `url: "/"`, `title: "Luciano Oliver — Diseñador Multimedia y Editor"`,
`description` igual a R3 e `images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "Luciano Oliver — Diseñador Multimedia y Editor" }]`.

## R5 — Twitter Card global

El sistema DEBE definir `metadata.twitter` en `src/app/layout.tsx` con
`card: "summary_large_image"`, `title` igual a R4, `description` igual a
R3 e `images: ["/og-default.png"]`.

## R6 — Canonical global

El sistema DEBE definir `metadata.alternates` en `src/app/layout.tsx`
con `canonical: "/"` (resuelto a `https://lucianoliver.com/` por R1) y
`robots: { index: true, follow: true }` a nivel de `metadata.robots`.

## R7 — OG image por defecto

El sistema DEBE servir un archivo PNG válido en
`public/og-default.png` de dimensiones 1200×630 píxeles, formato PNG
binario reconocible por validadores OG (signature `89 50 4E 47`), de
tamaño máximo 200 KB. El archivo NO DEBE ser un PNG transparente 1×1.

## R8 — Generación del PNG sin dependencias externas

CUANDO el implementer ejecute `tasks.md`, el sistema DEBE materializar
`public/og-default.png` usando exclusivamente APIs nativas de Node
(sin ImageMagick, sin Python, sin `@vercel/og`, sin librerías externas).
El método será un script Node de un solo uso (`scripts/generate-og-default.mjs`)
que produce un PNG sólido con texto incrustado mediante construcción manual
de los chunks PNG (IHDR + IDAT comprimido con `zlib` + IEND). El script
DEBE quedar versionado para regeneración futura.

## R9 — Helper `seo.ts`

El sistema DEBE exponer en `src/lib/seo.ts` una función
`getCanonicalPath(path: string): string` que normaliza el path
(elimina query params, asegura prefijo `/`, elimina trailing slash
excepto para `/`) y la devuelve como string relativo apto para
`alternates.canonical` (Next 15 lo resuelve contra `metadataBase`).

## R10 — Helper `getDefaultOgImage`

El sistema DEBE exponer en `src/lib/seo.ts` una constante
`DEFAULT_OG_IMAGE` igual a
`{ url: "/og-default.png", width: 1200, height: 630, alt: "Luciano Oliver — Diseñador Multimedia y Editor" }`
para que `generateMetadata` de las páginas la reuse sin duplicar el literal.

## R11 — Constante de URL base

El sistema DEBE exponer en `src/lib/seo.ts` una constante
`SITE_URL = "https://lucianoliver.com"` (string, sin trailing slash)
como single source of truth para `metadataBase`, `sitemap.ts` y
`robots.ts`. La constante NO DEBE introducirse en `src/lib/site-config.ts`
para preservar la inviolabilidad de ese módulo (R19 heredado de #11).

## R12 — Metadata de home

El sistema DEBE exportar `generateMetadata` (o `metadata` const) en
`src/app/page.tsx` con: `title: "Inicio"` (Next compone
`"Inicio — Luciano Oliver"` por R2), `description` igual a R3,
`alternates: { canonical: "/" }`, `openGraph: { url: "/", images: [DEFAULT_OG_IMAGE] }`
y `twitter: { images: ["/og-default.png"] }`.

## R13 — Metadata de `/work`

El sistema DEBE exportar una `metadata` const (o `generateMetadata`)
en `src/app/work/page.tsx` con: `title: "Trabajo"`,
`description: "Trabajos seleccionados de Luciano Oliver: publicidad, videoclips, narrativa y motion graphics."`,
`alternates: { canonical: "/work" }`,
`openGraph: { url: "/work", title: "Trabajo — Luciano Oliver", description: <misma de arriba>, images: [DEFAULT_OG_IMAGE] }`
y `twitter: { card: "summary_large_image", images: ["/og-default.png"] }`.

## R14 — Canonical de `/work` ignora `searchParams`

CUANDO el usuario navega a `/work?category=music-video`, el sistema
DEBE emitir `alternates.canonical = "/work"` (sin query string). El
canonical NO DEBE reflejar el filtro activo.

## R15 — Metadata de `/about`

El sistema DEBE ampliar `generateMetadata` en `src/app/about/page.tsx`
manteniendo el `title` ya existente (`"Sobre mí — <name>"`) y la
`description` existente (summary del MDX); DEBE agregar
`alternates: { canonical: "/about" }`,
`openGraph: { url: "/about", title: "Sobre mí — Luciano Oliver", description: <summary>, images: [DEFAULT_OG_IMAGE] }`
y `twitter: { card: "summary_large_image", images: ["/og-default.png"] }`.
Los tests existentes de `/about` DEBEN seguir verdes sin modificación.

## R16 — Metadata de `/contact`

El sistema DEBE ampliar `generateMetadata` en `src/app/contact/page.tsx`
manteniendo el `title` y `description` existentes; DEBE agregar
`alternates: { canonical: "/contact" }`,
`openGraph: { url: "/contact", title: "Contacto — Luciano Oliver", description: <existente>, images: [DEFAULT_OG_IMAGE] }`
y `twitter: { card: "summary_large_image", images: ["/og-default.png"] }`.
Los tests existentes de `/contact` DEBEN seguir verdes sin modificación.

## R17 — Metadata de `/work/[slug]` — ampliación sin regresión

El sistema DEBE ampliar `generateMetadata` en
`src/app/work/[slug]/page.tsx` agregando: `alternates: { canonical: "/work/${slug}" }`,
`openGraph.images: [DEFAULT_OG_IMAGE]`, `openGraph.url: "/work/${slug}"`,
`openGraph.type: "article"`, `twitter: { card: "summary_large_image", title: <project.title>, description: <existente>, images: ["/og-default.png"] }`.
El `title` y `description` actuales (`project.title` y `project.summary`
con regla TODO) DEBEN preservarse exactamente para no romper los
assertions de #8.

> **Nota — actualizado en #13 (`deploy_and_lighthouse`).** La "regla
> TODO" original de #8 (R15) devolvía `description: undefined` cuando
> `summary` empezaba con `"TODO"`. En #13 esa regla pasó a devolver
> un fallback sintético (`<title> — <categoría ES> de Luciano Oliver.`)
> para cumplir Lighthouse SEO ≥ 95. R17 hereda esa actualización: el
> `description` propagado a `openGraph` y `twitter` también usa el
> fallback sintético en lugar de quedar omitido.

## R18 — Metadata vacía sigue vacía

SI el slug solicitado a `generateMetadata` de `/work/[slug]` no
corresponde a ningún proyecto ENTONCES el sistema DEBE devolver el
objeto vacío `{}` (comportamiento heredado de #8 — sin agregar OG,
Twitter ni canonical).

## R19 — `sitemap.ts` existe

El sistema DEBE crear `src/app/sitemap.ts` que exporta `default`
`function sitemap(): MetadataRoute.Sitemap` (síncrono, sin
`async/await`) devolviendo un array de entradas.

## R20 — Páginas estáticas en sitemap

CUANDO Next ejecuta `sitemap()`, el sistema DEBE incluir exactamente
estas cuatro entradas estáticas con `url` absoluto usando `SITE_URL`:
`${SITE_URL}/`, `${SITE_URL}/work`, `${SITE_URL}/about`,
`${SITE_URL}/contact`. Cada entrada DEBE tener
`lastModified: <Date>` y `changeFrequency: "monthly"`. La home DEBE
tener `priority: 1.0`; `/work` `priority: 0.9`; `/about` y
`/contact` `priority: 0.7`.

## R21 — Proyectos en sitemap

CUANDO Next ejecuta `sitemap()`, el sistema DEBE incluir una entrada
adicional por cada proyecto devuelto por `getAllProjects()`, con
`url: ${SITE_URL}/work/${slug}`, `lastModified: <Date>`,
`changeFrequency: "yearly"`, `priority: 0.8`.

## R22 — Sitemap sin proyectos

SI `getAllProjects()` devuelve un array vacío ENTONCES `sitemap()`
DEBE devolver exactamente 4 entradas (solo las estáticas de R20).

## R23 — Sitemap con N proyectos

CUANDO `getAllProjects()` devuelve N proyectos, `sitemap()` DEBE
devolver exactamente `4 + N` entradas (estáticas + una por slug).

## R24 — `robots.ts` existe

El sistema DEBE crear `src/app/robots.ts` que exporta `default`
`function robots(): MetadataRoute.Robots` devolviendo un objeto
con: `rules: [{ userAgent: "*", allow: ["/"], disallow: [] }]` y
`sitemap: "${SITE_URL}/sitemap.xml"` y `host: SITE_URL`.

## R25 — JSON-LD `Person` en home

El sistema DEBE inyectar en `src/app/page.tsx` un elemento
`<script type="application/ld+json">` cuyo contenido sea el JSON
serializado de un objeto Schema.org `Person`:

```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Luciano Oliver",
  "jobTitle": "Diseñador Multimedia y Editor",
  "email": "mailto:hello@lucianoliver.com",
  "url": "https://lucianoliver.com",
  "sameAs": [
    "https://instagram.com/lucianoliver",
    "https://vimeo.com/lucianoliver",
    "https://linkedin.com/in/lucianoliver"
  ]
}
```

Los campos `name`, `jobTitle`, `email` y `sameAs[]` DEBEN derivarse de
`SITE_CONFIG` (no hardcoded). `url` DEBE derivarse de `SITE_URL`
(R11). El script DEBE inyectarse vía `dangerouslySetInnerHTML` con
`JSON.stringify` y NO DEBE alterar el render visual del page.

## R26 — JSON-LD `VideoObject` en `/work/[slug]`

El sistema DEBE inyectar en `src/app/work/[slug]/page.tsx` un
elemento `<script type="application/ld+json">` cuyo contenido sea
el JSON serializado de un objeto Schema.org `VideoObject` con los
campos: `@context: "https://schema.org"`, `@type: "VideoObject"`,
`name: <project.title>`, `description: <project.summary>` (o el
fallback sintético `` `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de Luciano Oliver.` ``
cuando `summary` empieza con `TODO` ignorando mayúsculas),
`thumbnailUrl: <project.thumbnail>` (prefijado con `SITE_URL` si
empieza por `/`), `uploadDate: "${project.year}-01-01"`,
`embedUrl: <URL privacy-enhanced del provider>` (YouTube:
`https://www.youtube-nocookie.com/embed/${videoId}`, Vimeo:
`https://player.vimeo.com/video/${videoId}?dnt=1`).

> **Actualizado en #13 (`deploy_and_lighthouse`).** La versión
> original de R26 omitía el campo `description` cuando `summary`
> empezaba con `TODO`. Para coherencia con la política nueva de
> "meta description siempre presente" (ver R15 actualizado de
> `project_detail_page`), el JSON-LD también lleva el fallback
> sintético en esa rama. El campo `description` ahora es siempre
> string no vacío en la salida de `buildVideoObjectJsonLd`.

## R27 — JSON-LD ausente cuando no hay video

SI el proyecto resuelto en `/work/[slug]` no tiene `videoId` válido
(no aplicable hoy porque el schema lo exige, pero blindaje contra
futuro) ENTONCES el sistema NO DEBE renderizar el script JSON-LD
`VideoObject`. En la práctica este branch nunca se activa con el
schema actual; el test cubre la presencia del script en el slug fixture
válido, no su ausencia.

## R28 — Sin dependencias nuevas

El sistema NO DEBE agregar dependencias en `package.json` para
implementar esta feature (sin `next-seo`, `next-sitemap`, `schema-dts`,
`@vercel/og`, `sharp`, `pngjs`, ni similares). Toda la implementación
DEBE usar APIs nativas de Next 15 (`Metadata`, `MetadataRoute.Sitemap`,
`MetadataRoute.Robots`) y de Node (`zlib`, `fs`, `Buffer`).

## R29 — Sin modificar `SITE_CONFIG`

El sistema NO DEBE modificar `src/lib/site-config.ts` en esta feature
(R19 heredado de #11). La URL base vive en `src/lib/seo.ts` (R11) como
deuda explícita; un retrofit futuro podrá consolidarla en
`site-config.ts` si se justifica.

## R30 — Sin modificar contenido

El sistema NO DEBE modificar archivos en `content/` (R28 heredado).
La metadata se deriva del frontmatter ya validado.

## R31 — Sin romper baseline de tests

CUANDO `./init.sh` ejecuta la suite completa, los 148 tests existentes
DEBEN seguir verdes. Los tests nuevos de esta feature aumentan el
total entre +12 y +18 (baseline objetivo: 160–166 tests verdes).

## R32 — Test: layout metadata

El sistema DEBE incluir un test en `tests/layout-metadata.test.ts` que
importa el `metadata` exportado por `src/app/layout.tsx` y assertea:
`metadataBase.href === "https://lucianoliver.com/"`,
`title.default` y `title.template` (R2),
`description` (R3), `openGraph.images[0].url === "/og-default.png"`
con width 1200 y height 630 (R4),
`twitter.card === "summary_large_image"` (R5),
`alternates.canonical === "/"` (R6).

## R33 — Test: home metadata + JSON-LD

El sistema DEBE incluir un test en `tests/home-metadata.test.tsx` que:
(a) importa el `metadata` o llama a `generateMetadata` de
`src/app/page.tsx` y verifica `title === "Inicio"`,
`alternates.canonical === "/"`, presencia de `openGraph.images`;
(b) renderiza `<HomePage />` (con fixture de proyectos) y verifica que
existe exactamente UN `<script type="application/ld+json">` cuyo
contenido parseado contiene `"@type": "Person"`, `"name": "Luciano Oliver"`
y los tres `sameAs`.

## R34 — Test: work metadata canonical

El sistema DEBE incluir un test en `tests/work-metadata.test.ts` que
importa el `metadata` (o llama a `generateMetadata`) exportado por
`src/app/work/page.tsx` y verifica:
`alternates.canonical === "/work"`, `title === "Trabajo"`,
`openGraph.images[0].url === "/og-default.png"`,
`twitter.card === "summary_large_image"`.

## R35 — Test: `/work/[slug]` metadata extendida

El sistema DEBE incluir tests en `tests/project-detail-metadata.test.ts`
(archivo nuevo, separado del test de #8 para no contaminar el baseline)
que verifican para un slug válido del fixture `detail-three`:
`alternates.canonical === "/work/delta-2025"`,
`openGraph.url === "/work/delta-2025"`,
`openGraph.type === "article"`,
`openGraph.images[0].url === "/og-default.png"`,
`twitter.card === "summary_large_image"`,
`twitter.title === "Delta 2025"`.

## R36 — Test: `/about` metadata extendida

El sistema DEBE incluir un test en `tests/about-metadata.test.ts` que
verifica `alternates.canonical === "/about"`,
`openGraph.images[0].url === "/og-default.png"`,
`twitter.card === "summary_large_image"`. Los tests existentes de
`/about` (R15) NO se modifican.

## R37 — Test: `/contact` metadata extendida

El sistema DEBE incluir un test en `tests/contact-metadata.test.ts`
que verifica `alternates.canonical === "/contact"`,
`openGraph.images[0].url === "/og-default.png"`,
`twitter.card === "summary_large_image"`. Los tests existentes de
`/contact` (R16) NO se modifican.

## R38 — Test: sitemap con N proyectos

El sistema DEBE incluir un test en `tests/sitemap.test.ts` que con un
fixture de N proyectos (usando `LUCIANO_CONTENT_DIR` apuntando a
`tests/fixtures/content/projects/detail-three` → 3 proyectos) verifica:
- `sitemap()` devuelve un array de longitud `4 + 3 = 7`;
- las primeras 4 entradas contienen exactamente los URLs
  `https://lucianoliver.com/`, `…/work`, `…/about`, `…/contact`;
- las 3 entradas dinámicas contienen `…/work/delta-2025`,
  `…/work/echo-2024`, `…/work/foxtrot-2023`;
- cada entrada dinámica tiene `changeFrequency: "yearly"` y `priority: 0.8`;
- las entradas estáticas tienen las prioridades de R20.

## R39 — Test: sitemap sin proyectos

El sistema DEBE incluir en `tests/sitemap.test.ts` un caso adicional
que con un fixture vacío (`tests/fixtures/content/projects/work-empty`
o equivalente con 0 archivos `.mdx`) verifica: `sitemap()` devuelve
exactamente 4 entradas (las estáticas de R20).

## R40 — Test: robots

El sistema DEBE incluir un test en `tests/robots.test.ts` que invoca
la función exportada por `src/app/robots.ts` y verifica:
`rules[0].userAgent === "*"`, `rules[0].allow === "/"` o `["/"]`,
`rules[0].disallow` está vacío o ausente,
`sitemap === "https://lucianoliver.com/sitemap.xml"`,
`host === "https://lucianoliver.com"`.

## R41 — Test: helper canonical

El sistema DEBE incluir un test en `tests/seo-helper.test.ts` que
verifica `getCanonicalPath("/work")  === "/work"`,
`getCanonicalPath("/work?category=foo") === "/work"`,
`getCanonicalPath("/work/")  === "/work"`,
`getCanonicalPath("/") === "/"`,
`getCanonicalPath("") === "/"`,
`getCanonicalPath("work") === "/work"`.

## R42 — Test: OG image válida

El sistema DEBE incluir un test en `tests/og-image.test.ts` que lee
`public/og-default.png` con `fs.readFileSync` y verifica:
- los primeros 8 bytes coinciden con la signature PNG
  `89 50 4E 47 0D 0A 1A 0A`;
- el ancho declarado en el chunk IHDR (bytes 16–19, big-endian) es 1200;
- la altura declarada en el chunk IHDR (bytes 20–23, big-endian) es 630;
- el tamaño total del archivo es ≤ 200 KB.
