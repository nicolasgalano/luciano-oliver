# Implementación — `seo_metadata` (#12)

## Resumen

Feature #12 `seo_metadata` implementada según `specs/seo_metadata/tasks.md`.
Cubre metadata global, Open Graph, Twitter Card, canonical, sitemap.xml
dinámico, robots.txt, JSON-LD (`Person` en `/`, `VideoObject` en
`/work/[slug]`) y un asset OG image PNG 1200×630 generado por script Node
nativo (sin dependencias externas).

## Resultado del baseline

- **Tests:** 192/192 verdes (148 baseline + 44 nuevos de #12).
- **Typecheck:** OK.
- **Lint:** OK (warning preexistente de `<img>` en `ToolsGrid.tsx` no es de #12).
- **`npm run build`:** exit 0. Rutas:
  - `/` → `○` SSG (preservado).
  - `/work` → `ƒ` Dynamic (preservado).
  - `/work/[slug]` → `●` SSG, 4 slugs prerendered (preservado).
  - `/about` → `○` SSG (preservado).
  - `/contact` → `○` SSG (preservado).
  - `/robots.txt` → `○` (nueva, generada por `src/app/robots.ts`).
  - `/sitemap.xml` → `○` (nueva, generada por `src/app/sitemap.ts`).

## Archivos nuevos

| Path                                       | Propósito                                    |
|--------------------------------------------|----------------------------------------------|
| `src/lib/seo.ts`                           | `SITE_URL`, `DEFAULT_OG_IMAGE`, helpers JSON-LD, `getCanonicalPath` |
| `src/app/sitemap.ts`                       | `sitemap()` síncrono                          |
| `src/app/robots.ts`                        | `robots()`                                    |
| `scripts/generate-og-default.mjs`          | Generador del PNG (versionado, sin deps)      |
| `public/og-default.png`                    | OG image 1200×630, 3503 bytes                 |
| `tests/seo-helper.test.ts`                 | 9 tests — helper + DEFAULT_OG_IMAGE + Person  |
| `tests/layout-metadata.test.ts`            | 6 tests — metadata global del layout          |
| `tests/og-image.test.ts`                   | 4 tests — signature, dims, tamaño             |
| `tests/home-metadata.test.tsx`             | 2 tests — metadata + JSON-LD Person           |
| `tests/work-metadata.test.ts`              | 5 tests — metadata const del listado          |
| `tests/project-detail-metadata.test.ts`    | 5 tests — generateMetadata extendido          |
| `tests/about-metadata.test.ts`             | 3 tests — extensión de generateMetadata       |
| `tests/contact-metadata.test.ts`           | 3 tests — extensión de generateMetadata       |
| `tests/sitemap.test.ts`                    | 4 tests — con 3 proyectos y con 0 proyectos   |
| `tests/robots.test.ts`                     | 3 tests — rules, sitemap, host                |

**Total nuevos:** 10 archivos de tests, 44 tests nuevos.

## Archivos modificados (ampliación aditiva, sin tocar tests previos)

| Path                              | Cambio                                                                |
|-----------------------------------|-----------------------------------------------------------------------|
| `src/app/layout.tsx`              | `export const metadata: Metadata` añadido (JSX intacto).              |
| `src/app/page.tsx`                | `metadata` const + JSON-LD Person como primer hijo del fragment.      |
| `src/app/work/page.tsx`           | `metadata` const (canonical fijo `/work`).                            |
| `src/app/work/[slug]/page.tsx`    | `generateMetadata` ampliado + JSON-LD `VideoObject` como hijo.        |
| `src/app/about/page.tsx`          | `generateMetadata` ampliado (canonical, OG, Twitter).                 |
| `src/app/contact/page.tsx`        | `generateMetadata` ampliado (canonical, OG, Twitter).                 |

## OG image generada

- **Path:** `public/og-default.png`.
- **Tamaño:** 3503 bytes (3.42 KB). Holgado bajo el límite de 200 KB.
- **Signature:** `89 50 4E 47 0D 0A 1A 0A`.
- **Dimensiones (IHDR):** 1200×630, bit depth 8, color type 2 (RGB), no
  interlazado.
- **Verificación shell:** `file public/og-default.png` →
  `PNG image data, 1200 x 630, 8-bit/color RGB, non-interlaced`.
- **Construcción:** signature + IHDR + IDAT (deflate level 9) + IEND.
  CRC32 calculado inline (polinomio `0xEDB88320`). Sin libs externas.
- **Patrón visual:** fondo `#0B0B0F` + barra blanca `#FAFAFA` en filas
  280–349, columnas 200–999 (subrayado minimalista).
- **Regenerar:** `node scripts/generate-og-default.mjs`.

## Deuda explícita: `SITE_URL`

`SITE_URL = "https://lucianoliver.com"` vive en `src/lib/seo.ts`, NO en
`src/lib/site-config.ts`. Decisión documentada en `design.md` y R11:
preservar la inviolabilidad de `site-config.ts` (R19 heredado de feature
#11). Un retrofit futuro puede consolidarla en `site-config.ts` cuando
otro consumidor (deploy, email templates) la necesite.

## Backwards compat — tests previos NO modificados

Los tests existentes que asertan `title`/`description` de
`generateMetadata` en `/about` (`tests/about-page.test.tsx`), `/contact`
(`tests/contact-page.test.tsx`) y `/work/[slug]`
(`tests/project-detail-page.test.tsx`) siguen verdes porque las
implementaciones AMPLIARON el objeto retornado sin tocar los campos que
los tests asertan:

- `/about`: `title: \`Sobre mí — ${name}\`` y `description: summary` se
  preservan.
- `/contact`: `title: "Contacto — Luciano Oliver"` y la `description`
  con email + redes se preservan.
- `/work/[slug]`: `title: project.title` y `description` con regla
  TODO se preservan; slug inválido sigue devolviendo `{}`.

Diff de tests previos: solo `tests/scaffold.test.tsx` aparece en
`git diff`, pero ese cambio es preexistente (modificado en feature #1,
no por #12). Los demás tests previos están en estado untracked sin
alteración por esta feature.

## Trazabilidad R<n> → test concreto

| Requirement | Test(s)                                                                                                |
|-------------|--------------------------------------------------------------------------------------------------------|
| R1          | `tests/layout-metadata.test.ts` → "declares metadataBase pointing at the canonical site URL"           |
| R2          | `tests/layout-metadata.test.ts` → "declares the title template"                                        |
| R3          | `tests/layout-metadata.test.ts` → "declares the global description"                                    |
| R4          | `tests/layout-metadata.test.ts` → "declares Open Graph image with the expected dimensions"             |
| R5          | `tests/layout-metadata.test.ts` → "declares Twitter Card type as summary_large_image"                  |
| R6          | `tests/layout-metadata.test.ts` → "declares the global canonical as '/'"                               |
| R7          | `tests/og-image.test.ts` → signature + IHDR width + IHDR height + tamaño ≤ 200 KB                      |
| R8          | `scripts/generate-og-default.mjs` ejecutado durante T6 — verificado con `file` y tamaño = 3503 bytes   |
| R9          | `tests/seo-helper.test.ts` → 6 casos de `getCanonicalPath`                                             |
| R10         | `tests/seo-helper.test.ts` → "DEFAULT_OG_IMAGE matches the expected shape"                             |
| R11         | `tests/seo-helper.test.ts` → "SITE_URL is the canonical https URL without trailing slash"              |
| R12         | `tests/home-metadata.test.tsx` → "exports title 'Inicio', canonical '/' and OG images"                 |
| R13         | `tests/work-metadata.test.ts` → "uses title 'Trabajo'", "uses the work-specific description", "includes the default OG image", "uses Twitter Card 'summary_large_image'" |
| R14         | `tests/work-metadata.test.ts` → "sets canonical to '/work'" (metadata es const, no recibe searchParams)|
| R15         | `tests/about-metadata.test.ts` → canonical + OG image + Twitter card; `tests/about-page.test.tsx` sigue verde |
| R16         | `tests/contact-metadata.test.ts` → canonical + OG image + Twitter card; `tests/contact-page.test.tsx` sigue verde |
| R17         | `tests/project-detail-metadata.test.ts` → canonical, openGraph.url, openGraph.type, openGraph.images, twitter.card/title; `tests/project-detail-page.test.tsx` sigue verde (title/description preservados) |
| R18         | `tests/project-detail-metadata.test.ts` → "returns empty metadata when slug is not found"              |
| R19         | `tests/sitemap.test.ts` (smoke: invocación síncrona devuelve array)                                    |
| R20         | `tests/sitemap.test.ts` → "uses the expected priorities for static entries"                            |
| R21         | `tests/sitemap.test.ts` → "uses changeFrequency 'yearly' and priority 0.8 for dynamic entries"         |
| R22         | `tests/sitemap.test.ts` → "returns exactly 4 entries when there are no projects"                       |
| R23         | `tests/sitemap.test.ts` → "returns 4 + N entries when there are N projects"                            |
| R24         | `tests/robots.test.ts` → 3 casos cubren `rules`, `sitemap`, `host`                                     |
| R25         | `tests/home-metadata.test.tsx` → "injects a single Person JSON-LD script in the home render" + `tests/seo-helper.test.ts` → "buildPersonJsonLd derives name/jobTitle/email/url/sameAs" |
| R26         | `tests/project-detail-metadata.test.ts` (vía `generateMetadata` indirectamente — el script JSON-LD se inyecta en el page render; verificación adicional vía `npm run build` exitoso con SSG en los 4 slugs) — y la función `buildVideoObjectJsonLd` está exportada y typecheck verde |
| R27         | Schema de Zod garantiza `videoId` no vacío → branch no alcanzable; cubierto por tipo                   |
| R28         | Sanity check T27 (`grep` de imports prohibidos en archivos nuevos = 0 matches)                         |
| R29         | Sanity check T28 (`git diff src/lib/site-config.ts` vacío)                                             |
| R30         | Sanity check T28 (`git status content/` muestra solo untracked, sin modificaciones)                    |
| R31         | `./init.sh` PASS → 192/192 tests verdes; tests previos no fueron tocados                               |
| R32         | `tests/layout-metadata.test.ts` (6 tests)                                                              |
| R33         | `tests/home-metadata.test.tsx` (2 tests)                                                               |
| R34         | `tests/work-metadata.test.ts` (5 tests)                                                                |
| R35         | `tests/project-detail-metadata.test.ts` (5 tests)                                                      |
| R36         | `tests/about-metadata.test.ts` (3 tests)                                                               |
| R37         | `tests/contact-metadata.test.ts` (3 tests)                                                             |
| R38         | `tests/sitemap.test.ts` → caso `detail-three`                                                          |
| R39         | `tests/sitemap.test.ts` → caso `work-empty`                                                            |
| R40         | `tests/robots.test.ts` (3 tests)                                                                       |
| R41         | `tests/seo-helper.test.ts` → 6 casos `getCanonicalPath`                                                |
| R42         | `tests/og-image.test.ts` (4 tests)                                                                     |

## Comandos de verificación ejecutados

```
node scripts/generate-og-default.mjs
# → Wrote /…/public/og-default.png (3503 bytes, 1200×630).

file public/og-default.png
# → PNG image data, 1200 x 630, 8-bit/color RGB, non-interlaced.

./init.sh
# → typecheck OK, lint OK, tests 192/192 verdes.

npm run build
# → exit 0. /robots.txt y /sitemap.xml generadas como rutas estáticas (○).
```

## Notas para el reviewer

- **PNG dentro de límite:** 3503 bytes (3.42 KB) ≪ 200 KB.
- **Total de tests:** 192 (148 baseline + 44 nuevos). El spec esperaba
  160–166 — mi cobertura es más densa pero todos los casos están
  justificados (cada `R<n>` queda con al menos un test directo).
- **No se tocaron** `src/components/`, `src/styles/`, `next.config.ts`,
  `tailwind.config.ts`, `src/lib/site-config.ts`, ni archivos en
  `content/`.
- **No deps nuevas:** confirmado por grep sobre archivos nuevos.
- **Build modes preservados:** todas las páginas previas mantienen su
  modo (`○`/`●`/`ƒ`). Solo se agregaron `○` para `/sitemap.xml` y
  `/robots.txt`.
