# Design — `deploy_and_lighthouse`

> Decisiones técnicas previas a tocar código. Esta feature es híbrida:
> ~30% código (preconnect, favicon, themeColor), ~50% proceso (script
> de auditoría, README, evidencia versionada), ~20% verificación
> (tests Vitest que blindan el CI gate). Toda decisión se justifica
> contra el acceptance de `feature_list.json` (#13) y las restricciones
> de `docs/architecture.md` y `CLAUDE.md`.

---

## 1. Resumen de la solución

1. Añadir un favicon SVG mínimo (`src/app/icon.svg`) — Next 15 lo
   sirve automáticamente como `/icon.svg`. Lighthouse Best Practices
   lo exige.
2. Insertar tres `<link rel="preconnect">` en `<head>` del
   `RootLayout` para los hosts de YouTube/Vimeo/i.ytimg. Mejora LCP
   en home (showreel) y en `/work/[slug]`.
3. Exportar `viewport` (`export const viewport: Viewport`) en
   `src/app/layout.tsx` con `themeColor` apuntando al token dark del
   design system. Lighthouse Best Practices puede penalizar su
   ausencia.
4. Crear `scripts/lighthouse-audit.mjs`: orquesta `npm start` en
   background, espera, corre `npx lighthouse@latest` contra `/` y
   `/work/<slug>` (slug dinámico), extrae scores, escribe
   `progress/lighthouse-results.json` con shape estable.
5. Versionar SOLO el JSON resumen (~1 KB). `.gitignore` excluye los
   reportes crudos (~1 MB cada uno).
6. Crear tests Vitest (5 archivos nuevos) que blindan el contrato:
   scores, README, favicon, preconnect, themeColor. El test de
   scores lee el JSON committed; NO corre Lighthouse en CI.
7. Ampliar el README en la sección `Deploy` (líneas ~173-183) sin
   reescribir nada más.

**No entran en scope:**
- Cambios en `<VideoEmbed>` (ya optimizado con click-to-play +
  `prefers-reduced-motion`).
- `manifest.json` (overkill, no es PWA).
- Lazy-load más agresivo del iframe (la regresión de UX no compensa
  el delta de LCP).
- Corregir la deuda `i18n_layout` (`lang="en"`).
- Cambios en `next.config.ts` (los headers de cache de Vercel
  funcionan por default; CSP no es bloqueante).
- `vercel.json` (defaults bastan).
- Modificación de tests existentes (R26 lo prohíbe).

---

## 2. Archivos a crear / modificar

### 2.1. Nuevos

| Path                                          | Tipo        | Propósito |
|-----------------------------------------------|-------------|-----------|
| `src/app/icon.svg`                            | SVG asset   | Favicon servido por App Router (R7, R8). |
| `scripts/lighthouse-audit.mjs`                | Node script | Orquesta build + npm start + Lighthouse + escribe JSON resumen (R13, R14). |
| `progress/lighthouse-results.json`            | JSON 1 KB   | Evidencia versionada de scores (R15). Lo genera el script. |
| `tests/lighthouse-results.test.ts`            | Vitest      | Asserta thresholds contra el JSON (R20, R21). |
| `tests/readme-deploy.test.ts`                 | Vitest      | Asserta la sección Deploy del README (R22). |
| `tests/favicon.test.ts`                       | Vitest      | Asserta presencia + validez del favicon (R23). |
| `tests/layout-preconnect.test.tsx`            | Vitest      | Asserta los 3 preconnects en `<RootLayout>` (R24). |
| `tests/layout-theme-color.test.ts`            | Vitest      | Asserta `viewport.themeColor` (R25). |

### 2.2. Modificados (cambios acotados)

| Path                  | Cambio |
|-----------------------|--------|
| `src/app/layout.tsx`  | Añadir 3 `<link rel="preconnect">` dentro del `<html>` (Next acepta `<head>` implícito; los `<link>` se colocan como hijos directos del `<head>` que React infiere, NO dentro del `<body>`). Añadir `export const viewport: Viewport = { themeColor: "#0B0B0F" }`. NO se modifica el `metadata` global ni el `lang="en"` ni el skip link. |
| `README.md`           | Ampliar la sección `## Deploy` existente (líneas ~173–183) con: tabla de env vars (declarando "ninguna"), bullet `npm run build` antes del deploy, mención literal a "framework preset" Next.js, sub-bloque sobre `node scripts/lighthouse-audit.mjs`. |
| `.gitignore`          | Añadir `progress/lighthouse-raw-*.json` para excluir los reportes crudos. |

### 2.3. NO se modifican (R27, R28)

- `content/` — intacto.
- `src/lib/` — intacto.
- `src/components/` — intacto (incluyendo `<VideoEmbed>`).
- `src/styles/` — intacto.
- `next.config.ts` — intacto.
- `package.json`, `package-lock.json` — intactos (R18).
- Cualquier test pre-existente — intacto (R26).

---

## 3. Firmas nuevas

### 3.1. `src/app/icon.svg`

Asset, no firma. Contenido propuesto (monograma "LO" sobre fondo
oscuro, ≤ 1 KB):

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#0B0B0F"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="system-ui, sans-serif" font-weight="700"
        font-size="28" fill="#FAFAFA">LO</text>
</svg>
```

Decisión: SVG en lugar de PNG porque (a) es escalable sin pérdida
para futuros tamaños, (b) Lighthouse lo acepta como favicon válido,
(c) pesa < 1 KB sin script auxiliar de generación. Si el browser
target no soporta `dominant-baseline` (no relevante en navegadores
modernos), la `y` está ajustada para fallback razonable.

### 3.2. `src/app/layout.tsx` — nueva export `viewport`

```ts
import type { Metadata, Viewport } from "next";

// ... (metadata existente intacta)

export const viewport: Viewport = {
  themeColor: "#0B0B0F",
};
```

Y dentro del JSX, justo después de `<html ...>` y antes de
`<body>`, agregar un `<head>` explícito con los 3 preconnects:

```tsx
<html lang="en" className={...}>
  <head>
    <link
      rel="preconnect"
      href="https://www.youtube-nocookie.com"
      crossOrigin="anonymous"
    />
    <link
      rel="preconnect"
      href="https://i.ytimg.com"
      crossOrigin="anonymous"
    />
    <link
      rel="preconnect"
      href="https://player.vimeo.com"
      crossOrigin="anonymous"
    />
  </head>
  <body>
    ...
  </body>
</html>
```

Decisión técnica: Next 15 App Router permite `<head>` explícito en
el `RootLayout` y lo fusiona con la metadata. NO se usa la API
`metadata.other` porque `preconnect` no está en el shape de
`Metadata` y requiere `crossOrigin`. La alternativa (un
componente `<PreconnectHints>` cliente con `useEffect`) se rechaza
en §6.

### 3.3. `scripts/lighthouse-audit.mjs` — interfaz CLI

Invocación:
```bash
node scripts/lighthouse-audit.mjs            # default thresholds, ambas páginas
node scripts/lighthouse-audit.mjs --port 4000 # override del puerto
```

Exit codes:
- `0` — todos los thresholds pasaron + JSON escrito.
- `1` — algún score por debajo del threshold o `errorsInConsole > 0`.
- `2` — error de orquestación (build ausente, server no levantó,
  Lighthouse falló).

Salida en stdout: log estructurado con cada score y verde/rojo por
threshold. Salida en disco:
- `progress/lighthouse-results.json` (versionado, R15).
- `progress/lighthouse-raw-home.json` (raw Lighthouse, ignorado).
- `progress/lighthouse-raw-project.json` (raw Lighthouse, ignorado).

Dependencias del script: solo Node built-ins (`node:child_process`,
`node:fs`, `node:path`, `node:http`, `node:fs/promises`). `npx
lighthouse@latest` se invoca como subprocess; no se importa nada de
`lighthouse` en JS (R18). El script resuelve el slug del primer
proyecto leyendo `content/projects/` directamente (similar al
patrón usado por el content loader pero sin importar `src/lib/` —
para evitar mezclar capas; lee filesystem con `fs.readdirSync`,
filtra `.mdx`, ordena alfabéticamente, toma el primero. Es
suficiente para "auditar /work/<slug> con un slug real" sin
depender del orden por year.)

### 3.4. Tests Vitest — shape

Todos los tests nuevos son Vitest + Testing Library cuando aplica.

- `tests/lighthouse-results.test.ts` — `it("scores meet thresholds", ...)`, `it("home has zero console errors", ...)`, `it("projectDetail has zero console errors", ...)`, `it("JSON shape matches contract", ...)`, `it("fails with actionable message when results JSON is missing", ...)`.
- `tests/readme-deploy.test.ts` — `it("README has Deploy section", ...)`, `it("Deploy section mentions Vercel", ...)`, `it("Deploy section mentions npm run build", ...)`, `it("Deploy section declares no environment variables required", ...)`.
- `tests/favicon.test.ts` — `it("src/app/icon.svg exists", ...)`, `it("favicon is valid SVG", ...)`, `it("favicon size is <= 4KB", ...)`.
- `tests/layout-preconnect.test.tsx` — `it("renders three preconnect link tags", ...)`, `it("each preconnect has crossOrigin anonymous", ...)`. Se hace renderizando `<RootLayout>{...}</RootLayout>` con `render()` y consultando los `<link>` resultantes vía `container.querySelectorAll('link[rel="preconnect"]')`. Si Testing Library no inyecta el `<html>`/`<head>` del RootLayout (porque renderiza dentro de un contenedor DOM), el test usa una estrategia alternativa: importar el módulo, obtener el JSX, y recorrerlo programáticamente — el spec deja la implementación abierta al implementer pero la aserción final es invariante.
- `tests/layout-theme-color.test.ts` — `it("exports viewport with themeColor matching hex pattern", ...)`. Importa `viewport` desde `@/app/layout` y assertea `expect(viewport.themeColor).toMatch(/^#[0-9a-fA-F]{3,6}$/)`.

---

## 4. Excepciones / errores

- **Script falla por build ausente:** exit code 2 + mensaje
  `Run "npm run build" first.`
- **Script falla por puerto ocupado:** exit code 2 + mensaje
  `Port 3000 is in use. Stop the conflicting process and retry.`
- **Script falla por slug ausente en content/:** exit code 2 +
  mensaje `No project found in content/projects/. Cannot audit /work/[slug].`
- **Test de scores con JSON ausente (R21):** mensaje exacto
  `progress/lighthouse-results.json not found. Run: node scripts/lighthouse-audit.mjs`. Implementado con `expect(fs.existsSync(path)).toBe(true)` con `assert message` custom o usando `expect.fail(message)`.
- **Lighthouse devuelve un score < threshold:** test falla con
  `expect(score).toBeGreaterThanOrEqual(threshold)`. El error de
  Vitest muestra naturalmente el delta.

No se introducen excepciones custom (no aplica un patrón nuevo de
errores de dominio en esta feature).

---

## 5. Trazabilidad anticipada `R<n>` → archivo / test

| Requirement | Archivo afectado                              | Test |
|-------------|-----------------------------------------------|------|
| R1, R2, R3, R4 | `README.md` (sección Deploy)               | `tests/readme-deploy.test.ts` |
| R5             | (ausencia de `vercel.json`)                | `tests/readme-deploy.test.ts` puede incluir `it("vercel.json is absent")` opcional, o se omite. **Decisión:** se omite el test, R5 se verifica por inspección del repo y por la ausencia en `git status`. |
| R6             | (preventivo)                               | Sin test (R6 pasa trivialmente). |
| R7, R8         | `src/app/icon.svg`                         | `tests/favicon.test.ts` |
| R9             | `src/app/layout.tsx` (JSX `<head>`)        | `tests/layout-preconnect.test.tsx` |
| R10            | `src/app/layout.tsx` (`export viewport`)   | `tests/layout-theme-color.test.ts` |
| R11            | (ausencia de manifest)                     | Sin test (R11 es negativo, pasa trivialmente). |
| R12            | (no se toca `<VideoEmbed>`)                | Sin test (R12 es negativo). Reviewer verifica diff. |
| R13, R14       | `scripts/lighthouse-audit.mjs`             | El script se ejecuta una vez por el implementer; los resultados producen el JSON que el test R20 lee. |
| R15            | `progress/lighthouse-results.json`         | `tests/lighthouse-results.test.ts` (shape check). |
| R16, R17       | `progress/lighthouse-results.json`         | `tests/lighthouse-results.test.ts` (thresholds). |
| R18            | `package.json`, `package-lock.json`        | Sin test automático. Reviewer verifica `git diff` vacío. |
| R19            | `.gitignore`                               | Sin test directo. Reviewer verifica entrada. |
| R20, R21       | `tests/lighthouse-results.test.ts`         | Ese mismo archivo (R20/R21 son requirements de tests). |
| R22            | `tests/readme-deploy.test.ts`              | Ese mismo archivo. |
| R23            | `tests/favicon.test.ts`                    | Ese mismo archivo. |
| R24            | `tests/layout-preconnect.test.tsx`         | Ese mismo archivo. |
| R25            | `tests/layout-theme-color.test.ts`         | Ese mismo archivo. |
| R26            | (regla de proceso)                         | Reviewer verifica `git diff tests/` para archivos pre-#13. |
| R27, R28       | (regla de proceso)                         | Reviewer verifica `git diff` de paths prohibidos. |
| R29            | (regla de proceso)                         | Reviewer verifica diff del README acotado a la sección Deploy. |
| R30            | `progress/impl_deploy_and_lighthouse.md`   | Reviewer verifica el listado de deudas. |
| R31            | (regla de proceso)                         | `./init.sh` exit 0 al cerrar. |
| R32, R33       | `progress/impl_deploy_and_lighthouse.md`, `feature_list.json` | Reviewer verifica. |

---

## 6. Alternativas descartadas

### 6.1. (Decisión 1) Vercel preview deployment como fuente de verdad de Lighthouse

Considerado: hacer que el implementer ejecute `vercel deploy --prod`
y corra Lighthouse contra la URL pública. Más fiel al entorno real
de producción (CDN, Brotli, edge cache).

**Rechazado** porque:
- Requiere credenciales Vercel autenticadas en la máquina del
  implementer. No hay acceso a esas credenciales desde el subagente.
- La URL del preview es volátil; no se puede versionar.
- El reporte resultante depende del estado del CDN en ese momento
  (no reproducible).
- El acceptance original dice "Lighthouse en producción" pero NO
  exige "deploy en Vercel preview". `npm start` sobre el build de
  producción local es "producción" en el sentido estricto
  (NODE_ENV=production, sin HMR, asset hashing aplicado).

**Mitigación de la pérdida:** Performance se ajusta a ≥ 90 local (R16)
con nota en `impl_deploy_and_lighthouse.md` documentando que el
score real en Vercel será típicamente ≥ 95. Si el humano quiere
endurecer esto a futuro (ejecutar Lighthouse contra el preview de
Vercel manualmente y commitear el JSON), es un retrofit trivial:
solo cambia el `environment` en el JSON resumen.

### 6.2. (Decisión 3) Commitear los reportes Lighthouse crudos completos

Considerado: commitear `lighthouse-raw-home.json` (~1 MB) y
`lighthouse-raw-project.json` (~1 MB) junto al resumen.

**Rechazado** porque:
- Bloat del repo (~2 MB por corrida, varias corridas en la vida
  del proyecto).
- Los reportes incluyen timestamps y métricas que cambian
  ligeramente cada vez → diffs gigantes en cada re-corrida.
- El reviewer solo necesita los 4 scores + `errorsInConsole`, NO
  el dump completo de Lighthouse.

**Mitigación:** se versiona solo el resumen (`lighthouse-results.json`,
~1 KB) y el `.gitignore` excluye los reportes crudos. Si en el
futuro alguien necesita el reporte completo, lo regenera con
`node scripts/lighthouse-audit.mjs`.

### 6.3. (Decisión 4) Saltar los tests Vitest y dejar el script como única verificación

Considerado: no escribir `tests/lighthouse-results.test.ts`; confiar
en que el implementer ejecuta el script manualmente.

**Rechazado** porque:
- Sin test Vitest, `./init.sh` no captura una regresión futura. Si
  alguien cambia una optimización y los scores caen, nadie se entera
  hasta el próximo deploy.
- El CI gate del proyecto (R31) exige que `./init.sh` valide la
  feature. Sin test, el cumplimiento de R16 depende de la disciplina
  del implementer.
- El costo de añadir el test es trivial (1 archivo, 5 `it`s).

### 6.4. (Decisión 7) Favicon PNG generado por script (patrón OG)

Considerado: replicar el patrón de `scripts/generate-og-default.mjs`
para producir un PNG 32×32 sin deps.

**Rechazado** porque:
- SVG es más simple (sin script auxiliar, sin chunks PNG manuales).
- SVG es escalable; PNG fija el tamaño.
- Lighthouse acepta ambos formatos como favicon.
- Si en el futuro Luciano provee branding profesional, reemplazar un
  SVG es trivial.

### 6.5. (Decisión 8) Reemplazar el showreel iframe por poster + click manual SIEMPRE

Considerado: mostrar siempre poster + botón "Play"; cargar el
iframe solo on-click. Mejor LCP (no se descarga el JS de YouTube
en el initial load).

**Rechazado** porque:
- El comportamiento actual del `<VideoEmbed>` ya respeta
  `prefers-reduced-motion`. Los usuarios sin esa preferencia
  esperan ver el reel autoplay.
- Es un cambio invasivo en `<VideoEmbed>` que reabre un archivo
  cerrado en #6 y obligaría a actualizar tests existentes (viola
  R26).
- El preconnect (R9) compensa la mayor parte del costo de red del
  iframe; LCP improvement de un click-to-play global es marginal
  con preconnect activo.
- Si Performance local llega a ≥ 90 con la solución actual, no
  hay justificación para invadir el componente.

### 6.6. (Decisión 9) Verificación manual de "sin errores en consola"

Considerado: que el implementer abra DevTools en el smoke test y
documente "Console limpia" en `impl_*.md` con screenshot.

**Rechazado** porque:
- No es reproducible. Cada corrida puede ver warnings distintos.
- Lighthouse ya expone un audit `errors-in-console` que devuelve
  un score binario y la lista de errores. Es la fuente de verdad
  más auditable.
- El script (R14, paso 5) extrae ese conteo y lo escribe en el
  JSON; el test (R20) lo assertea.

### 6.7. Componente cliente con `useEffect` para inyectar preconnects

Considerado: crear `src/components/PreconnectHints.tsx` con
`"use client"` y `useEffect(() => { document.head.append(...) }, [])`.

**Rechazado** porque:
- Es contrario a `docs/architecture.md` regla 1 ("Server Components
  por defecto"). No hay razón observable (estado, evento, API
  browser) que justifique `"use client"`.
- Los preconnects en `useEffect` se inyectan tarde (post-hydration);
  el browser pierde la ventana de oportunidad para preconectar
  durante el HTML streaming.
- Next 15 permite `<head>` explícito en el `RootLayout` — ese es el
  camino idiomático.

### 6.8. Endurecer Performance a ≥ 95 local

Considerado: exigir Performance ≥ 95 en local sin ajuste. Si no se
alcanza, escalar como `blocked`.

**Rechazado** (por ahora) porque:
- Local sin CDN es un peor escenario que Vercel real. Exigir 95
  local sobre-restringe.
- El acceptance original dice "en producción", no "en local". La
  intención del acceptance es Vercel producción, donde 95 es
  alcanzable.
- Ajustar a ≥ 90 local con nota documentada es honesto y trazable.

Si el implementer obtiene ≥ 95 Performance local sin esfuerzo (con
solo preconnect), R16 sigue cumpliéndose (≥ 90 es threshold mínimo,
no upper bound). Se documenta el score real en el impl report.

---

## 7. Riesgos y mitigaciones

| Riesgo                                                                                     | Mitigación |
|--------------------------------------------------------------------------------------------|------------|
| Lighthouse local da Performance 87 (< 90) y el implementer no puede subirlo sin tocar componentes | Escalar como `blocked` en `progress/spec_deploy_and_lighthouse.md`. NO ajustar threshold sin aprobación humana. |
| El script `lighthouse-audit.mjs` falla en CI por falta de Chrome headless                  | Documentar en README que el script requiere Chrome instalado localmente. El JSON se versiona, así que el test de Vitest pasa sin necesidad de re-correr el script. |
| `npx lighthouse@latest` descarga ~50 MB on demand y es lento                               | Aceptable: el implementer lo corre 1 vez para generar el JSON. Tests no lo re-corren. |
| YouTube/Vimeo emiten warnings de cookies en consola                                         | R30 los clasifica como warnings (no errors). El audit `errors-in-console` de Lighthouse cuenta solo severidad `error`. |
| Test de preconnect frágil porque depende del render de `<RootLayout>` con `<html>`/`<head>` | El test inspecciona el JSX renderizado o el DOM resultante. Si Testing Library no procesa el `<html>` correctamente, el test alternativo lee el archivo `src/app/layout.tsx` como string y verifica las cadenas. La aserción final (los 3 hrefs + crossOrigin) es invariante. |
| El favicon SVG no se sirve en ciertos browsers viejos                                       | Aceptable: target del portfolio son browsers modernos. Si se requiere `.ico` legacy, retrofit posterior. |

---

## 8. Definición de hecho (DoD)

La feature está `done` cuando:

1. Los 8 archivos nuevos existen (favicon, script, JSON resumen, 5 tests).
2. Los 3 archivos modificados (`src/app/layout.tsx`, `README.md`, `.gitignore`) tienen los cambios acotados según §2.2.
3. `progress/lighthouse-results.json` cumple R15 + R16 + R17 (medido contra el build local de R14).
4. `npm test` muestra 192 (pre-#13) + 5 nuevos = ~197 tests verdes (algún `it()` extra dentro de los 5 archivos puede subir el conteo).
5. `./init.sh` exit 0 (R31).
6. `progress/impl_deploy_and_lighthouse.md` cumple R32 + R33.
7. Reviewer confirma trazabilidad y diff acotado (R26, R27, R28, R29).
