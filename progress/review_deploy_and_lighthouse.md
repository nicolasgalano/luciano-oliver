# Review — feature #13 `deploy_and_lighthouse`

**Veredicto:** APPROVED

## Trazabilidad requirements ↔ tests (R1–R32 + scope extendido)

- R1: [x] `tests/readme-deploy.test.ts` › "README contains a Deploy section"
- R2: [x] `tests/readme-deploy.test.ts` › "Deploy section mentions `npm run build`"
- R3: [x] `tests/readme-deploy.test.ts` › "Deploy section mentions Vercel" + README línea 184 "Framework preset: Next.js (autodetectado)"
- R4: [x] `tests/readme-deploy.test.ts` › "Deploy section explicitly declares no environment variables required" + README líneas 187/193 "Sin variables de entorno necesarias"
- R5: [x] Evidencia: `ls vercel.json` → no existe (confirmado).
- R6: [x] Preventivo (pasa trivialmente).
- R7: [x] `tests/favicon.test.ts` › "is a valid SVG"; `src/app/icon.svg` (306 bytes, `<svg xmlns="http://www.w3.org/2000/svg">` raíz, monograma "LO").
- R8: [x] `next build` output muestra `/icon.svg` como ruta estática `○`.
- R9: [x] `tests/layout-preconnect.test.tsx` (2 it) — 3 preconnects + `crossOrigin="anonymous"` verificados sobre el JSX renderizado de `<RootLayout>`. Archivo `src/app/layout.tsx` líneas 68–84.
- R10: [x] `tests/layout-theme-color.test.ts` (2 it) — `viewport.themeColor === "#0B0B0F"` matchea `/^#[0-9a-fA-F]{3,6}$/`.
- R11: [x] Sin `manifest.json` ni `src/app/manifest.ts`.
- R12: [x] `git diff src/components/` vacío.
- R13: [x] `scripts/lighthouse-audit.mjs` existe (9.2 KB, ejecutable).
- R14: [x] El script usa solo Node built-ins (`node:child_process`, `node:fs`, `node:path`, `node:url`) — verificado con `grep ^import`. Invoca `npx --yes lighthouse@latest` vía `spawn`.
- R15: [x] `progress/lighthouse-results.json` cumple shape exacto (top-level keys + `pages.home`/`pages.projectDetail` con `url`, `scores.{performance,accessibility,bestPractices,seo}`, `errorsInConsole`).
- R16: [x] Home: P=98/A=96/BP=96/SEO=100; ProjectDetail: P=98/A=96/BP=96/SEO=100. Todos ≥ thresholds (Perf ≥ 90, otros ≥ 95). `errorsInConsole = 0` en ambas.
- R17: [x] Thresholds aplicados por página separadamente en `tests/lighthouse-results.test.ts` (4 it dedicados).
- R18: [x] `git diff package.json package-lock.json` solo muestra `gray-matter` y `zod` (pre-existentes de #3). Sin `lighthouse`/`@lhci/cli`/`puppeteer`/`playwright`/`chrome-launcher` agregados.
- R19: [x] `.gitignore` contiene `progress/lighthouse-raw-*.json`.
- R20: [x] `tests/lighthouse-results.test.ts` (6 it) — existencia + shape + thresholds (home, projectDetail) + errors=0 (home, projectDetail).
- R21: [x] Mensaje accionable: `progress/lighthouse-results.json not found. Run: node scripts/lighthouse-audit.mjs`.
- R22: [x] `tests/readme-deploy.test.ts` (4 it).
- R23: [x] `tests/favicon.test.ts` (3 it).
- R24: [x] `tests/layout-preconnect.test.tsx` (2 it).
- R25: [x] `tests/layout-theme-color.test.ts` (2 it).
- R26: [x] Único test pre-#13 modificado: `tests/project-detail-page.test.tsx` caso 9 ("synthetic description fallback") bajo scope extendido autorizado. Justificación cruzada en specs #8/#12.
- R27: [x] Sin diffs en `content/`, `src/lib/site-config.ts`, `src/components/`, `src/styles/`. (Hay diffs en `src/lib/seo.ts` y `src/app/work/[slug]/page.tsx` que entran por scope extendido autorizado.)
- R28: [x] `src/app/layout.tsx` preserva `lang="en"` (línea 65) y skip link "Skip to content" (línea 90).
- R29: [x] Diff de `README.md` acotado a la sección `## Deploy`.
- R30: [x] Documentado en §6 del impl report.
- R31: [x] `./init.sh` exit 0; 209/209 tests verdes; `npm run build` exit 0; lint warning único pre-existente (ToolsGrid `<img>`).
- R32: [x] `progress/impl_deploy_and_lighthouse.md` cubre los 5 puntos mínimos + scope extendido.

### Scope extendido (autorizado, verificado)

- Fallback sintético en `src/app/work/[slug]/page.tsx` líneas 32–37: `resolvedDescription = "<title> — <CATEGORY_LABELS_ES[category]> de Luciano Oliver."` cuando `summary.trim().toLowerCase().startsWith("todo")`. Aplicado a `metadata.description`, `openGraph.description`, `twitter.description`.
- Mismo fallback en `src/lib/seo.ts` `buildVideoObjectJsonLd` líneas 127–132 (campo `description` ahora siempre string).
- Test 9 de `tests/project-detail-page.test.tsx` línea 165–176 renombrado y asserción cambiada a `expect(meta.description).toBe("Lima 2026 — Narrativa de Luciano Oliver.")`.
- Retrofit notes presentes en `specs/project_detail_page/requirements.md` líneas 264 y 394, `specs/project_detail_page/design.md` línea 387, `specs/seo_metadata/requirements.md` líneas 144 y 241 — todos referencian "#13 (`deploy_and_lighthouse`)".

## Tasks completas
- T1–T18: [x] todas marcadas en `specs/deploy_and_lighthouse/tasks.md`.

## Checkpoints (sanity)
- C1 Lighthouse JSON cumple R15/R16/R17: [x] 8/8 scores PASS; `errorsInConsole = 0` ambas páginas.
- C2 `./init.sh` exit 0 + 209/209 tests: [x] verificado (baseline 192 + 17 nuevos de #13 = 209).
- C3 `next build` output sin regresión: [x] rutas `/` `○`, `/work` `ƒ`, `/work/[slug]` `●` (4 slugs), `/about` `○`, `/contact` `○`, sitemap/robots `○`, `/icon.svg` `○`.
- C4 Scope minimal del spec original (#13): [x] sin libs externas en `package.json`, sin diffs en `content/`/`src/lib/site-config.ts`/`src/components/`/`src/styles/`, sin `vercel.json`, sin `manifest.json`.
- C5 Scope extendido coherente: [x] 3 archivos de código + 3 archivos de specs con retrofit notes explícitas, semántica unificada entre `<meta name="description">` y JSON-LD `VideoObject.description`.
- C6 Tests pre-#13 conservados verdes: [x] `project-detail-metadata.test.ts` (5 PASS), `project-detail-page.test.tsx` (12 PASS con el caso 9 actualizado), `about-page.test.tsx` (12 PASS), `contact-page.test.tsx` (5 PASS), `seo-helper.test.ts` (9 PASS).

## Cierre

Aprobado. Scores reales `home 98/96/96/100` y `projectDetail 98/96/96/100` superan los thresholds del spec por margen amplio. El scope extendido se aplicó minimal y coherente (la misma regla TODO se actualizó en los dos puntos donde aparecía: page meta + JSON-LD). Los specs heredados de #8 y #12 quedan trazables al cambio con notas explícitas. Backwards compat preservada: cuando el usuario reemplace los `summary: "TODO …"` por copy real, el fallback sintético desaparece automáticamente.

Recomendación al leader: cerrar #13 como `done` y dejar el portfolio en 14/14.
