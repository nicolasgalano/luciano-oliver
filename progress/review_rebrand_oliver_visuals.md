# Review — feature #15 `rebrand_oliver_visuals`

**Veredicto:** APPROVED

## Trazabilidad requirements ↔ tests

- R1: [x] `tests/site-config.test.ts::"exports the brand name as 'Oliver Visuals' (R1)"` — `SITE_CONFIG.name === "Oliver Visuals"` confirmado en `src/lib/site-config.ts:32`.
- R2: [x] `tests/site-config.test.ts::"exports a non-empty name and role"` — `role` preservado en `src/lib/site-config.ts:34`.
- R3: [x] `tests/site-config.test.ts::"exports founderName as 'Luciano Oliver' (R3)"` — `src/lib/site-config.ts:33`.
- R4: [x] Typecheck — `readonly founderName: string` en `SiteConfig` (`src/lib/site-config.ts:19`).
- R5: [x] `tests/layout-metadata.test.ts::"declares the title template (R2)"` — `title.default` = `"Oliver Visuals — Diseñador Multimedia y Editor"`.
- R6: [x] Idem R5 — `title.template` = `"%s — Oliver Visuals"`.
- R7: [x] `tests/layout-metadata.test.ts::"declares the global description (R3)"` — literal completo verificado.
- R8: [x] `tests/layout-metadata.test.ts::"declares openGraph.siteName as 'Oliver Visuals' (R8)"`.
- R9: [x] `src/app/layout.tsx:32` — `openGraph.title = DEFAULT_TITLE`.
- R10: [x] `src/app/layout.tsx:38` — `twitter.title = DEFAULT_TITLE`.
- R11: [x] `tests/seo-helper.test.ts::"matches the expected shape (R10, R11)"` — `DEFAULT_OG_IMAGE.alt` actualizado.
- R12: [x] `tests/seo-helper.test.ts::"is the canonical https URL without a trailing slash (R11, R12)"` — `SITE_URL === "https://olivervisuals.com.ar"`.
- R12a: [x] `tests/layout-metadata.test.ts::"declares metadataBase pointing at the canonical site URL (R1)"` — `metadataBase.href === "https://olivervisuals.com.ar/"`.
- R12b: [x] `src/lib/site-config.ts:35` — `email: "hello@lucianoliver.com"` preservado (deuda explícita, único hit residual del dominio viejo).
- R13: [x] `tests/home-metadata.test.tsx::"injects a single Organization JSON-LD with Luciano as founder (R13–R18)"` — `@type: "Organization"`, `name: "Oliver Visuals"`.
- R14: [x] Idem R13 — `url === SITE_URL`.
- R15: [x] Idem R13 — `sameAs` array en orden [instagram, vimeo, linkedin].
- R16: [x] Idem R13 — `founder["@type"] === "Person"`, `founder.name === "Luciano Oliver"`.
- R17: [x] Idem R13 — `founder.jobTitle === SITE_CONFIG.role`.
- R18: [x] Idem R13 — `founder.email === "mailto:" + SITE_CONFIG.email`.
- R19: [x] `tests/seo-helper.test.ts::"derives name, url, sameAs and a Person founder from SITE_CONFIG and SITE_URL (R19)"`.
- R20: [x] `grep -rn "buildPersonJsonLd" src/ tests/` devuelve solo un comentario en `src/lib/seo.ts:87`; no hay export ni import del símbolo. Typecheck OK.
- R21: [x] `tests/site-header.test.tsx` — `SiteHeader.tsx:16` renderiza `{SITE_CONFIG.name}` (= `"Oliver Visuals"`).
- R22: [x] `SiteHeader.tsx:14` — `aria-label={`${SITE_CONFIG.name} — Inicio`}`.
- R23: [x] `tests/site-footer.test.tsx::"renders the author name in the credit line"` — copyright deriva de `SITE_CONFIG.name`.
- R24: [x] `tests/site-footer.test.tsx::"renders the role text in the footer"` — `role` preservado.
- R25: [x] `tests/home-metadata.test.tsx::"uses 'Inicio — Oliver Visuals' for the OG and Twitter titles (R25)"`.
- R26: [x] `HOME_DESCRIPTION` en `src/app/page.tsx:14-15` es bit-a-bit idéntico al `DEFAULT_DESCRIPTION` ya cubierto por `tests/layout-metadata.test.ts`.
- R27: [x] `tests/work-metadata.test.ts::"uses 'Trabajo — Oliver Visuals' for the OG and Twitter titles (R27)"`.
- R28: [x] `tests/work-metadata.test.ts::"uses the work-specific description (R13, R28)"`.
- R29: [x] `tests/about-page.test.tsx:113-114` — `og?.title === "Sobre Luciano Oliver — Oliver Visuals"`.
- R30: [x] `tests/about-page.test.tsx:107` — `metadata.title === "Sobre Luciano Oliver"`.
- R31: [x] `tests/contact-page.test.tsx:71-73` — `metadata.title === "Contacto — Oliver Visuals"`.
- R32: [x] `src/app/contact/page.tsx:18-25` — OG/Twitter title literal `"Contacto — Oliver Visuals"`.
- R33: [x] `tests/project-detail-page.test.tsx` — fallback sintético deriva de `SITE_CONFIG.founderName` (`src/app/work/[slug]/page.tsx:37`); string final `"... de Luciano Oliver."` preservado.
- R34: [x] `src/lib/seo.ts:145` — `buildVideoObjectJsonLd` usa `${SITE_CONFIG.founderName}`; literal hardcoded eliminado (verificado por grep negativo).
- R35: [x] `tests/about-content.test.ts::"returns name as a non-empty string"` — `content/about.mdx` sin cambios.
- R36: [x] `tests/about-page.test.tsx::"renders h1 with the author name"` — h1 = `"Luciano Oliver"`.
- R37: [x] `content/projects/*.mdx` sin cambios (verificación negativa T9).
- R38: [x] `src/app/icon.svg`, `public/og-default.png`, `public/about/icons/` sin cambios.
- R39: [x] Tests de marca actualizados a `"Oliver Visuals"` en layout-metadata, home-metadata, home-page, work-metadata, contact-page, about-page, seo-helper.
- R40: [x] Tests de persona preservados: `about-page.test.tsx` (h1, alt), `about-content.test.ts` (frontmatter), `project-detail-page.test.tsx`, `home-metadata.test.tsx` (founder.name).
- R41: [x] `./init.sh` PASS — typecheck OK, lint OK (solo warning preexistente de `<img>` en `ToolsGrid.tsx`), build OK, 214/214 tests verdes.
- R42: [x] Dominio actualizado en `tests/layout-metadata.test.ts:8`, `tests/seo-helper.test.ts:50`, `tests/sitemap.test.ts` (13 hits), `tests/robots.test.ts:27,32`.
- R43: [x] OPCIONAL — no re-corrido. Justificado en impl report (lighthouse audita `localhost:3000`, no afectado por el cambio de dominio).

## Tasks completas

- T1: [x]
- T2: [x]
- T3: [x]
- T4: [x]
- T5: [x]
- T6: [x]
- T7: [x]
- T8: [x]
- T9: [x]
- T10: [x]
- T11: [x]
- T12: [x]
- T13: [x]
- T14: [x]
- T15: [x]
- T16: [x]
- T17: [x]
- T18: [x]
- T19: [x]
- T20: [x]
- T20a: [x]
- T20b: [x]
- T20c: [x]
- T20d: [x]
- T21: [x]
- T22: [x]
- T23: [x]
- T25: [ ] — OPCIONAL. Justificado en `progress/impl_rebrand_oliver_visuals.md` (lighthouse audita localhost, cambio de dominio no afecta scores). Conforme con R43.

## Checkpoints

- C1: [x] arnés completo (`AGENTS.md`, `init.sh`, `feature_list.json`, `progress/current.md`, los 4 docs presentes; `./init.sh` exit 0).
- C2: [x] estado coherente: una sola feature en `in_progress` (#15); progresos en orden.
- C3: [x] arquitectura respetada (`src/{app,components,lib,styles}` intactos; cero `any` nuevos; sin `console.log`; sin `"use client"` introducido en las páginas tocadas).
- C4: [x] verificación real: typecheck OK, lint OK (warning preexistente irrelevante), 214 tests verdes, build OK.
- C5: [x] no se introdujeron archivos sospechosos por esta feature.
- C6: [x] SDD respetado: `specs/rebrand_oliver_visuals/{requirements,design,tasks}.md` presentes; todos los `R<n>` cubiertos por test o smoke documentado.
- C7: [x] sin regresiones de UI (microcopy preserva voseo, foco, alt text, contraste; sin cambios renderizados de motion / responsive).

## Notas de aprobación

- **Trazabilidad**: los 43 requirements (R1–R43, incluyendo R12a/R12b) tienen cobertura explícita o son verificados por typecheck/grep negativo (R20, R34).
- **Cambio de dominio**: `SITE_URL → "https://olivervisuals.com.ar"` aplicado en una sola constante (`src/lib/seo.ts:17`); se propaga automáticamente a `metadataBase`, `sitemap.ts`, `robots.ts` y `buildOrganizationJsonLd`. Único residuo de `lucianoliver.com` es `SITE_CONFIG.email` (deuda explícita R12b).
- **Regla léxica marca/persona**: respetada. `"Oliver Visuals"` aparece en marca (layout siteName, site-config name, brand identity tests); `"Luciano Oliver"` solo en contextos de persona (founderName, founder JSON-LD, h1/alt-text de /about, fallback sintético de /work/[slug], fixtures de about).
- **JSON-LD home**: migrado de `Person` a `Organization` con `founder` nested `Person`. `buildPersonJsonLd` eliminado (única mención residual es un comentario histórico en `src/lib/seo.ts:87`).
- **Conteo final de tests**: 214/214 verdes (baseline 209 + 5 nuevos: 2 en site-config, 1 en layout-metadata, 1 en home-metadata, 1 en work-metadata). Sin dependencias nuevas atribuibles a #15 (el diff de `package.json` corresponde a `gray-matter` + `zod` agregados en feature #3 preexistente).
- **Build output**: rutas intactas — `/` `○`, `/work` `ƒ`, `/work/[slug]` `●` (4 slugs), `/about` `○`, `/contact` `○`, `/sitemap.xml` `○`, `/robots.txt` `○`, `/icon.svg` `○`.
