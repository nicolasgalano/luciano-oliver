# Requirements — `deploy_and_lighthouse`

> Feature de cierre del portfolio. Documenta el flujo de despliegue en
> Vercel, materializa optimizaciones de Performance/SEO/A11y necesarias
> para alcanzar el budget Lighthouse, y deja evidencia versionada de los
> scores reproducible desde cualquier máquina vía
> `npm run build && npm start`.
>
> EARS estricto. Cada `R<n>` debe ser verificable por al menos un test
> automatizado o por una pieza de evidencia versionada en el repo. Las
> verificaciones que dependen de un browser real (CLS visual, fluidez
> animaciones) se delegan al smoke test documentado en
> `progress/impl_deploy_and_lighthouse.md` y NO se asumen como `R<n>`
> aquí.

---

## Sección A — Documentación del deploy

### R1
El sistema DEBE incluir en `README.md` una sección titulada `Deploy`
(case-insensitive) que documente el flujo de despliegue en Vercel.

### R2
La sección `Deploy` de `README.md` DEBE mencionar explícitamente el
comando `npm run build` como paso de verificación local previo al
deploy.

### R3
La sección `Deploy` de `README.md` DEBE incluir, en el mismo bloque, la
mención literal `Vercel` como plataforma de destino y al menos una
referencia textual a "framework preset" o "Next.js" (autodetectado).

### R4
La sección `Deploy` de `README.md` DEBE declarar el estado actual de
variables de entorno requeridas: una entrada que indique
explícitamente que NO se requieren variables de entorno
(p. ej. "ninguna variable de entorno requerida" / "sin variables de
entorno"). Cuando se introduzcan variables en features futuras, esta
sección DEBE ampliarse.

### R5
El sistema NO DEBE incluir un archivo `vercel.json` en la raíz del
repositorio. Los defaults de Next.js 15 en Vercel son suficientes para
las rutas declaradas (`/`, `/work`, `/work/[slug]`, `/about`,
`/contact`, `/sitemap.xml`, `/robots.txt`).

### R6
SI en el futuro se introduce un archivo `vercel.json` ENTONCES el
sistema DEBE garantizar que el archivo es JSON sintácticamente válido
(parseable por `JSON.parse`) y que su presencia está justificada por
un comentario en el commit message o en `design.md`. (Esta requirement
queda como contrato preventivo; el test asociado pasa trivialmente
mientras el archivo no exista — R6 NO falla por ausencia.)

---

## Sección B — Favicon

### R7
El sistema DEBE incluir un favicon servido por Next.js App Router como
`src/app/icon.svg`. El archivo DEBE ser SVG válido (`<svg>` raíz con
atributo `xmlns="http://www.w3.org/2000/svg"`) y tamaño en disco ≤ 4 KB.

### R8
CUANDO Next.js construye el sitio, el sistema DEBE servir el favicon
declarado en R7 como `/icon.svg` (ruta resuelta por la convención de
App Router de archivos `icon.{svg,png,ico}` colocados en `src/app/`).
La verificación es: el archivo existe en disco en `src/app/icon.svg`.

---

## Sección C — Optimizaciones de Lighthouse (código)

### R9
El sistema DEBE declarar en `src/app/layout.tsx`, dentro del `<head>`
implícito del documento, hints de conexión `<link rel="preconnect">`
para los tres orígenes de terceros usados por los embeds de video y
sus thumbnails:

- `https://www.youtube-nocookie.com`
- `https://i.ytimg.com`
- `https://player.vimeo.com`

Cada `<link>` DEBE incluir el atributo `crossOrigin="anonymous"` (los
embeds son cross-origin).

### R10
El sistema DEBE declarar en la `metadata` global de `src/app/layout.tsx`
un campo `themeColor` (o equivalente exportado vía
`export const viewport: Viewport` con `themeColor`) con un color del
design system (recomendado: el background dark token, p. ej.
`#0B0B0F`).

### R11
El sistema NO DEBE introducir un `manifest.json` ni convertir el sitio
en PWA. (Out of scope: el portfolio es estático y no requiere
instalabilidad.)

### R12
El sistema NO DEBE modificar el `<VideoEmbed>` existente. La
estrategia click-to-play con `prefers-reduced-motion` y el iframe
diferido ya cubren el LCP del showreel. Cualquier optimización de
video adicional queda fuera de scope.

---

## Sección D — Auditoría Lighthouse automatizada

### R13
El sistema DEBE incluir un script ejecutable
`scripts/lighthouse-audit.mjs` que automatice la auditoría Lighthouse
contra el build de producción local.

### R14
CUANDO se ejecuta `node scripts/lighthouse-audit.mjs`, el script DEBE
realizar, en orden:

1. Verificar que existe un build de producción (`.next/` presente). Si
   no, salir con exit code != 0 y mensaje `Run "npm run build" first`.
2. Iniciar `npm start` en background, escuchando en el puerto 3000.
3. Esperar a que el server responda con HTTP 200 en `/` (máximo 30s
   de polling). Si timeout, exit code != 0 y mensaje claro.
4. Ejecutar `npx --yes lighthouse@latest <url>` para `/` y para
   `/work/<primer-slug-publicado>` (el script DEBE resolver el slug
   dinámicamente desde el primer entry de `getAllProjects()` o
   equivalente; NO se hardcodea ningún slug).
5. Parsear los dos JSON de salida y extraer los 4 scores
   (performance, accessibility, best-practices, seo) más el conteo de
   `errors-in-console` (audit `errors-in-console` de Lighthouse).
6. Escribir el resumen en `progress/lighthouse-results.json` con el
   shape de R15.
7. Cerrar el server `npm start` (kill del pid).
8. Salir con exit code 0 si todos los thresholds de R16 pasan, exit
   code 1 si alguno falla.

### R15
El archivo `progress/lighthouse-results.json` DEBE existir, ser JSON
parseable, y tener exactamente este shape:

```json
{
  "generatedAt": "<ISO-8601 timestamp>",
  "lighthouseVersion": "<semver string>",
  "environment": "local-npm-start",
  "pages": {
    "home": {
      "url": "http://localhost:3000/",
      "scores": {
        "performance": <0–100 integer>,
        "accessibility": <0–100 integer>,
        "bestPractices": <0–100 integer>,
        "seo": <0–100 integer>
      },
      "errorsInConsole": <0+ integer>
    },
    "projectDetail": {
      "url": "http://localhost:3000/work/<slug>",
      "scores": {
        "performance": <0–100 integer>,
        "accessibility": <0–100 integer>,
        "bestPractices": <0–100 integer>,
        "seo": <0–100 integer>
      },
      "errorsInConsole": <0+ integer>
    }
  }
}
```

Las claves son exactamente como se muestran (`bestPractices` en
camelCase, NO `best-practices`).

### R16
El sistema DEBE pasar los siguientes thresholds **en el build local
`npm run build && npm start`**, medidos por el script de R13 y
registrados en el JSON de R15:

| Métrica          | Threshold mínimo |
|------------------|------------------|
| accessibility    | ≥ 95             |
| bestPractices    | ≥ 95             |
| seo              | ≥ 95             |
| performance      | ≥ 90 (local)     |
| errorsInConsole  | = 0              |

Threshold ajustado para `performance` (≥ 90 local en vez de ≥ 95):
Lighthouse local sin CDN ni compresión Brotli subestima Performance
respecto a Vercel. Los otros 3 scores no dependen de la red y se
exigen al ≥ 95 acceptance original. La documentación de scores en
`progress/impl_deploy_and_lighthouse.md` DEBE incluir nota explicando
esta diferencia.

### R17
Los thresholds de R16 DEBEN aplicarse independientemente a las dos
páginas auditadas (home y project detail). SI alguna página individual
falla un threshold ENTONCES el script de R13 DEBE salir con exit code
1.

### R18
El sistema NO DEBE agregar `lighthouse` ni ninguna otra librería
adicional a `package.json` ni a `package-lock.json`. La invocación
DEBE hacerse exclusivamente vía `npx --yes lighthouse@latest` (descarga
on-demand). `git diff package.json package-lock.json` DEBE estar
vacío al cerrar la feature.

### R19
El sistema DEBE incluir, en el `.gitignore` del repo, una entrada que
excluya los reportes JSON crudos de Lighthouse (p. ej.
`progress/lighthouse-raw-*.json` o `.lighthouseci/`) para evitar
commitear archivos de ~1 MB. SOLO el resumen
`progress/lighthouse-results.json` (R15) se versiona.

---

## Sección E — Tests automatizados (CI gate)

### R20
El sistema DEBE incluir un test Vitest en
`tests/lighthouse-results.test.ts` que lea
`progress/lighthouse-results.json` y assertee:

- El archivo existe y es JSON parseable.
- El shape coincide con R15 (las dos páginas presentes con todos los
  campos requeridos).
- Cada score de cada página cumple el threshold de R16.
- `errorsInConsole` es 0 para ambas páginas.

### R21
SI `progress/lighthouse-results.json` no existe ENTONCES el test de
R20 DEBE fallar con un mensaje accionable que indique exactamente
cómo regenerarlo (p. ej. `Run: node scripts/lighthouse-audit.mjs`).
El test NO DEBE intentar correr Lighthouse por sí mismo (evita CI
costoso y flaky).

### R22
El sistema DEBE incluir un test en `tests/readme-deploy.test.ts` que
lea `README.md` y verifique:

- Existe una sección con encabezado que contenga `Deploy`
  (case-insensitive).
- La sección menciona `Vercel`.
- La sección menciona `npm run build`.
- La sección declara explícitamente la ausencia de variables de
  entorno requeridas (busca alguno de: "ninguna variable", "sin
  variables", "no environment variables", "no env vars").

### R23
El sistema DEBE incluir un test en `tests/favicon.test.ts` que
verifique:

- Existe el archivo `src/app/icon.svg`.
- El archivo es SVG válido sintácticamente: contiene la cadena
  literal `<svg` y el atributo `xmlns="http://www.w3.org/2000/svg"`.
- El tamaño en disco es ≤ 4 KB (4096 bytes).

### R24
El sistema DEBE incluir un test en `tests/layout-preconnect.test.tsx`
que renderice `<RootLayout>` (o consulte el JSX del layout
directamente) y verifique:

- Existen tres elementos `<link rel="preconnect">` con `href` igual
  a los tres orígenes declarados en R9.
- Cada link incluye `crossOrigin="anonymous"`.

### R25
El sistema DEBE incluir un test en `tests/layout-theme-color.test.ts`
que importe el `metadata` (o `viewport`) de `src/app/layout.tsx` y
verifique que el campo `themeColor` (en `Metadata` o `Viewport`)
está presente y es un string que match-ea el patrón
`/^#[0-9a-fA-F]{3,6}$/`.

### R26
SI un test existente (pre-#13) cambia su aserción para acomodar las
modificaciones de esta feature ENTONCES el reviewer DEBE rechazar el
cierre. Las únicas modificaciones permitidas a tests existentes son:
(a) añadir nuevos `it(...)` blocks; (b) actualizar imports si un
módulo fue movido (no aplica en esta feature).

---

## Sección F — Restricciones de scope

### R27
El sistema NO DEBE modificar archivos en `content/`, `src/lib/`,
`src/components/` (excepto el caso explícito de
`src/app/layout.tsx` declarado en R9 y R10), ni `src/styles/`.

### R28
El sistema NO DEBE corregir la deuda heredada `i18n_layout`
(`lang="en"` en `<html>`, skip link `Skip to content` en inglés). Esa
deuda se difiere a una feature futura. Cualquier cambio en
`src/app/layout.tsx` debe preservar el `lang="en"` actual.

### R29
El sistema NO DEBE reescribir el `README.md` existente. Solo se
permite:
- Ampliar la sección `Deploy` ya presente (líneas 173–183 actuales).
- Añadir, si es necesario, una subsección sobre cómo correr la
  auditoría Lighthouse (`scripts/lighthouse-audit.mjs`).
- Toda otra sección del README queda intacta (diff debe limitarse al
  área de Deploy).

### R30
DONDE las herramientas de YouTube o Vimeo emitan warnings en consola
relacionados con cookies de terceros o storage access, el sistema
DEBE clasificarlos como warnings (no errors) y documentarlos como
deuda admisible en `progress/impl_deploy_and_lighthouse.md`. El test
R20 mide `errors-in-console` (audit ID exacto), que cuenta solo
errores severidad `error`, NO warnings.

### R31
CUANDO el reviewer cierre la feature, `./init.sh` DEBE terminar con
exit code 0:
- `npm run typecheck` PASS.
- `npm run lint` PASS sin warnings.
- `npm test` PASS — baseline 192 tests previos + tests nuevos de R20,
  R22, R23, R24, R25 (esperado: ~197 tests totales).
- `npm run build` exit 0 sin warnings de Next.

---

## Sección G — Documentación de cierre

### R32
El implementer DEBE escribir `progress/impl_deploy_and_lighthouse.md`
con, como mínimo:

1. Mapa de trazabilidad `R<n>` → test concreto (formato del proyecto,
   ver `docs/specs.md`).
2. Tabla legible con los 4 scores + errorsInConsole para cada página
   (home y project detail), copiada del JSON de R15.
3. Smoke test documentado: smoke navegando por `/`, `/work`,
   `/work/<slug>`, `/about`, `/contact` en producción local
   (`npm run build && npm start`); verificar consola sin errors;
   responsive 360/768/1280; foco visible con Tab.
4. Listado explícito de deudas conocidas que NO se resuelven en esta
   feature: YouTube cookie warnings (R30), `i18n_layout`
   (`lang="en"`), foto de perfil pendiente, metadata TODO en
   fixtures de producción.
5. Nota sobre la diferencia esperada de Performance entre local y
   Vercel real (R16).

### R33
El implementer DEBE marcar la feature como `done` en
`feature_list.json` SOLO cuando: (a) R20 + R22 + R23 + R24 + R25
pasan en `npm test`; (b) `./init.sh` retorna exit 0; (c) el reviewer
aprueba el cierre.

---

## Mapa de cobertura de acceptance original

Los 5 ítems del acceptance original de `feature_list.json` quedan
cubiertos así:

| Acceptance original                                                              | Requirements |
|----------------------------------------------------------------------------------|--------------|
| README documenta `npm run build` local, deploy Vercel, env vars                  | R1, R2, R3, R4, R22, R29 |
| `vercel.json` mínimo si necesita override (o ausente si defaults bastan)         | R5, R6 |
| Lighthouse ≥ 95 Perf/A11y/BP/SEO en home y `/work/[slug]`                        | R13, R14, R15, R16, R17, R20 (con ajuste de Performance local declarado en R16) |
| Sin errores en consola del browser en producción                                 | R20 (`errorsInConsole = 0`), R30 |
| Documentación de scores en `progress/impl_deploy_and_lighthouse.md`              | R32 |
