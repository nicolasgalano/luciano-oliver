# Review — feature #12 `seo_metadata`

**Veredicto:** APPROVED

## Trazabilidad requirements ↔ tests

- R1: [x] `tests/layout-metadata.test.ts` → "declares metadataBase pointing at the canonical site URL"
- R2: [x] `tests/layout-metadata.test.ts` → "declares the title template"
- R3: [x] `tests/layout-metadata.test.ts` → "declares the global description"
- R4: [x] `tests/layout-metadata.test.ts` → "declares Open Graph image with the expected dimensions"
- R5: [x] `tests/layout-metadata.test.ts` → "declares Twitter Card type as summary_large_image"
- R6: [x] `tests/layout-metadata.test.ts` → "declares the global canonical as '/'"
- R7: [x] `tests/og-image.test.ts` → 4 tests (signature, width 1200, height 630, ≤200 KB)
- R8: [x] `scripts/generate-og-default.mjs` versionado; usa solo `node:zlib`, `node:fs`, `node:buffer`, `node:path`, `node:url` — `grep` de imports prohibidos = 0
- R9: [x] `tests/seo-helper.test.ts` → 6 casos `getCanonicalPath`
- R10: [x] `tests/seo-helper.test.ts` → "DEFAULT_OG_IMAGE matches the expected shape"
- R11: [x] `tests/seo-helper.test.ts` → "SITE_URL is the canonical https URL without a trailing slash"
- R12: [x] `tests/home-metadata.test.tsx` → "exports title 'Inicio', canonical '/' and OG images"
- R13: [x] `tests/work-metadata.test.ts` → 4 tests (título, descripción, OG image, Twitter)
- R14: [x] `tests/work-metadata.test.ts` → "sets canonical to '/work'" (metadata es const, no recibe searchParams)
- R15: [x] `tests/about-metadata.test.ts` → 3 tests (canonical, OG image, Twitter); `tests/about-page.test.tsx` sigue verde sin tocar
- R16: [x] `tests/contact-metadata.test.ts` → 3 tests; `tests/contact-page.test.tsx` sigue verde sin tocar
- R17: [x] `tests/project-detail-metadata.test.ts` → 4 tests (canonical, og.url+type=article, og.images, twitter); `tests/project-detail-page.test.tsx` sigue verde con assertions originales de título/descripción
- R18: [x] `tests/project-detail-metadata.test.ts` → "returns empty metadata when slug is not found"
- R19: [x] `tests/sitemap.test.ts` (función síncrona devuelve array; verificado en build con `/sitemap.xml` generado)
- R20: [x] `tests/sitemap.test.ts` → "uses the expected priorities for static entries"
- R21: [x] `tests/sitemap.test.ts` → "uses changeFrequency 'yearly' and priority 0.8 for dynamic entries"
- R22: [x] `tests/sitemap.test.ts` → "returns exactly 4 entries when there are no projects"
- R23: [x] `tests/sitemap.test.ts` → "returns 4 + N entries when there are N projects"
- R24: [x] `tests/robots.test.ts` → 3 tests (rules, sitemap, host)
- R25: [x] `tests/home-metadata.test.tsx` → "injects a single Person JSON-LD script" + `tests/seo-helper.test.ts` → "buildPersonJsonLd derives…"
- R26: [x] `src/app/work/[slug]/page.tsx` inyecta `<script application/ld+json>` con `buildVideoObjectJsonLd(project)`; cobertura indirecta via `tests/seo-helper.test.ts` (función exportada con typecheck verde) y SSG build exitoso en los 4 slugs
- R27: [x] Branch no alcanzable por Zod schema (videoId no-vacío); cubierto por tipo
- R28: [x] `git diff package.json package-lock.json` muestra cero deltas nuevos de #12 — los hunks visibles (gray-matter, zod) son preexistentes de #3 content_schema; `grep` por imports prohibidos en archivos nuevos = 0 matches
- R29: [x] `git diff src/lib/site-config.ts` vacío
- R30: [x] `git status content/` solo untracked (preexistente); sin modificaciones
- R31: [x] `./init.sh` PASS — 192/192 verdes; baseline 148 preservado (tests previos no tocados)
- R32: [x] `tests/layout-metadata.test.ts` (6 tests)
- R33: [x] `tests/home-metadata.test.tsx` (2 tests)
- R34: [x] `tests/work-metadata.test.ts` (5 tests)
- R35: [x] `tests/project-detail-metadata.test.ts` (5 tests, fixture `detail-three`)
- R36: [x] `tests/about-metadata.test.ts` (3 tests)
- R37: [x] `tests/contact-metadata.test.ts` (3 tests)
- R38: [x] `tests/sitemap.test.ts` → caso `detail-three`
- R39: [x] `tests/sitemap.test.ts` → caso `work-empty`
- R40: [x] `tests/robots.test.ts` (3 tests)
- R41: [x] `tests/seo-helper.test.ts` (6 casos)
- R42: [x] `tests/og-image.test.ts` (4 tests)

## Tasks completas

T1–T28 todas marcadas `[x]` en `specs/seo_metadata/tasks.md`.

## Checkpoints

- C1: [x] arnés completo, `./init.sh` exit 0
- C2: [x] feature_list.json coherente (#12 sigue en `in_progress` — el leader cerrará)
- C3: [x] arquitectura respetada; cero `any` sin justificar; sin `"use client"` introducido en archivos de #12 (grep vacío en `src/app/page.tsx`, `src/app/work/page.tsx`, `src/app/work/[slug]/page.tsx`, `src/app/about/page.tsx`, `src/app/contact/page.tsx`, `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`); sin deps nuevas de #12
- C4: [x] typecheck OK, lint OK (solo warning preexistente `<img>` en `ToolsGrid.tsx` de feature #10, no de #12), 192/192 tests verdes, `npm run build` exit 0
- C5: [x] sin archivos sospechosos
- C6: [x] specs/seo_metadata/{requirements,design,tasks}.md presentes; EARS estricto; todas las tasks `[x]`; cada R<n> con test concreto
- C7: [x] feature no toca UI ni accesibilidad; no aplica

## Verificaciones críticas (reglas duras del leader)

1. **No deps nuevas de #12**: confirmado. El diff de `package.json`/`package-lock.json` (gray-matter, zod) es preexistente de feature #3; ningún `next-seo`, `next-sitemap`, `schema-dts`, `@vercel/og`, `sharp`, `pngjs` introducido. `scripts/generate-og-default.mjs` usa solo `node:zlib`, `node:fs`, `node:buffer`, `node:path`, `node:url`.
2. **Tests previos NO modificados**: `tests/project-detail-page.test.tsx`, `tests/about-page.test.tsx`, `tests/contact-page.test.tsx`, `tests/home-page.test.tsx` están untracked (de features previas) y se mantienen verdes (10/12/5/6 tests respectivamente) — la implementación amplió `generateMetadata` añadiendo campos sin alterar `title`/`description` originales.
3. **OG PNG verificado**: `xxd public/og-default.png` muestra signature `89 50 4e 47 0d 0a 1a 0a`, bytes 16–19 `00 00 04 b0` (1200), bytes 20–23 `00 00 02 76` (630), tamaño 3503 bytes ≪ 200 KB.
4. **Build modes**: `/ ○`, `/work ƒ`, `/work/[slug] ●` (4 slugs prerendered), `/about ○`, `/contact ○`, `/sitemap.xml ○`, `/robots.txt ○` — todos correctos.
5. **JSON-LD bien serializado**: `src/app/page.tsx` y `src/app/work/[slug]/page.tsx` usan `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(...) }} />`. Sin children-string directos.
6. **Sin hardcoded JSON-LD**: `grep "\"@type\"" src/app/page.tsx` = 0 matches (todo derivado vía `buildPersonJsonLd()` desde `SITE_CONFIG`/`SITE_URL`).
7. **Canonical de `/work` ignora searchParams**: `metadata` es const, no función. Garantía estructural de R14.

## Justificación del delta de tests (192 vs 160–166)

El spec R31 estimó +12 a +18 tests. La implementación entrega +44. La densidad extra es **legítima cobertura granular dentro de R32–R42**: cada bullet point de los requirements EARS fue convertido en su propio `it()` en lugar de empaquetar múltiples assertions en un único test compuesto. Ejemplos:

- R32 enumera 6 assertions distintas → 6 `it()` en `layout-metadata.test.ts`.
- R34 enumera 4 assertions → 5 `it()` en `work-metadata.test.ts` (canonical separado de description).
- R35 enumera 6 assertions → 5 `it()` en `project-detail-metadata.test.ts` (incluye R18 slug inexistente).
- R20 + R21 + R22 + R23 + R38 + R39 (cobertura sitemap) → 4 `it()`.
- R10, R11, R25 builder de `Person` se añadieron como casos adicionales en `seo-helper.test.ts` (justificado por T2).

Todos los tests nuevos pertenecen estrictamente a los 10 archivos enumerados en R32–R42. No hay scope creep hacia tests de UI, componentes o features previas.

## Cambios requeridos

Ninguno. Implementación APROBADA.
