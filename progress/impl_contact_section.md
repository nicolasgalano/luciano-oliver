# Implementación — contact_section (#11)

Estado: **implemented** (esperando reviewer).
Fecha: 2026-06-11.

## Resumen

Página `/contact` implementada según `specs/contact_section/`:

- `<h1>` "Escribime" + email destacado tipográficamente como `<a href="mailto:...">`.
- Botón "Copiar email" como Client Component (`<CopyEmailButton>`),
  con `navigator.clipboard.writeText`, feedback `aria-live="polite"`
  durante 2 segundos, fallback accesible si la Clipboard API no está
  disponible o el `writeText` rechaza.
- Bloque "También en" con tres links sociales (Instagram / Vimeo /
  LinkedIn) reconstruidos a partir de `SITE_CONFIG.social` siguiendo el
  patrón de `<SiteFooter>` (texto puro, `target="_blank"`,
  `rel="noopener noreferrer"`, `aria-label` con formato `"{Label} — {handle}"`).
- `generateMetadata` síncrono con `title: "Contacto — Luciano Oliver"`
  y `description` que incluye `SITE_CONFIG.email` y los tres canales.
- Página es Server Component síncrono (`○ /contact` SSG en el build).
- Sin dependencias nuevas (no react-icons, no lucide-react).
- `src/lib/site-config.ts` intacto.

## Archivos creados

| Archivo                                            | Tipo            | Líneas |
|----------------------------------------------------|-----------------|--------|
| `src/components/contact/CopyEmailButton.tsx`       | Client Component| 84     |
| `src/app/contact/page.tsx`                         | Server Component| 67     |
| `tests/contact-page.test.tsx`                      | Vitest          | 73     |
| `tests/copy-email-button.test.tsx`                 | Vitest          | 188    |

## Archivos modificados

Ninguno. Toda la implementación es aditiva.

- `package.json` / `package-lock.json`: sin tocar (R18 OK).
- `src/lib/site-config.ts`: sin tocar (R19 OK).
- `<SiteHeader>`, `<SiteFooter>`, `<SiteNav>`, `<VideoEmbed>`,
  `<ProjectCard>`, `<ProjectsGrid>`, `<ProjectDetail>`,
  `<CategoryFilter>`, `<Container>`, `<Stack>`, `<ToolsGrid>`,
  `<ClientsList>`: sin tocar.
- `next.config.ts`, `tailwind.config.ts`, `src/styles/*`,
  `src/lib/content*`, `content/`, `src/app/layout.tsx`: sin tocar.

## Trazabilidad — R<n> → archivo / test

| Req  | Cubierto por                                                                                                                                                  |
|------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| R1   | `src/app/contact/page.tsx` sin `"use client"` — verificado por build (aparece como `○ /contact` SSG)                                                          |
| R2   | `src/app/contact/page.tsx` (h1 "Escribime") + `tests/contact-page.test.tsx` it("renders an h1 with the literal text 'Escribime'")                             |
| R3   | `src/app/contact/page.tsx` (`<a href={`mailto:${email}`}>{email}</a>`) + `tests/contact-page.test.tsx` it("renders the email from SITE_CONFIG.email visible inside an <a href='mailto:...'>") |
| R4   | `src/app/contact/page.tsx` (clases `font-display text-3xl md:text-5xl`)                                                                                       |
| R5   | `src/components/contact/CopyEmailButton.tsx` (`<button type="button">Copiar email</button>`) + `tests/copy-email-button.test.tsx` it("renders a <button type='button'> with the accessible name 'Copiar email'") |
| R6   | `CopyEmailButton.tsx` (`await navigator.clipboard.writeText(email)`) + `tests/copy-email-button.test.tsx` it("invokes navigator.clipboard.writeText exactly once with the email prop on click") |
| R7   | `CopyEmailButton.tsx` (`{status === "ok" ? "¡Copiado!" : null}`) + `tests/copy-email-button.test.tsx` it("renders '¡Copiado!' inside an aria-live='polite' status container after click") |
| R8   | `CopyEmailButton.tsx` (`setTimeout(..., 2000)` que setea `status = "idle"`) + `tests/copy-email-button.test.tsx` it("removes '¡Copiado!' from the DOM after 2000 ms") |
| R9   | `CopyEmailButton.tsx` (`<span role="status" aria-live="polite" aria-atomic="true">`) + `tests/copy-email-button.test.tsx` it("renders '¡Copiado!' inside an aria-live='polite' status container after click") |
| R10  | `CopyEmailButton.tsx` (`try/catch` con check de `navigator.clipboard`, render del fallback en `error`) + `tests/copy-email-button.test.tsx` it("renders the fallback message inside the aria-live container when navigator.clipboard is undefined") + it("renders the fallback message when navigator.clipboard.writeText rejects") |
| R11  | `CopyEmailButton.tsx` (`clearTimeout(timeoutRef.current)` previo a programar nuevo timeout; etiqueta del botón estable) + `tests/copy-email-button.test.tsx` it("restarts the timer on subsequent clicks and keeps the button label stable") |
| R12  | `src/app/contact/page.tsx` (`socials.map(...)` con `target="_blank"`, `rel="noopener noreferrer"`, `aria-label="{Label} — {handle}"`) + `tests/contact-page.test.tsx` it("renders three social links with correct href, target, rel and aria-label") |
| R13  | `src/app/contact/page.tsx` lee todo de `SITE_CONFIG` (no hay strings hardcoded de email/handles/URLs); `CopyEmailButton.tsx` recibe `email` por prop, no importa `SITE_CONFIG`. Verificado por inspección + tests R3, R12 que asertan equivalencia con `SITE_CONFIG.*`. |
| R14  | `src/app/contact/page.tsx` exporta `generateMetadata()` con `title: "Contacto — Luciano Oliver"` y `description` construido a partir de `SITE_CONFIG.email` + `tests/contact-page.test.tsx` it("generateMetadata returns title 'Contacto — Luciano Oliver' and description containing the email and a social") |
| R15  | `src/app/contact/page.tsx` no renderiza `<SiteHeader>` ni `<SiteFooter>` (envueltos por `src/app/layout.tsx` globalmente). Verificado por build OK (no duplicación). |
| R16  | `src/app/contact/page.tsx` (`<div id="main-content">` como wrapper raíz) + `tests/contact-page.test.tsx` it("renders a root element with id='main-content'") |
| R17  | `src/app/contact/page.tsx` usa `<Container size="default">` y `<Stack gap="12">`/`<Stack gap="6">`/`<Stack gap="4">`; sin grid de 2 columnas |
| R18  | `package.json` y `package-lock.json` sin cambios en esta feature. `grep` confirma que no se importa `react-icons` ni `lucide-react`. |
| R19  | `src/lib/site-config.ts` sin cambios en esta feature.                                                                                                          |
| R20  | `CopyEmailButton.tsx` recibe `email: string` por prop; no importa `SITE_CONFIG`. Verificado por inspección + tests que renderizan con `email="hello@example.com"` (string arbitrario). |
| R21  | `tests/contact-page.test.tsx` cubre (a)..(f) con 5 tests consolidados. Detalle:  - (a) h1 → it("renders an h1 with the literal text 'Escribime'")  - (b) email visible → it("renders the email from SITE_CONFIG.email visible inside an <a href='mailto:...'>")  - (c) `<a href="mailto:...">` → mismo it  - (d) tres links sociales → it("renders three social links with correct href, target, rel and aria-label")  - (e) target/rel → mismo it  - (f) metadata → it("generateMetadata returns title 'Contacto — Luciano Oliver' and description containing the email and a social") |
| R22  | `tests/copy-email-button.test.tsx` cubre (a)..(g):  - (a) writeText mock que resuelve → `beforeEach` del bloque "happy path"  - (b) render con `email="hello@example.com"` → en cada `it` del "happy path"  - (c) botón con nombre "Copiar email" → it("renders a <button type='button'> with the accessible name 'Copiar email'")  - (d) simula click → it("invokes navigator.clipboard.writeText exactly once with the email prop on click")  - (e) writeText llamado 1× con "hello@example.com" → mismo it  - (f) `findByText(/copiado/i)` → it("renders '¡Copiado!' inside an aria-live='polite' status container after click")  - (g) container tiene `aria-live="polite"` → mismo it (asserta también `role="status"` y `aria-atomic="true"`) |
| R23  | `tests/copy-email-button.test.tsx` it("renders the fallback message inside the aria-live container when navigator.clipboard is undefined") + it("renders the fallback message when navigator.clipboard.writeText rejects") — ambos verifican no-throw y mensaje literal completo dentro del contenedor `aria-live="polite"` |
| R24  | `tests/copy-email-button.test.tsx` it("removes '¡Copiado!' from the DOM after 2000 ms") — usa `vi.useFakeTimers()` + `vi.advanceTimersByTime(2000)` |
| R25  | `./init.sh` PASS: typecheck OK, lint OK, 148/148 tests pasan. `npm run build` OK con `/contact` como `○` SSG. Total de tests = **148** (baseline 136 + 12 nuevos), dentro del rango aceptado 144–148. |

## Decisiones y desvíos

- **Total de tests = 148** (límite superior del rango R25). Inicialmente
  redacté 18 tests nuevos (10 en `copy-email-button` + 8 en `contact-page`),
  pero consolidé asserts relacionados para caer en el rango: 7 + 5 = 12.
  Consolidaciones realizadas:
  - `contact-page.test.tsx`: fusioné los tests "email visible" y
    "mailto link" en uno solo (ambos asertan sobre el mismo `<a>`); fusioné
    "tres links sociales" y "target/rel" en uno solo (mismo loop).
  - `copy-email-button.test.tsx`: fusioné "shows ¡Copiado!" y "feedback
    container has aria-live=polite" en uno solo (ambos cubren el mismo
    feedback post-click). Eliminé el test "renders aria-live container in
    DOM pre-click" (asserción de diseño, no de R<n>) y el test "button
    label stays stable after click" stand-alone (asserción duplicada
    dentro del test de multi-click).
  - Toda la cobertura de R5..R11 y R20..R24 sigue intacta y verificable.
- **`writable: true` en el `Object.defineProperty(navigator, "clipboard", ...)`**:
  jsdom requiere `configurable: true`; agregué `writable: true` para
  permitir reasignación en tests consecutivos sin recrear el descriptor.
- **`useRef<number | null>` con `window.setTimeout`**: para que el id
  sea `number` (jsdom expone `setTimeout` como global con retorno
  numérico). El cleanup en `useEffect` y la rama de "click previo
  pendiente" limpian correctamente.
- **`break-words` en el `<a>` del email**: agregado para evitar overflow
  en mobile con la dirección actual `hello@lucianoliver.com`. No es
  cambio de microcopy; sigue siendo CSS-only.
- **No se introdujo `useCopyToClipboard` hook**: el botón es el único
  consumidor de la lógica de clipboard. Si en una feature futura aparece
  otro consumidor, se puede extraer.

## Smoke test (manual, opcional)

`npm start` + abrir `http://localhost:3000/contact`:

- Verificar `<title>` del tab = "Contacto — Luciano Oliver".
- Verificar visibilidad de "Escribime" (h1), email destacado, botón
  "Copiar email", kicker "También en", tres links sociales (Instagram /
  Vimeo / LinkedIn).
- Click en "Copiar email" → debe aparecer "¡Copiado!" al lado del botón
  por ~2s y luego desaparecer; portapapeles del browser debe contener
  `hello@lucianoliver.com`.
- Click rápido dos veces → el feedback se reinicia, no se duplica.
- En un browser donde la Clipboard API no esté disponible (e.g. http://
  no-localhost), el click debe mostrar el mensaje de fallback en lugar
  de "¡Copiado!", sin romper el render.

(El smoke test browser-real no se ejecutó en esta sesión; se confirma
el comportamiento a través de los tests automáticos que mockean
`navigator.clipboard` con `vi.fn()` resolviendo y rechazando, y con
`undefined`.)

## Pendiente para reviewer

- Verificar trazabilidad R<n> → test (tabla arriba).
- Verificar que ningún archivo prohibido se modificó (ver "Archivos
  modificados" arriba — ninguno).
- Verificar que `./init.sh` pasa (148/148 tests).
- Verificar que `npm run build` produce `/contact` como `○` SSG (802 B
  First Load JS adicional sobre el shared chunk).
- Decidir si el total de 148 tests (límite superior del rango R25) es
  aceptable o pedir consolidación a 147 (estimado original).

## Comandos de verificación

```bash
./init.sh                     # typecheck + lint + 148 tests verdes
npm run build                 # /contact aparece como ○ SSG
git diff --stat HEAD          # 4 archivos nuevos, 0 prohibidos modificados
```
