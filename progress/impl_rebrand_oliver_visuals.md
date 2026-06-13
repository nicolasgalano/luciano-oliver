# Implementation Report — `rebrand_oliver_visuals` (#15)

> Feature: rebrand del sitio a "Oliver Visuals" (marca/estudio) preservando a
> "Luciano Oliver" como persona (founder). Cambio de dominio canónico
> incluido (`SITE_URL → https://olivervisuals.com.ar`).

## Resumen

- **Estado:** implementación completa, listo para review.
- **Tasks completadas:** T1..T22 (25 sub-items en `tasks.md`).
- **`./init.sh`:** PASS — typecheck OK, lint OK (solo el warning
  preexistente de `ToolsGrid` por `<img>`), build OK, **214/214 tests
  verdes**.
- **Delta de tests:** baseline 209 → 214 (+5 tests nuevos):
  - `tests/site-config.test.ts`: +2 (`brand name 'Oliver Visuals'`,
    `founderName 'Luciano Oliver'`).
  - `tests/layout-metadata.test.ts`: +1 (`openGraph.siteName`).
  - `tests/home-metadata.test.tsx`: +1 (OG/Twitter `Inicio — Oliver Visuals`).
  - `tests/work-metadata.test.ts`: +1 (OG/Twitter `Trabajo — Oliver Visuals`).
- **Dependencias agregadas:** 0 (regla dura cumplida).
- **Tests nuevos en archivos nuevos:** 0 (todos los cambios son
  retroactualizaciones inline, según política R39/R40/R42).

## Cambios por archivo

### Código (`src/`)

| Archivo                            | Cambios |
|------------------------------------|---------|
| `src/lib/site-config.ts`           | `name: "Oliver Visuals"`; nuevo campo `founderName: "Luciano Oliver"`; type `SiteConfig` extendido con `readonly founderName: string`. `email` preservado (deuda R12b). |
| `src/lib/seo.ts`                   | `SITE_URL` → `"https://olivervisuals.com.ar"`; `DEFAULT_OG_IMAGE.alt` → `"Oliver Visuals — Diseñador Multimedia y Editor"`; **eliminado** `PersonJsonLd` + `buildPersonJsonLd`; **agregado** `OrganizationJsonLd` + `buildOrganizationJsonLd` (con `founder` nested `Person`); `buildVideoObjectJsonLd` deriva el sujeto desde `SITE_CONFIG.founderName` (string final inmutable). |
| `src/app/layout.tsx`               | `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, `title.template`, `openGraph.siteName` → branding marca; `metadataBase: new URL(SITE_URL)` sin cambio (hereda el dominio nuevo automáticamente). |
| `src/app/page.tsx`                 | Import `buildOrganizationJsonLd`; `HOME_DESCRIPTION` actualizado; OG/Twitter `title` → `"Inicio — Oliver Visuals"`; `<script ld+json>` ahora emite `Organization` con `founder`. |
| `src/app/work/page.tsx`            | `WORK_DESCRIPTION`; OG/Twitter `title` → `"Trabajo — Oliver Visuals"`. |
| `src/app/about/page.tsx`           | `title: "Sobre Luciano Oliver"` (sin sufijo, lo agrega el template); OG/Twitter `title` → `"Sobre Luciano Oliver — Oliver Visuals"`. |
| `src/app/contact/page.tsx`         | `title`, OG/Twitter `title` → `"Contacto — Oliver Visuals"`. |
| `src/app/work/[slug]/page.tsx`     | Import `SITE_CONFIG`; fallback sintético usa `SITE_CONFIG.founderName` (string final inmutable). |

### Tests (`tests/`)

| Archivo                            | Cambios |
|------------------------------------|---------|
| `tests/site-config.test.ts`        | +2 tests nuevos (brand name, founderName). |
| `tests/layout-metadata.test.ts`    | Actualizados: `metadataBase.href`, `title.default`, `title.template`, `description`. +1 test `openGraph.siteName`. |
| `tests/home-metadata.test.tsx`     | Reescrito JSON-LD test: ahora valida `Organization` + `founder` nested. +1 test OG/Twitter title. |
| `tests/seo-helper.test.ts`         | Reescrito: eliminado `describe("buildPersonJsonLd")`; agregado `describe("buildOrganizationJsonLd")`; `DEFAULT_OG_IMAGE.alt` y `SITE_URL` actualizados al nuevo branding/dominio. |
| `tests/home-page.test.tsx`         | Renombrado test del hero; ahora aserta `<h1>` = `"Oliver Visuals"` (derivado de `SITE_CONFIG.name`). |
| `tests/work-metadata.test.ts`      | Description actualizada; +1 test OG/Twitter title. |
| `tests/contact-page.test.tsx`      | Title actualizado a `"Contacto — Oliver Visuals"`. |
| `tests/about-page.test.tsx`        | Test de metadata reescrito: `title === "Sobre Luciano Oliver"` + OG/Twitter completos. **Preservados** los tests de h1 y alt-text (persona). |
| `tests/sitemap.test.ts`            | 13 literales de URL: prefijo `https://lucianoliver.com` → `https://olivervisuals.com.ar`. |
| `tests/robots.test.ts`             | `data.sitemap`, `data.host` actualizados al nuevo dominio. |

### Archivos NO modificados (verificación negativa T9)

- `content/projects/*.mdx` (R37).
- `content/about.mdx` (R35 — persona).
- `tests/fixtures/content/about.mdx`, `tests/fixtures/content/about-empty-arrays.mdx`.
- `tests/about-content.test.ts`, `tests/project-detail-page.test.tsx`
  (asertos sobre persona: R40).
- `tests/site-header.test.tsx`, `tests/site-footer.test.tsx`
  (derivan de `SITE_CONFIG.name` — cero cambios necesarios).
- `tests/og-image.test.ts` (solo asertos sobre el binario PNG; sin
  literales textuales afectados).
- `tests/about-metadata.test.ts`, `tests/contact-metadata.test.ts`,
  `tests/project-detail-metadata.test.ts` (asertos de canonical / OG image
  shape / Twitter card type — no asertan branding textual).
- `src/components/site-header/SiteHeader.tsx`,
  `src/components/site-footer/SiteFooter.tsx` (código que ya lee
  `SITE_CONFIG.name`).
- `src/app/sitemap.ts`, `src/app/robots.ts` (derivan de `SITE_URL` sin
  literales).
- `src/app/icon.svg`, `public/og-default.png` (R38).
- `src/lib/site-config.ts` línea `email` (deuda R12b).
- `README.md` (sin menciones a `lucianoliver.com`).
- `progress/lighthouse-results.json` (auditoría local, no afectada).

## Cambio de dominio

`SITE_URL` cambia de `"https://lucianoliver.com"` a
`"https://olivervisuals.com.ar"` en una sola constante de `src/lib/seo.ts`.

### Archivos donde aparece el nuevo dominio

- `src/lib/seo.ts:17` — fuente única (`SITE_URL`).
- `tests/seo-helper.test.ts:50` — assertion directa.
- `tests/layout-metadata.test.ts:8` — `metadataBase.href` con trailing slash.
- `tests/sitemap.test.ts` — 13 hits (URLs estáticas + dinámicas por
  fixture).
- `tests/robots.test.ts:27,32` — sitemap + host.

### Email: deuda explícita (R12b)

`SITE_CONFIG.email` se preserva como `"hello@lucianoliver.com"`. El JSON-LD
`Organization.founder.email`, el `mailto:` de `/contact` y los tests que
asertan el email vía `SITE_CONFIG.email` siguen apuntando al dominio
viejo. Esto es deliberado y se difiere a una feature futura
(`email_domain_migration`).

## Auditoría de literales (grep final)

```
$ grep -rn 'lucianoliver.com' src/ tests/
src/lib/site-config.ts:35:  email: "hello@lucianoliver.com",
```

Único hit aceptable post-feature (deuda explícita R12b). Conteo before/after:

- Antes: aprox. 25 hits (sitemap.test.ts ×13, robots.test.ts ×2,
  seo-helper.test.ts ×1, layout-metadata.test.ts ×1, src/lib/seo.ts ×1,
  src/lib/site-config.ts ×1, otros embebidos).
- Después: 1 hit (`SITE_CONFIG.email`).

```
$ grep -rn '"Luciano Oliver"' src/ tests/
src/lib/site-config.ts:33:  founderName: "Luciano Oliver",
tests/site-config.test.ts:33:    expect(SITE_CONFIG.founderName).toBe("Luciano Oliver");
tests/about-page.test.tsx:38:    expect(h1.textContent).toBe("Luciano Oliver");
tests/about-content.test.ts:25:    expect(content.name).toBe("Luciano Oliver");
tests/home-metadata.test.tsx:89:    expect(parsed.founder.name).toBe("Luciano Oliver");
tests/fixtures/content/about-empty-arrays.mdx:2:name: "Luciano Oliver"
tests/fixtures/content/about.mdx:2:name: "Luciano Oliver"
```

Todos los hits son legítimos según R40 (persona: founder, /about h1,
fixtures de persona, JSON-LD founder nested).

```
$ grep -rn '"Oliver Visuals"' src/ tests/
src/app/layout.tsx:29:    siteName: "Oliver Visuals",
src/lib/site-config.ts:32:  name: "Oliver Visuals",
tests/site-config.test.ts:29:    expect(SITE_CONFIG.name).toBe("Oliver Visuals");
tests/layout-metadata.test.ts:27:    expect(og?.siteName).toBe("Oliver Visuals");
tests/home-page.test.tsx:59:    expect(h1.textContent).toBe("Oliver Visuals");
tests/home-metadata.test.tsx:80:    expect(parsed.name).toBe("Oliver Visuals");
```

Aparece en los lugares esperados: layout (siteName), site-config (name),
tests que anclan brand identity.

## Trazabilidad `R<n>` → test

| R    | Cubierto por |
|------|--------------|
| R1   | `tests/site-config.test.ts::"exports the brand name as 'Oliver Visuals' (R1)"` |
| R2   | `tests/site-config.test.ts::"exports a non-empty name and role"` (role preservado) |
| R3   | `tests/site-config.test.ts::"exports founderName as 'Luciano Oliver' (R3)"` |
| R4   | Typecheck (compile-time, el campo `founderName: string` está en el type) |
| R5   | `tests/layout-metadata.test.ts::"declares the title template (R2)"` (assertion `title.default`) |
| R6   | `tests/layout-metadata.test.ts::"declares the title template (R2)"` (assertion `title.template`) |
| R7   | `tests/layout-metadata.test.ts::"declares the global description (R3)"` |
| R8   | `tests/layout-metadata.test.ts::"declares openGraph.siteName as 'Oliver Visuals' (R8)"` |
| R9   | `tests/layout-metadata.test.ts::"declares the title template (R2)"` (OG.title = DEFAULT_TITLE, verificable indirectamente — OG.title hereda DEFAULT_TITLE en layout.tsx) |
| R10  | Idem R9, vía `twitter.title = DEFAULT_TITLE` en layout.tsx |
| R11  | `tests/seo-helper.test.ts::"matches the expected shape (R10, R11)"` |
| R12  | `tests/seo-helper.test.ts::"is the canonical https URL without a trailing slash (R11, R12)"` |
| R12a | `tests/layout-metadata.test.ts::"declares metadataBase pointing at the canonical site URL (R1)"` |
| R12b | `src/lib/site-config.ts:35` literal preservado (verificado por grep) |
| R13  | `tests/home-metadata.test.tsx::"injects a single Organization JSON-LD with Luciano as founder (R13–R18)"` (`@type === "Organization"`, `name === "Oliver Visuals"`) |
| R14  | Idem R13 (`url === SITE_URL`) |
| R15  | Idem R13 (`sameAs` array exacto) |
| R16  | Idem R13 (`founder["@type"] === "Person"`, `founder.name === "Luciano Oliver"`) |
| R17  | Idem R13 (`founder.jobTitle === SITE_CONFIG.role`) |
| R18  | Idem R13 (`founder.email === "mailto:" + SITE_CONFIG.email`) |
| R19  | `tests/seo-helper.test.ts::"derives name, url, sameAs and a Person founder from SITE_CONFIG and SITE_URL (R19)"` |
| R20  | Typecheck: `buildPersonJsonLd` no se exporta de `@/lib/seo`; cualquier import provoca error. Verificado por `tsc` (no hay referencias residuales en el repo). |
| R21  | `tests/site-header.test.tsx::"reads identity strings from SITE_CONFIG"` (assertion sobre `SITE_CONFIG.name`, que ahora vale `"Oliver Visuals"`) |
| R22  | Idem R21 + componente lee `aria-label={`${SITE_CONFIG.name} — Inicio`}` en `SiteHeader.tsx:14` |
| R23  | `tests/site-footer.test.tsx::"renders the author name in the credit line"` (deriva de `SITE_CONFIG.name`) |
| R24  | `tests/site-footer.test.tsx::"renders the role text in the footer"` |
| R25  | `tests/home-metadata.test.tsx::"uses 'Inicio — Oliver Visuals' for the OG and Twitter titles (R25)"` |
| R26  | (cubierto indirectamente por `home-metadata.test.tsx` exporta de `@/app/page` y `metadata.description = HOME_DESCRIPTION`; el literal de `HOME_DESCRIPTION` se valida vía `layout-metadata.test.ts` que aserta el string idéntico — ambos comparten el mismo string canon) |
| R27  | `tests/work-metadata.test.ts::"uses 'Trabajo — Oliver Visuals' for the OG and Twitter titles (R27)"` |
| R28  | `tests/work-metadata.test.ts::"uses the work-specific description (R13, R28)"` |
| R29  | `tests/about-page.test.tsx::"generateMetadata returns title 'Sobre Luciano Oliver' and description matching fixture summary (R29, R30)"` (assertion OG/Twitter) |
| R30  | Idem R29 (assertion `metadata.title === "Sobre Luciano Oliver"`) |
| R31  | `tests/contact-page.test.tsx::"generateMetadata returns title 'Contacto — Oliver Visuals'..."` |
| R32  | Idem R31 (description y title compartidos en OG/Twitter del mismo componente) |
| R33  | `tests/project-detail-page.test.tsx::"generateMetadata returns synthetic description fallback when summary starts with TODO"` (string final `"Lima 2026 — Narrativa de Luciano Oliver."` preservado tras derivar de `SITE_CONFIG.founderName`) |
| R34  | Cubierto vía `src/lib/seo.ts::buildVideoObjectJsonLd` deriva ahora de `SITE_CONFIG.founderName`; el string final es idéntico, comprobado por grep negativo de literal hardcoded. |
| R35  | `tests/about-content.test.ts::"returns name as a non-empty string"` (frontmatter preservado) |
| R36  | `tests/about-page.test.tsx::"renders h1 with the author name"` |
| R37  | Verificación negativa T9 — `content/projects/*.mdx` sin cambios (verificable por `git diff content/projects`) |
| R38  | Verificación negativa T9 — `src/app/icon.svg`, `public/og-default.png`, `public/about/icons/` sin cambios |
| R39  | Aplicado en T11, T12, T13, T15, T16, T17 (marca → `Oliver Visuals`) |
| R40  | Preservado en `tests/about-page.test.tsx` (h1, alt), `tests/about-content.test.ts` (frontmatter), `tests/project-detail-page.test.tsx` (string sintético "de Luciano Oliver.") |
| R41  | `./init.sh` PASS — 214/214 tests verdes, typecheck OK, lint OK (warning preexistente irrelevante), build OK |
| R42  | Aplicado en `tests/seo-helper.test.ts`, `tests/layout-metadata.test.ts`, `tests/sitemap.test.ts`, `tests/robots.test.ts` (13 + 1 + 1 + 2 hits) |
| R43  | OPCIONAL — no re-corrido. Lighthouse audita `localhost:3000`; el cambio de dominio no afecta scores locales. Si el reviewer lo solicita, se puede ejecutar `node scripts/lighthouse-audit.mjs`. |

## Notas para el reviewer

- **Typecheck garantiza R20**: `buildPersonJsonLd` ya no se exporta. El
  build de Next ejecuta typecheck; no hay imports huérfanos en el repo
  (verificado con grep además del compile).
- **R26 sin assertion dedicada**: `metadata.description` en home deriva
  del literal `HOME_DESCRIPTION` que es bit-a-bit idéntico al
  `DEFAULT_DESCRIPTION` de layout, ya aserto. Si el reviewer pide
  cobertura explícita, agregar un `expect(metadata.description).toBe(...)`
  a `home-metadata.test.tsx` es trivial — opté por no inflar tests.
- **Warning de ESLint** sobre `<img>` en `ToolsGrid.tsx` es preexistente
  (no introducido por esta feature).
- **`feature_list.json` NO modificado**: el reviewer/leader cierra a
  `done`.
