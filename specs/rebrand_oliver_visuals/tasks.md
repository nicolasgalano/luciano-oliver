# Tasks — `rebrand_oliver_visuals`

> Orden recomendado: primero la fuente de verdad (`SITE_CONFIG`), después
> `seo.ts` (helper compartido), después metadata por página (top-down:
> layout → home → work → about → contact → project detail), después
> tests. Cada task lista los `R<n>` que cubre.

## Capa de datos / dominio

- [x] T1 — Actualizar `src/lib/site-config.ts`:
  - Cambiar `name: "Luciano Oliver"` → `name: "Oliver Visuals"`.
  - Agregar campo `founderName: "Luciano Oliver"` al objeto literal.
  - Agregar `readonly founderName: string` al type `SiteConfig`.
  - Mantener `role`, `email`, `social`, `nav`, `showreel` sin cambio.
  - Cubre: R1, R2, R3, R4.

- [x] T2 — Actualizar `src/lib/seo.ts`:
  - **Cambiar `SITE_URL`** de `"https://lucianoliver.com"` a `"https://olivervisuals.com.ar"` (sin trailing slash). Esto propaga el nuevo dominio a `metadataBase`, `sitemap.ts`, `robots.ts`, `buildOrganizationJsonLd`, `buildVideoObjectJsonLd.thumbnailUrl` sin tocar esos archivos.
  - Cambiar `DEFAULT_OG_IMAGE.alt` a `"Oliver Visuals — Diseñador Multimedia y Editor"`.
  - **Eliminar** `export type PersonJsonLd` y `export function buildPersonJsonLd`.
  - **Agregar** `export type OrganizationJsonLd` con la shape de Decisión 2 de `design.md`.
  - **Agregar** `export function buildOrganizationJsonLd(): OrganizationJsonLd` con la implementación de Decisión 2.
  - En `buildVideoObjectJsonLd`: cambiar el literal hardcoded `"Luciano Oliver"` del fallback sintético por interpolación `${SITE_CONFIG.founderName}`. El resultado final (`"... de Luciano Oliver."`) es idéntico textualmente.
  - Cubre: R11, R12, R12a, R19, R20, R34.

## Metadata global y por página

- [x] T3 — Actualizar `src/app/layout.tsx`:
  - `DEFAULT_TITLE = "Oliver Visuals — Diseñador Multimedia y Editor"`.
  - `DEFAULT_DESCRIPTION = "Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`.
  - `metadata.title.template = "%s — Oliver Visuals"`.
  - `metadata.openGraph.siteName = "Oliver Visuals"`.
  - `metadata.openGraph.title = DEFAULT_TITLE` (queda derivado, sin literal nuevo si ya era así).
  - `metadata.twitter.title = DEFAULT_TITLE`.
  - Cubre: R5, R6, R7, R8, R9, R10.

- [x] T4 — Actualizar `src/app/page.tsx` (home):
  - Reemplazar import de `buildPersonJsonLd` por `buildOrganizationJsonLd`.
  - Reemplazar la llamada `const personJsonLd = buildPersonJsonLd()` por `const orgJsonLd = buildOrganizationJsonLd()`.
  - Pasar `orgJsonLd` a `JSON.stringify` en el `<script type="application/ld+json">`.
  - Renombrar `HOME_DESCRIPTION` al nuevo string: `"Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`.
  - `metadata.openGraph.title = "Inicio — Oliver Visuals"`.
  - `metadata.twitter.title = "Inicio — Oliver Visuals"`.
  - `metadata.description` deriva de `HOME_DESCRIPTION` (sin cambio estructural).
  - Cubre: R13, R14, R15, R16, R17, R18, R25, R26.

- [x] T5 — Actualizar `src/app/work/page.tsx`:
  - `WORK_DESCRIPTION = "Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics."`.
  - `metadata.openGraph.title = "Trabajo — Oliver Visuals"`.
  - `metadata.twitter.title = "Trabajo — Oliver Visuals"`.
  - `metadata.title = "Trabajo"` (sin cambio).
  - Cubre: R27, R28.

- [x] T6 — Actualizar `src/app/about/page.tsx` (`generateMetadata`):
  - `title = "Sobre Luciano Oliver"` (en lugar de `` `Sobre mí — ${name}` ``).
  - `openGraph.title = "Sobre Luciano Oliver — Oliver Visuals"` (literal completo; no se compone con template).
  - `twitter.title = "Sobre Luciano Oliver — Oliver Visuals"`.
  - El resto (`description`, `canonical`, `images`) sin cambio.
  - El componente `<AboutPage>` (render) no se toca: `<h1>` sigue derivando del frontmatter (`{name}` = `"Luciano Oliver"`).
  - Cubre: R29, R30, R36.

- [x] T7 — Actualizar `src/app/contact/page.tsx` (`generateMetadata`):
  - `title = "Contacto — Oliver Visuals"`.
  - `openGraph.title = "Contacto — Oliver Visuals"`.
  - `twitter.title = "Contacto — Oliver Visuals"`.
  - `description` queda igual (no menciona ni a la marca ni a la persona).
  - Cubre: R31, R32.

- [x] T8 — Actualizar `src/app/work/[slug]/page.tsx`:
  - En la rama del fallback sintético de `generateMetadata` (cuando `summary` empieza con `"todo"`), cambiar el literal `"Luciano Oliver"` por `${SITE_CONFIG.founderName}` (importar `SITE_CONFIG` desde `@/lib/site-config`). El string final no cambia.
  - Cubre: R33.

## Verificación negativa (no debe cambiar)

- [x] T9 — Confirmar que NO se modifican estos archivos:
  - `content/projects/*.mdx` (los 4 archivos de producción).
  - `content/about.mdx` (frontmatter `name`, `photoAlt` preservados).
  - `tests/fixtures/content/about.mdx`, `tests/fixtures/content/about-empty-arrays.mdx`.
  - `src/app/icon.svg`, `public/og-default.png`.
  - `src/lib/site-config.ts` línea `email: "hello@lucianoliver.com"` (deuda explícita, R12b).
  - `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx` línea `metadataBase: new URL(SITE_URL)` (todos derivan de `SITE_URL`; el cambio de dominio se propaga vía T2).
  - `src/components/site-header/SiteHeader.tsx` (código), `src/components/site-footer/SiteFooter.tsx` (código).
  - `README.md` (no menciona `lucianoliver.com`).
  - `progress/lighthouse-results.json` (auditoría local, no afectada por el dominio; re-correr es opcional vía T25).
  - Cubre: R12b, R35, R37, R38.

## Tests

- [x] T10 — Actualizar `tests/site-config.test.ts`:
  - Mantener `"exports a non-empty name and role"`.
  - Agregar `it("exports founderName 'Luciano Oliver'", () => { expect(SITE_CONFIG.founderName).toBe("Luciano Oliver"); })`.
  - (Opcional) Agregar un test que valide el nuevo `name`: `expect(SITE_CONFIG.name).toBe("Oliver Visuals")`. Recomendado para anclar R1.
  - Cubre: R1, R3.

- [x] T11 — Actualizar `tests/home-page.test.tsx`:
  - El test `"renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG"` ahora debe asertar que el `<h1>` muestra `"Oliver Visuals"` (porque viene de `SITE_CONFIG.name`).
  - Renombrar a `"renders the hero with the brand name and the role from SITE_CONFIG"`.
  - Cambiar `expect(h1.textContent).toBe("Luciano Oliver")` → `expect(h1.textContent).toBe("Oliver Visuals")` (o `expect(h1.textContent).toBe(SITE_CONFIG.name)` para que sea robusto a futuras renombradas).
  - El resto del test (showreel, featured cards, CTA) no se toca.
  - Cubre: R1 (indirecto), R21 (indirecto via SITE_CONFIG).

- [x] T12 — Actualizar `tests/layout-metadata.test.ts`:
  - `"declares the title template (R2)"`: actualizar `title.default` a `"Oliver Visuals — Diseñador Multimedia y Editor"` y `title.template` a `"%s — Oliver Visuals"`.
  - `"declares the global description (R3)"`: actualizar al nuevo literal.
  - Agregar test: `"declares openGraph.siteName as 'Oliver Visuals'"`. `expect(metadata.openGraph?.siteName).toBe("Oliver Visuals")`.
  - Cubre: R5, R6, R7, R8.

- [x] T13 — Reescribir `tests/home-metadata.test.tsx`:
  - El test `"injects a single Person JSON-LD ..."` se reescribe como `"injects a single Organization JSON-LD with Luciano as founder"`:
    - `expect(parsed["@type"]).toBe("Organization")`.
    - `expect(parsed.name).toBe("Oliver Visuals")`.
    - `expect(parsed.url).toBe("https://olivervisuals.com.ar")` (o equivalente derivado de `SITE_URL`; preferir `expect(parsed.url).toBe(SITE_URL)` para que el test no se acople al literal del dominio).
    - `expect(parsed.sameAs).toEqual([SITE_CONFIG.social.instagram.url, SITE_CONFIG.social.vimeo.url, SITE_CONFIG.social.linkedin.url])`.
    - `expect(parsed.founder["@type"]).toBe("Person")`.
    - `expect(parsed.founder.name).toBe("Luciano Oliver")`.
    - `expect(parsed.founder.jobTitle).toBe(SITE_CONFIG.role)` o el literal `"Diseñador Multimedia y Editor"`.
    - `expect(parsed.founder.email).toBe(`mailto:${SITE_CONFIG.email}`)`.
  - El primer test del archivo (`"exports title 'Inicio', canonical '/' and OG images"`) puede mantenerse o ampliarse para asertar `metadata.openGraph?.title === "Inicio — Oliver Visuals"`.
  - Cubre: R13, R14, R15, R16, R17, R18.

- [x] T14 — Actualizar `tests/seo-helper.test.ts`:
  - En `describe("DEFAULT_OG_IMAGE")`, cambiar `alt: "Luciano Oliver — Diseñador Multimedia y Editor"` → `alt: "Oliver Visuals — Diseñador Multimedia y Editor"`.
  - Eliminar `describe("buildPersonJsonLd")` por completo.
  - Agregar `describe("buildOrganizationJsonLd")` con un único test que aserta:
    - `@context`, `@type: "Organization"`, `name === SITE_CONFIG.name`, `url === SITE_URL`.
    - `sameAs` igual a `[instagram, vimeo, linkedin]` en ese orden.
    - `founder["@type"] === "Person"`, `founder.name === SITE_CONFIG.founderName`, `founder.jobTitle === SITE_CONFIG.role`, `founder.email === `mailto:${SITE_CONFIG.email}``.
  - `describe("SITE_URL")` queda intacto.
  - Cubre: R11, R19.

- [x] T15 — Actualizar `tests/work-metadata.test.ts`:
  - `"uses the work-specific description (R13)"`: actualizar al nuevo literal `"Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics."`.
  - Agregar (opcional, recomendado): `expect(metadata.openGraph?.title).toBe("Trabajo — Oliver Visuals")` y equivalente para Twitter, para anclar R27.
  - Cubre: R27, R28.

- [x] T16 — Actualizar `tests/contact-page.test.tsx`:
  - `"generateMetadata returns title 'Contacto — Luciano Oliver' ..."`: renombrar a `"generateMetadata returns title 'Contacto — Oliver Visuals' ..."` y cambiar el `expect(metadata.title).toBe("Contacto — Luciano Oliver")` → `expect(metadata.title).toBe("Contacto — Oliver Visuals")`. El resto del aserto (description contiene email + instagram) queda intacto.
  - Cubre: R31, R32.

- [x] T17 — Actualizar `tests/about-page.test.tsx`:
  - El test `"generateMetadata returns title with 'Sobre mí' and description ..."`: cambiar las dos aserciones del título. Ahora `metadata.title === "Sobre Luciano Oliver"` (string completo, sin sufijo). El test puede reescribirse a `expect(metadata.title).toBe("Sobre Luciano Oliver")` y el chequeo de description queda intacto.
  - **PRESERVAR sin cambio** los siguientes tests (validan a la persona):
    - `"renders h1 with the author name"` → h1 es `"Luciano Oliver"`.
    - `"renders the author photo with a non-empty alt attribute"` → alt es `"Luciano Oliver, diseñador multimedia y editor"`.
  - Cubre: R29, R30, R36, R40.

- [x] T18 — Verificar `tests/project-detail-page.test.tsx`:
  - El test del fallback sintético (`"...synthetic description fallback when summary starts with TODO"`) sigue asertando `"Lima 2026 — Narrativa de Luciano Oliver."`. **No se modifica**. (R33 garantiza que el string final no cambia; T8 cambió solo la derivación interna).
  - Cubre: R33, R40.

- [x] T19 — Verificar `tests/site-header.test.tsx` y `tests/site-footer.test.tsx`:
  - Si no hay literales `"Luciano Oliver"` hardcoded (deberían pasar todos por `SITE_CONFIG.name`), **no se modifican**. Tras T1, `SITE_CONFIG.name` vale `"Oliver Visuals"` y los asertos pasan automáticamente.
  - Si en algún test se descubre un literal hardcoded `"Luciano Oliver"` durante el grep final → reemplazarlo por `"Oliver Visuals"` o por `SITE_CONFIG.name`.
  - Cubre: R21, R22, R23, R24.

- [x] T20 — Verificar `tests/about-content.test.ts`:
  - **No se modifica**. Los asertos sobre el frontmatter `name: "Luciano Oliver"` y `role: "Diseñador Multimedia y Editor"` son sobre la persona y se preservan.
  - Cubre: R35, R40.

## Tests afectados por el cambio de dominio

- [x] T20a — Actualizar `tests/layout-metadata.test.ts`:
  - El test `"declares metadataBase pointing at the canonical site URL (R1)"`: cambiar `expect(metadata.metadataBase?.href).toBe("https://lucianoliver.com/")` → `expect(metadata.metadataBase?.href).toBe("https://olivervisuals.com.ar/")` (preservar el trailing slash; `URL.href` lo agrega automáticamente).
  - El resto del archivo no se toca por dominio (los otros literales son del rebrand textual, ya cubiertos en T12).
  - Cubre: R12, R12a, R42.

- [x] T20b — Actualizar `tests/seo-helper.test.ts`:
  - En `describe("SITE_URL")`: cambiar `expect(SITE_URL).toBe("https://lucianoliver.com")` → `expect(SITE_URL).toBe("https://olivervisuals.com.ar")`. La aserción `expect(SITE_URL.endsWith("/")).toBe(false)` queda igual (el valor nuevo tampoco termina en barra).
  - Cubre: R12, R42.

- [x] T20c — Actualizar `tests/sitemap.test.ts`:
  - Reemplazar todas las apariciones del prefijo literal `https://lucianoliver.com` por `https://olivervisuals.com.ar`. Conteo aproximado: 13 hits, distribuidos en dos describe blocks (`detail-three` con 4 estáticas + 3 dinámicas; y un block que itera `entries[i].url`; más `work-empty` con 4 estáticas).
  - Recomendación: hacerlo con `Edit` + `replace_all`, no con `sed`, para que el reviewer pueda auditar el diff. Verificar `grep -n "lucianoliver.com" tests/sitemap.test.ts` después: debe devolver 0 hits.
  - El resto del archivo (priorities, changeFrequency, longitudes) queda intacto.
  - Cubre: R12, R42.

- [x] T20d — Actualizar `tests/robots.test.ts`:
  - Cambiar `expect(data.sitemap).toBe("https://lucianoliver.com/sitemap.xml")` → `expect(data.sitemap).toBe("https://olivervisuals.com.ar/sitemap.xml")`.
  - Cambiar `expect(data.host).toBe("https://lucianoliver.com")` → `expect(data.host).toBe("https://olivervisuals.com.ar")`.
  - El resto del archivo (rules, allow, disallow) queda intacto.
  - Cubre: R12, R42.

## Cierre

- [x] T21 — Ejecutar grep final de auditoría:
  - `grep -rn '"Luciano Oliver"' src/ tests/` → cada hit debe estar justificado (persona en /about, fallback sintético, o test que valida persona). Comparar la lista resultante contra la sección "Trazabilidad de tests existentes" de `design.md`.
  - `grep -rn '"Oliver Visuals"' src/ tests/` → confirmar que aparece en los lugares esperados (layout, page, work, about, contact, seo-helper test, layout-metadata test, home-metadata test, contact-page test, site-config test).
  - `grep -rn 'lucianoliver.com' src/ tests/` → el ÚNICO hit aceptable es el de `SITE_CONFIG.email` (`"hello@lucianoliver.com"`) en `src/lib/site-config.ts` y cualquier test que lo aserte vía `SITE_CONFIG.email`. Cualquier otro hit es un bug (R12b, R42).
  - `grep -rn 'olivervisuals.com.ar' src/ tests/` → confirmar que aparece en `src/lib/seo.ts` (constante `SITE_URL`) y en los cuatro tests actualizados (T20a–T20d).
  - Cubre: regla anti-omisión (Decisión 16, Decisión 18).

- [x] T22 — Ejecutar `./init.sh`:
  - Typecheck OK (el typecheck atrapa imports huérfanos de `buildPersonJsonLd`).
  - Lint OK.
  - Build OK.
  - Tests: todos verdes (objetivo: ≥ 209/209, con +1 o +2 tests nuevos por T10/T12/T14).
  - Cubre: R41.

- [x] T23 — Actualizar `progress/impl_rebrand_oliver_visuals.md` con el mapa de trazabilidad final:
  - Una línea por `R<n>` → `tests/<archivo>::it("...")`.
  - Listar los conteos `before/after` (líneas de literales `"Luciano Oliver"` antes/después en src/ y tests/).
  - Listar los conteos `before/after` de `lucianoliver.com` (debe pasar de N>1 a exactamente los hits del email).
  - Cubre: regla SDD de trazabilidad documentada (docs/specs.md).

- [ ] T25 — (OPCIONAL) Re-correr `node scripts/lighthouse-audit.mjs`:
  - `npm run build && npm start &` en background; `node scripts/lighthouse-audit.mjs`; matar el server.
  - Verificar que los thresholds siguen verdes (Performance ≥ 90 local, A11y/BP/SEO ≥ 95).
  - Si los scores cumplen, opcionalmente sobreescribir `progress/lighthouse-results.json` con la corrida nueva.
  - Si los scores fallan, NO bloquear esta feature — abrir feature de optimización separada y dejar nota en `progress/impl_rebrand_oliver_visuals.md`.
  - Cubre: R43.
