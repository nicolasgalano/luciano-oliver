# Implementer report — `deploy_and_lighthouse` (#13)

**Estado:** `implemented` — todos los thresholds Lighthouse del spec
están cumplidos en la corrida del 2026-06-11 (segunda corrida, tras
aplicar el scope extendido autorizado por el humano). `./init.sh`
termina verde con 209/209 tests.

**Fecha de la primera corrida Lighthouse:** 2026-06-11 (bloqueada
en `projectDetail.seo = 92`).
**Fecha de la corrida verde:** 2026-06-11 (tras scope extendido).
**Lighthouse version:** 13.4.0 (vía `npx --yes lighthouse@latest`).
**Entorno:** `local-npm-start` (Next.js 15 build de producción +
`npm start`, Chrome headless, puerto 3000, máquina del implementer).

---

## 1. Archivos creados / modificados

### Nuevos

| Path | Propósito |
|------|-----------|
| `src/app/icon.svg`                            | Favicon SVG (306 bytes, monograma "LO" sobre `#0B0B0F`). Servido por App Router como `/icon.svg`. |
| `scripts/lighthouse-audit.mjs`                | Script Node nativo. Orquesta `npm start`, espera HTTP 200, corre `npx --yes lighthouse@latest` para `/` y `/work/<slug>`, parsea reportes, escribe el resumen. Sin deps. |
| `progress/lighthouse-results.json`            | Resumen versionado de scores (≈ 600 bytes, shape R15). |
| `tests/layout-preconnect.test.tsx`            | 2 `it` — 3 preconnects + `crossOrigin="anonymous"`. |
| `tests/layout-theme-color.test.ts`            | 2 `it` — `viewport` exportado + `themeColor` match hex. |
| `tests/favicon.test.ts`                       | 3 `it` — existe, SVG válido, ≤ 4 KB. |
| `tests/readme-deploy.test.ts`                 | 4 `it` — sección Deploy + Vercel + `npm run build` + "ninguna variable". |
| `tests/lighthouse-results.test.ts`            | 6 `it` — existe, shape R15, thresholds home, thresholds projectDetail, `errorsInConsole === 0` home y projectDetail. |
| `progress/impl_deploy_and_lighthouse.md`      | Este archivo. |

### Modificados (acotados)

| Path | Cambio |
|------|--------|
| `src/app/layout.tsx`    | (a) `import type { Viewport }` añadido; (b) `<head>` explícito con 3 `<link rel="preconnect" crossOrigin="anonymous">` para `youtube-nocookie.com`, `i.ytimg.com`, `player.vimeo.com`; (c) `export const viewport: Viewport = { themeColor: "#0B0B0F" }`. NO se modificó `metadata`, `lang="en"`, skip link, header, main, footer (R28). |
| `README.md`             | Sección `## Deploy` ampliada (R1–R4). |
| `.gitignore`            | Entrada `progress/lighthouse-raw-*.json` (R19). |

### Modificados en scope extendido (autorizado el 2026-06-11)

Para desbloquear `projectDetail.seo` (ver §4), el humano aprobó tocar
los siguientes archivos fuera del scope inicial del spec de #13:

| Path | Cambio |
|------|--------|
| `src/app/work/[slug]/page.tsx` | Reemplazada la rama TODO de `description` (que devolvía `undefined`) por un fallback sintético: `` `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de Luciano Oliver.` ``. Se introdujo la variable local `resolvedDescription` y se reemplazaron las 3 ocurrencias (`metadata.description`, `openGraph.description`, `twitter.description`). Import de `CATEGORY_LABELS_ES` desde `@/lib/content-schema` añadido. |
| `src/lib/seo.ts` | `buildVideoObjectJsonLd` ahora aplica el mismo fallback sintético — el JSON-LD `VideoObject.description` siempre lleva contenido. El type `VideoObjectJsonLd.description` pasó de `string \| undefined` (opcional) a `string` (requerido). Import de `CATEGORY_LABELS_ES` añadido. |
| `tests/project-detail-page.test.tsx` | El caso 9 ("generateMetadata omits description when summary starts with TODO" de R20 de #8) se renombró a "generateMetadata returns synthetic description fallback when summary starts with TODO" y su assertion cambió de `expect(meta.description).toBeUndefined()` a `expect(meta.description).toBe("Lima 2026 — Narrativa de Luciano Oliver.")`. |
| `specs/project_detail_page/requirements.md` | R15 actualizado: en lugar de `description: undefined` cuando `summary` empieza con `TODO`, se devuelve la cadena sintética. Nota explícita "Actualizado en #13 para cumplir Lighthouse SEO ≥ 95". |
| `specs/project_detail_page/design.md` | Decisión 6 actualizada con la nueva rama TODO de `summary` (no oculta, sino sintetiza). |
| `specs/seo_metadata/requirements.md` | R17 y R26 actualizados: la rama TODO de `description` ahora propaga el fallback sintético a `openGraph`, `twitter` y al JSON-LD `VideoObject`. |

### NO modificados (R27, R28, sanity check T16)

- `content/` (todos los `.mdx` intactos — los fixtures de producción
  siguen con `summary: "TODO …"` por decisión del usuario).
- `src/lib/content.ts` y `src/lib/content-schema.ts`.
- `src/components/` (incluye `<VideoEmbed>`).
- `src/styles/` (`tokens.css`, `globals.css`).
- `next.config.ts`, `tailwind.config.ts`.
- `package.json`, `package-lock.json` (R18 — verificado con `git diff`).
- Tests pre-#13 (excepto `tests/project-detail-page.test.tsx` caso 9,
  modificado bajo scope extendido autorizado).
- No se introdujo `vercel.json` ni `manifest.json` (R5, R11).

---

## 2. Decisiones y desvíos — scope extendido autorizado

### Por qué se tocó código fuera del scope inicial

La primera corrida de Lighthouse arrojó `projectDetail.seo = 92`, 3
puntos por debajo del threshold de R16 (`seo ≥ 95`). La causa raíz era
la regla TODO heredada de #8 (R15) y de #12 (R26):

```ts
const description = project.summary.trim().toLowerCase().startsWith("todo")
  ? undefined
  : project.summary;
```

Los 4 fixtures de producción en `content/projects/*.mdx` tienen
`summary: "TODO — resumen breve del proyecto."`, por lo que
`description` quedaba `undefined`, y Next omitía `<meta name="description">`
del HTML servido. Lighthouse SEO penalizaba esa ausencia con -8 puntos.

### Opciones evaluadas

(Ver §4 de la corrida bloqueada en la versión anterior de este
archivo; resumen.)

- **(A)** Completar `summary` real en los 4 fixtures de
  `content/projects/`. El usuario optó por NO hacerlo todavía (los
  summaries reales requieren copy del autor que no está listo).
- **(B)** Cambiar la regla TODO de `generateMetadata` para sintetizar
  una descripción a partir de campos no-placeholder (`title` y
  `category`). **Esta es la opción aprobada** (2026-06-11).

### Cambio funcional

**Antes** (R15 original de #8):
```ts
description = project.summary.toLowerCase().startsWith("todo")
  ? undefined
  : project.summary;
```

**Después** (R15 actualizado por #13):
```ts
const resolvedDescription = project.summary
  .trim()
  .toLowerCase()
  .startsWith("todo")
  ? `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de Luciano Oliver.`
  : project.summary;
```

Ejemplo concreto, para `slug: bismarck-sabaton-lyrics-video` (en
producción, `title: "Bismarck Sabaton Lyrics Video"`,
`category: "music-video"`):

```
<meta name="description" content="Bismarck Sabaton Lyrics Video — Videoclip de Luciano Oliver." />
```

Para el fixture de test `lima-2026.mdx` (en `tests/fixtures/.../detail-todo/`):
```
description: "Lima 2026 — Narrativa de Luciano Oliver."
```

Cuando el usuario reemplace los summaries reales en los `.mdx`, el
fallback sintético es ignorado automáticamente (la rama TODO deja de
matchear) y la `description` vuelve a ser `project.summary`.

### Propagación del cambio a JSON-LD

`buildVideoObjectJsonLd` en `src/lib/seo.ts` tenía la misma regla
TODO heredada (#12 R26): omitía la clave `description` cuando
`summary` empezaba con `TODO`. Para coherencia ("meta description
siempre presente"), se aplicó el mismo fallback sintético al JSON-LD.
El campo `description` del `VideoObject` ahora siempre es string
no vacío.

Cambio en el tipo `VideoObjectJsonLd`:
- **Antes:** `description?: string` (opcional).
- **Después:** `description: string` (requerido).

Ningún test consumía el `VideoObject` en estado "sin description", así
que el cambio de firma no rompió tests existentes.

### Documentos actualizados

Los 3 specs afectados (`project_detail_page/requirements.md`,
`project_detail_page/design.md`, `seo_metadata/requirements.md`)
quedaron actualizados con notas explícitas "Actualizado en #13
(`deploy_and_lighthouse`)" para que el reviewer y futuras features
encuentren la trazabilidad del cambio.

---

## 3. Mapa de trazabilidad `R<n>` → test / evidencia

| R | Cobertura |
|---|-----------|
| R1 | `tests/readme-deploy.test.ts` › "README contains a Deploy section" |
| R2 | `tests/readme-deploy.test.ts` › "Deploy section mentions `npm run build`" |
| R3 | `tests/readme-deploy.test.ts` › "Deploy section mentions Vercel" |
| R4 | `tests/readme-deploy.test.ts` › "Deploy section explicitly declares no environment variables required" |
| R5 | Evidencia: ausencia de `vercel.json` en `git ls-files`. |
| R6 | Preventivo. No aplica. |
| R7 | `tests/favicon.test.ts` › "is a valid SVG" |
| R8 | `tests/favicon.test.ts` › "exists on disk at src/app/icon.svg" + `next build` output muestra `/icon.svg` como ruta estática. |
| R9 | `tests/layout-preconnect.test.tsx` › "renders three `<link rel=\"preconnect\">` tags" |
| R10 | `tests/layout-theme-color.test.ts` › "declares themeColor as a hex string" |
| R11 | Evidencia: no se introdujo `public/manifest.json` ni `src/app/manifest.ts`. |
| R12 | Evidencia: `git diff src/components/` vacío. |
| R13 | Evidencia: `scripts/lighthouse-audit.mjs` existe. |
| R14 | Evidencia: la corrida real produjo `progress/lighthouse-results.json`. |
| R15 | `tests/lighthouse-results.test.ts` › "matches the R15 shape" |
| R16 | `tests/lighthouse-results.test.ts` › "home meets all score thresholds" + "projectDetail meets all score thresholds" — **ambos PASS** en la corrida verde. |
| R17 | Cubierto por el mismo test de R16, separado por página. |
| R18 | Evidencia: `git diff package.json package-lock.json` no muestra cambios atribuibles a #13. |
| R19 | Evidencia: `.gitignore` contiene `progress/lighthouse-raw-*.json`. |
| R20 | `tests/lighthouse-results.test.ts` (6 `it`s). |
| R21 | `tests/lighthouse-results.test.ts` › "progress/lighthouse-results.json exists" |
| R22 | `tests/readme-deploy.test.ts` (4 `it`s). |
| R23 | `tests/favicon.test.ts` (3 `it`s). |
| R24 | `tests/layout-preconnect.test.tsx` (2 `it`s). |
| R25 | `tests/layout-theme-color.test.ts` (2 `it`s). |
| R26 | Evidencia: pre-#13 tests del paquete `tests/*` no fueron modificados, EXCEPTO el caso 9 de `tests/project-detail-page.test.tsx` bajo scope extendido autorizado por el humano (ver §2). |
| R27 | Evidencia: §1 "NO modificados" + sección "scope extendido" con justificación. |
| R28 | Evidencia: `src/app/layout.tsx` mantiene `lang="en"` y el skip link `Skip to content`. |
| R29 | Evidencia: el único hunk de `README.md` modificado por esta feature está acotado a la sección `## Deploy`. |
| R30 | Documentado en §6 "Deudas admitidas". |
| R31 | **PASS** — el test de R20 ahora pasa (ver §5). `./init.sh` exit 0. |
| R32 | Este archivo. |
| R33 | Acknowledgment T18: el implementer NO cambia `feature_list.json`. La feature se mantiene en `in_progress` hasta la review. |

---

## 4. Tabla de scores Lighthouse — corrida verde (post scope extendido)

Corrida real (Chrome headless, `npm start` en puerto 3000, Lighthouse
13.4.0, 2026-06-11 ~21:40 local):

| Ruta                                            | Performance | Accessibility | Best Practices | SEO | Console Errors |
|-------------------------------------------------|-------------|----------------|----------------|-----|----------------|
| `/`                                             | 98          | 96             | 96             | 100 | 0              |
| `/work/bismarck-sabaton-lyrics-video`           | 98          | 96             | 96             | **100** | 0          |

Thresholds del spec (R16):

| Métrica          | Mínimo |
|------------------|--------|
| performance      | ≥ 90 (local) |
| accessibility    | ≥ 95 |
| bestPractices    | ≥ 95 |
| seo              | ≥ 95 |
| errorsInConsole  | = 0  |

**Resultado:** 8/8 scores PASS. `errorsInConsole = 0` en ambas
páginas. `projectDetail.seo` pasó de 92 → 100 tras la corrección de
la regla TODO de `description`.

### Comparación con la corrida bloqueada anterior

| Página            | Métrica  | Antes (bloqueada) | Después (verde) | Δ   |
|-------------------|----------|-------------------|------------------|-----|
| home              | Perf     | 92                | 98               | +6  |
| home              | A11y     | 96                | 96               | 0   |
| home              | BP       | 96                | 96               | 0   |
| home              | SEO      | 100               | 100              | 0   |
| projectDetail     | Perf     | 98                | 98               | 0   |
| projectDetail     | A11y     | 96                | 96               | 0   |
| projectDetail     | BP       | 96                | 96               | 0   |
| projectDetail     | **SEO**  | **92**            | **100**          | **+8** |

La variación de Performance en home (+6) es ruido normal de la
máquina entre corridas; no es atribuible al cambio de `description`
(esa rama solo afecta SEO).

Comando exacto usado:

```bash
npm run build
node scripts/lighthouse-audit.mjs
```

JSON resumen versionado: `progress/lighthouse-results.json`.

---

## 5. Output del último `./init.sh`

```
[OK]    typecheck pasa
[OK]    lint pasa (single pre-existing warning en src/components/about/ToolsGrid.tsx)
[OK]    Todos los tests pasan
        Test Files  39 passed (39)
             Tests  209 passed (209)
[OK]    Entorno listo. Puedes empezar a trabajar.
```

Baseline previa: 208/209 (con `tests/lighthouse-results.test.ts >
projectDetail meets all score thresholds` fallando). Tras los cambios
del scope extendido: 209/209 PASS.

---

## 6. Deudas admitidas y documentadas (R30, R32.4)

Estas deudas NO se resuelven en #13 y quedan declaradas:

- **YouTube cookie warnings (R30).** Los embeds de YouTube emiten
  warnings de cookies third-party en la consola del browser. Lighthouse
  los clasifica como severidad `warning` (no `error`); `errors-in-console`
  reporta 0 en ambas páginas. Aceptado.
- **`i18n_layout` (R28).** `lang="en"` en `<html>` y skip link
  "Skip to content" en inglés. Diferido a feature futura. Esta feature
  preserva ambos.
- **Foto de perfil placeholder** (deuda heredada #10). No bloquea
  Lighthouse pero queda pendiente.
- **Metadata TODO en fixtures de producción** (heredado #8). La regla
  TODO original se actualizó en #13 para sintetizar `description`
  (ver §2). El render visible de `role`, `client` y `tags` con prefijo
  TODO se mantiene oculto (R12 de #8 sin cambios). Cuando el usuario
  complete `summary` real en los 4 `.mdx`, el fallback sintético se
  desactiva automáticamente.
- **OG image placeholder** (heredado #12). PNG generado por script,
  reemplazable cuando Luciano provea branding.

---

## 7. Nota local vs Vercel real (R16)

Lighthouse local mide:

- Sin CDN (todos los assets servidos por `npm start`).
- Sin compresión Brotli (Next.js sirve gzip por default).
- Sin edge caching.
- Con CPU/red del implementer.

Performance local típicamente subestima respecto a Vercel real en
3-5 puntos. La corrida verde dio Performance 98 (home) y 98
(projectDetail). En Vercel real se esperan ≥ 95 en ambos casos. Los
thresholds local ya están ajustados a ≥ 90 para reflejar esto (R16).

---

## 8. Smoke test (T15)

Realizado por el script automatizado:

- `/` cargó con HTTP 200, 0 console errors.
- `/work/bismarck-sabaton-lyrics-video` cargó con HTTP 200, 0 console
  errors.
- `<meta name="description">` ahora presente en ambas páginas (con la
  cadena sintética para el slug TODO).
- El favicon `/icon.svg` aparece en `next build` output como ruta
  estática.
- `npm run build` exit 0; rutas en producción preservadas (R31).

Smoke manual diferido al humano para verificación visual del favicon
en la pestaña del browser, responsive 360/768/1280, y Tab navigation.

---

## 9. Status de rutas en `next build`

```
Route (app)                                   Size  First Load JS
┌ ○ /                                      1.49 kB         112 kB
├ ○ /_not-found                              131 B         103 kB
├ ○ /about                                   485 B         108 kB
├ ○ /contact                                 802 B         103 kB
├ ○ /icon.svg                                  0 B            0 B
├ ○ /robots.txt                              131 B         103 kB
├ ○ /sitemap.xml                             131 B         103 kB
├ ƒ /work                                    173 B         111 kB
└ ● /work/[slug]                           1.49 kB         112 kB
    ├ /work/bismarck-sabaton-lyrics-video
    ├ /work/correccion-de-color
    ├ /work/short-3d-horror-animation
    └ /work/transformers-fan-made-intro
```

Sin regresión respecto a la baseline. Warning único pre-existente:
`<img>` en `src/components/about/ToolsGrid.tsx` (no introducido por
#13).

---

## 10. Resumen ejecutivo

- Todas las optimizaciones del scope inicial se aplicaron (preconnect,
  favicon SVG, themeColor, `## Deploy` en README, script Lighthouse,
  JSON versionado, 5 archivos de test nuevos, `.gitignore` actualizado).
- 8/8 scores Lighthouse cumplen R16 tras aplicar el scope extendido
  autorizado por el humano (sintetizar `description` cuando `summary`
  empieza con TODO en lugar de dejarla `undefined`).
- 6 archivos extra fueron tocados (3 de código + 3 de specs); cada uno
  documentado en §1 y §2 con razón y referencia cruzada a #8 R15
  y #12 R26.
- `./init.sh` PASS verde con 209/209 tests.
- Feature lista para review.

**Salida:** `implemented`.
