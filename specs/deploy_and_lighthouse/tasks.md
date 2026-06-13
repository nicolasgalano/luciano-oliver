# Tasks — `deploy_and_lighthouse`

> Orden estricto. Cada task es atómico y referencia los `R<n>` que
> cubre. El implementer marca `[x]` al completar y registra
> trazabilidad en `progress/impl_deploy_and_lighthouse.md`.
>
> Baseline previa: 192 tests verdes post-#12. Tras esta feature el
> conteo esperado es ~197 (5 archivos de test nuevos, cada uno con
> ~1–3 `it`s).

---

## Fase 1 — Optimizaciones de código en el layout

- [x] T1 — En `src/app/layout.tsx`, añadir un `<head>` explícito como
  primer hijo de `<html>` (antes de `<body>`) con tres
  `<link rel="preconnect">`: `https://www.youtube-nocookie.com`,
  `https://i.ytimg.com`, `https://player.vimeo.com`. Cada `<link>`
  con `crossOrigin="anonymous"`. NO mover, eliminar ni modificar
  el skip link, el `<SiteHeader>`, el `<main>`, el `<SiteFooter>`
  ni el `lang="en"` (R28). Cubre: R9.

- [x] T2 — En `src/app/layout.tsx`, añadir
  `export const viewport: Viewport = { themeColor: "#0B0B0F" };`
  (importar `Viewport` desde `"next"`). NO modificar el `metadata`
  global existente. Cubre: R10.

- [x] T3 — Crear `tests/layout-preconnect.test.tsx` con dos `it`:
  (a) renderiza/inspecciona el JSX de `<RootLayout>` y verifica
  que existen 3 `<link rel="preconnect">` con los hrefs exactos de
  R9; (b) cada link tiene `crossOrigin="anonymous"`. Cubre: R24.

- [x] T4 — Crear `tests/layout-theme-color.test.ts` que importe
  `viewport` desde `@/app/layout` y assertee
  `expect(viewport.themeColor).toMatch(/^#[0-9a-fA-F]{3,6}$/)`.
  Cubre: R25.

## Fase 2 — Favicon

- [x] T5 — Crear `src/app/icon.svg` con el monograma "LO" sobre
  fondo `#0B0B0F` y texto `#FAFAFA`, usando el template SVG del
  `design.md` §3.1. El archivo DEBE tener atributo
  `xmlns="http://www.w3.org/2000/svg"` en `<svg>` raíz y pesar
  ≤ 4 KB. Cubre: R7, R8.

- [x] T6 — Crear `tests/favicon.test.ts` con tres `it`:
  (a) `src/app/icon.svg` existe en disco;
  (b) el contenido incluye `<svg` y el atributo
      `xmlns="http://www.w3.org/2000/svg"`;
  (c) tamaño en disco ≤ 4096 bytes. Cubre: R23.

## Fase 3 — Script de auditoría Lighthouse

- [x] T7 — Crear `scripts/lighthouse-audit.mjs` siguiendo el contrato
  de `design.md` §3.3 + R14. El script DEBE:
  1. Verificar que `.next/` existe; si no, exit 2.
  2. Resolver el primer slug leyendo `content/projects/*.mdx`
     con `fs.readdirSync`, filtrando `.mdx`, ordenando
     alfabéticamente; tomar el primero (sin importar `@/lib/`).
  3. Lanzar `npm start` en background (spawn con `detached: false`,
     `stdio: ["ignore","pipe","pipe"]`).
  4. Poll `http://localhost:3000/` hasta HTTP 200, timeout 30s.
  5. Ejecutar `npx --yes lighthouse@latest <url> --output=json
     --output-path=progress/lighthouse-raw-home.json
     --chrome-flags="--headless=new --no-sandbox"
     --quiet` para home, y análogamente para
     `http://localhost:3000/work/<slug>`.
  6. Parsear ambos JSON: extraer
     `categories.performance.score * 100`,
     `categories.accessibility.score * 100`,
     `categories["best-practices"].score * 100`,
     `categories.seo.score * 100`. Redondear a entero.
  7. Extraer `audits["errors-in-console"].details.items.length`
     (o equivalente; si el audit es `notApplicable`, contar como 0).
  8. Escribir `progress/lighthouse-results.json` con el shape exacto
     de R15.
  9. Cerrar el server (kill del pid).
 10. Comparar contra thresholds de R16; exit 1 si alguno falla,
     exit 0 si todos pasan.
  El script SOLO usa Node built-ins (`node:child_process`,
  `node:fs`, `node:path`, `node:http`, `node:fs/promises`).
  Cubre: R13, R14.

- [x] T8 — Añadir entrada en `.gitignore`:
  `progress/lighthouse-raw-*.json`. Verificar que el patrón cubre
  ambos archivos raw que produce el script (home + projectDetail).
  Cubre: R19.

- [x] T9 — Ejecutar `npm run build` localmente y verificar exit 0.
  Cubre: R31 (precondición del script).

- [x] T10 — Ejecutar `node scripts/lighthouse-audit.mjs`. Verificar
  que:
  (a) escribe `progress/lighthouse-results.json` con el shape de
      R15;
  (b) todos los scores de cada página cumplen R16
      (accessibility ≥ 95, bestPractices ≥ 95, seo ≥ 95,
      performance ≥ 90, errorsInConsole = 0);
  (c) exit code 0.
  SI alguno falla por debajo del threshold ENTONCES PARAR e
  investigar: ¿el preconnect entró? ¿el favicon se sirve? ¿hay un
  error de hidratación nuevo? Si tras diagnóstico no se puede subir,
  escalar como `blocked` en `progress/spec_deploy_and_lighthouse.md`
  (NO ajustar thresholds). Cubre: R15, R16, R17.

## Fase 4 — Test de scores

- [x] T11 — Crear `tests/lighthouse-results.test.ts` con
  ≥ 4 `it`s:
  (a) `progress/lighthouse-results.json` existe (si no, mensaje
      `progress/lighthouse-results.json not found. Run: node scripts/lighthouse-audit.mjs`);
  (b) shape: ambas páginas (`home`, `projectDetail`) presentes con
      todos los campos requeridos por R15;
  (c) thresholds: cada score de cada página cumple R16 — usar
      `expect(...).toBeGreaterThanOrEqual(...)` separado por
      métrica para que el output de fallo identifique qué score
      falló;
  (d) `errorsInConsole === 0` para ambas páginas.
  Cubre: R20, R21.

## Fase 5 — README (sección Deploy)

- [x] T12 — Ampliar la sección `## Deploy` en `README.md` (líneas
  ~173–183) con (sin reescribir el resto):
  1. Mantener los 5 bullets existentes (conectar repo, framework
     preset, build command, output directory, env vars).
  2. Antes del paso 1, añadir un bullet/parágrafo que mencione
     literalmente `npm run build` como verificación local previa.
  3. Reescribir el bullet de env vars para que contenga la cadena
     explícita "ninguna variable de entorno" (o "sin variables de
     entorno") y, opcional, una tabla vacía con encabezado
     "Variables de entorno requeridas" + "(ninguna actualmente)".
  4. Verificar que el bullet existente que dice "Sin variables de
     entorno necesarias" satisface R4; si ya lo hace, NO se
     duplica.
  5. Añadir, debajo del bloque de Vercel, un sub-bloque titulado
     `### Auditoría Lighthouse` (o equivalente) que documente:
     - cómo correr el script (`node scripts/lighthouse-audit.mjs`);
     - prerequisito: Chrome instalado;
     - archivo de salida versionado:
       `progress/lighthouse-results.json`;
     - nota sobre la diferencia local vs Vercel real.
  No tocar ninguna otra sección del README (R29). Cubre: R1, R2,
  R3, R4.

- [x] T13 — Crear `tests/readme-deploy.test.ts` con ≥ 4 `it`s:
  (a) README incluye una sección con heading que contenga `Deploy`
      (case-insensitive, regex `/^#{1,6}\s+.*deploy/im`);
  (b) la sección contiene la cadena `Vercel`;
  (c) la sección contiene la cadena `npm run build`;
  (d) la sección declara explícitamente la ausencia de env vars
      (busca en la sección alguno de: "ninguna variable", "sin
      variables", "no environment variables", "no env vars" —
      case-insensitive).
  Implementación: leer `README.md` con `fs.readFileSync`,
  extraer la sección Deploy (desde el heading hasta el próximo
  heading de igual o menor nivel), y assertear. Cubre: R22.

## Fase 6 — Verificación final

- [x] T14 — Ejecutar `./init.sh` localmente. Confirmar:
  - typecheck OK;
  - lint OK sin warnings;
  - `npm test` muestra ~197 tests verdes (baseline 192 + 5 nuevos);
  - `npm run build` exit 0 sin warnings de Next.
  Cubre: R31.

- [x] T15 — Smoke test en `npm run build && npm start`:
  navegar `/`, `/work`, `/work/<slug>` (cualquiera de los 4
  publicados), `/about`, `/contact`. Abrir DevTools / Consola y
  verificar:
  (a) cero errors severidad `error`;
  (b) los warnings de YouTube cookies (si aparecen) se clasifican
      como warnings — documentar en impl report;
  (c) responsive en 360/768/1280 px;
  (d) Tab navigation: foco visible en todos los interactivos;
  (e) el favicon `LO` aparece en la pestaña del browser.
  Cubre: R30 (cookies como warnings), R7/R8 (favicon visible).

- [x] T16 — Sanity check de scope (R27, R28, R29):
  - `git diff content/` → vacío.
  - `git diff src/lib/` → vacío.
  - `git diff src/components/` → vacío.
  - `git diff src/styles/` → vacío.
  - `git diff next.config.ts` → vacío.
  - `git diff package.json package-lock.json` → vacío (R18).
  - Para tests existentes pre-#13: `git diff tests/<archivo>` →
    vacío para todo archivo no nuevo (R26).
  - `git diff README.md` → solo cambios en la sección `Deploy`
    (R29).
  - `git diff src/app/layout.tsx` → solo añadir `<head>` con 3
    preconnects + nueva export `viewport` (R28).
  - `vercel.json` ausente (R5).
  Cubre: R5, R18, R26, R27, R28, R29.

## Fase 7 — Documentación de cierre

- [x] T17 — Escribir `progress/impl_deploy_and_lighthouse.md` con:
  1. Lista de archivos creados/modificados.
  2. Tabla de trazabilidad completa `R<n>` → test concreto (o
     "evidencia versionada" para los `R<n>` que cubre el JSON).
  3. Tabla legible con los 8 scores (4 por página) +
     `errorsInConsole` por página, copiada del JSON de R15.
  4. Reporte del smoke test (T15) con bullets verificados.
  5. Listado de deudas que NO se resuelven aquí:
     - YouTube cookie warnings clasificados como warnings (R30).
     - `lang="en"` y skip link en inglés (deuda `i18n_layout`,
       R28).
     - Foto de perfil placeholder (deuda heredada de #10).
     - Metadata TODO en fixtures de producción (heredado de #8).
     - OG image placeholder (heredado de #12).
  6. Nota explícita sobre la diferencia Performance local vs
     Vercel (R16).
  7. Output del último `./init.sh` (resumen).
  Cubre: R32.

- [x] T18 — Verificar que `feature_list.json` se actualizará a
  `done` SOLO tras aprobación del reviewer. El implementer NO
  cambia el status directamente; deja la feature en `in_progress`
  hasta la review. El leader hace la transición a `done` tras
  review aprobada. (Esta task es de proceso, no produce archivo;
  el implementer la marca [x] como acknowledgment.) Cubre: R33.
