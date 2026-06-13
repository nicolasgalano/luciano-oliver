# Review — feature #11 contact_section

**Veredicto:** APPROVED

Implementación verificada contra `specs/contact_section/{requirements,design,tasks}.md`.

## Verificación de reglas duras de la feature

- `git diff package.json package-lock.json` — los cambios visibles son pre-existentes de features previas (no commiteadas). Cero deltas atribuibles a esta feature; ni `react-icons` ni `lucide-react` ni nuevas deps. (R18 OK)
- `git diff src/lib/site-config.ts` — vacío. (R19 OK)
- `git diff src/components/{site-header,site-footer,site-nav,video-embed,project-card,projects-grid,project-detail,category-filter,about}/ src/components/Container.tsx src/components/Stack.tsx` — vacío.
- `git diff next.config.ts tailwind.config.ts src/styles/ src/app/layout.tsx src/lib/content.ts src/lib/content-schema.ts content/` — diffs pre-existentes de features previas (mismo PR no commiteado); cero cambios nuevos en esta feature.
- `grep "use client" src/app/contact/` → cero ocurrencias en `page.tsx`. El único `"use client"` está en `src/components/contact/CopyEmailButton.tsx:1`. (R1 OK)
- `grep "Copy email|Copied!|Get in touch" src/app/contact/ src/components/contact/` → cero (exit 1). Cero residuos en inglés.
- Microcopy ES exacto confirmado: `"Escribime"` (h1, `page.tsx:30`), `"Copiar email"` (`CopyEmailButton.tsx:66`), `"¡Copiado!"` (`CopyEmailButton.tsx:74`), fallback completo (`CopyEmailButton.tsx:13`), `"También en"` (`page.tsx:47`), `"Contacto — Luciano Oliver"` (`page.tsx:10`).
- `grep "site-config|SITE_CONFIG" src/components/contact/CopyEmailButton.tsx` → cero. El componente recibe `email` por prop. (R20 OK)
- `grep "instagram.com|vimeo.com|linkedin.com" src/app/contact/page.tsx` → cero. Las URLs se leen de `SITE_CONFIG.social.*`. (R13 OK)
- `id="main-content"` presente en wrapper raíz (`page.tsx:24`). (R16 OK)
- Feedback span con `role="status"`, `aria-live="polite"`, `aria-atomic="true"`, clase `min-h-[1.5rem]`. El span está siempre montado; solo el contenido se condiciona por `status`. (R9, Decisión 3 OK)
- Estado `idle | ok | error` (`CopyEmailButton.tsx:5,16`), `useRef<number | null>` (l. 17), `useEffect` cleanup (l. 19-26), `clearTimeout` previo en `scheduleReset` (l. 29-30) y al inicio de `handleClick` (l. 39-42), `FEEDBACK_TIMEOUT_MS = 2000` (l. 11). Tras 2s `setStatus("idle")` remueve el contenido del DOM (no oculta con CSS). (R8, R11 OK)
- `try/catch` con check defensivo de `typeof navigator`, `!navigator.clipboard`, `typeof writeText !== "function"` (l. 43-55). Cualquier fallo → `status = "error"`. (R10 OK)
- Tres `<a>` socials con `target="_blank"` + `rel="noopener noreferrer"` + `aria-label` formato `{Label} — {handle}` (`page.tsx:54-57`).
- Email como `<a href={`mailto:${email}`}>` (`page.tsx:32-37`) con clases display destacadas. (R3, R4 OK)
- `generateMetadata` síncrona devuelve `{ title, description }`. Description incluye `${SITE_CONFIG.email}` y menciona Instagram, Vimeo y LinkedIn. Cero OG/Twitter/canonical. (R14, Decisión 8 OK)
- Tests con fake timers: `vi.useFakeTimers()` en `beforeEach` (l. 74), `vi.useRealTimers()` en `afterEach` (l. 80), `vi.advanceTimersByTime(2000)` en el test de R24 (l. 96). (R24 OK)
- Test fallback: dos `it` separados — `clipboard = undefined` (l. 140-155) y `writeText` que rechaza (l. 157-174), ambos con `expect(...).not.toThrow()` y `findByText` del mensaje literal. (R23 OK)
- Test de la página: h1 "Escribime", email visible, `<a href="mailto:...">`, tres links a socials con URLs de `SITE_CONFIG.social.*`, `target="_blank"` + `rel` con noopener/noreferrer. (R21 OK)

## Trazabilidad requirements ↔ tests

- R1: [x] `src/app/contact/page.tsx` sin `"use client"`; build muestra `○ /contact` (Static).
- R2: [x] `contact-page.test.tsx::it("renders an h1 with the literal text 'Escribime'")`.
- R3: [x] `contact-page.test.tsx::it("renders the email from SITE_CONFIG.email visible inside an <a href='mailto:...'>")`.
- R4: [x] Clases `font-display text-3xl md:text-5xl` en `page.tsx:34` (verificación visual).
- R5: [x] `copy-email-button.test.tsx::it("renders a <button type='button'> with the accessible name 'Copiar email'")`.
- R6: [x] `copy-email-button.test.tsx::it("invokes navigator.clipboard.writeText exactly once with the email prop on click")`.
- R7: [x] `copy-email-button.test.tsx::it("renders '¡Copiado!' inside an aria-live='polite' status container after click")`.
- R8: [x] `copy-email-button.test.tsx::it("removes '¡Copiado!' from the DOM after 2000 ms")`.
- R9: [x] mismo test que R7 (asserta `aria-live="polite"`, `role="status"`, `aria-atomic="true"`).
- R10: [x] dos tests del bloque "fallback when clipboard is unavailable" (undefined + rejects).
- R11: [x] `copy-email-button.test.tsx::it("restarts the timer on subsequent clicks and keeps the button label stable")`.
- R12: [x] `contact-page.test.tsx::it("renders three social links with correct href, target, rel and aria-label")`.
- R13: [x] tests R3 y R12 asertan igualdad con `SITE_CONFIG.*` (no strings hardcoded).
- R14: [x] `contact-page.test.tsx::it("generateMetadata returns title 'Contacto — Luciano Oliver' and description containing the email and a social")`.
- R15: [x] `page.tsx` no renderiza `<SiteHeader>`/`<SiteFooter>` (verificado por inspección; layout global los envuelve).
- R16: [x] `contact-page.test.tsx::it("renders a root element with id='main-content'")`.
- R17: [x] `<Container size="default">` + `<Stack gap="12|6|4">` en `page.tsx`; sin grid de 2 columnas.
- R18: [x] `package.json`/`package-lock.json` sin cambios atribuibles a esta feature; grep negativo de `react-icons`/`lucide-react`.
- R19: [x] `git diff src/lib/site-config.ts` vacío.
- R20: [x] firma `CopyEmailButton({ email }: { email: string })`; grep negativo de `SITE_CONFIG`.
- R21: [x] `tests/contact-page.test.tsx` (5 tests consolidados que cubren a..f).
- R22: [x] `tests/copy-email-button.test.tsx` bloque "happy path" (3 tests cubren a..g).
- R23: [x] dos `it` del bloque "fallback" (undefined + rejects).
- R24: [x] `it("removes '¡Copiado!' from the DOM after 2000 ms")` con `vi.useFakeTimers()` + `vi.advanceTimersByTime(2000)`.
- R25: [x] `./init.sh` PASS — typecheck OK, lint OK, build OK con `/contact` ○ SSG, 148/148 tests verdes (baseline 136 + 12 nuevos = 148; dentro del rango 144–148).

## Tasks completas

- T1: [x] (CopyEmailButton creado)
- T2: [x] (page.tsx creado)
- T3: [x] (contact-page.test.tsx — 5 tests)
- T4: [x] (happy path tests)
- T5: [x] (timer test con fake timers)
- T6: [x] (fallback tests, undefined + rejects)
- T7: [x] (multi-click test)
- T8: [x] (`./init.sh` verde, 148/148, build con `/contact` ○)
- T9: [x] (trazabilidad documentada en `progress/impl_contact_section.md`)

## Checkpoints

- C1: [x]
- C2: [x]
- C3: [x] (único `"use client"` en CopyEmailButton, justificado por estado/event/navigator; cero deps nuevas)
- C4: [x] (24 archivos de test, 148 tests verdes, typecheck/lint/build OK)
- C5: [x]
- C6: [x] (specs presentes, EARS estricto, 25 R<n> cubiertos)
- C7: [n/a en esta feature — no aplica directamente; foco visible vía clases hover/focus-visible, contraste vía tokens del DS heredados; smoke test browser-real no ejecutado pero documentado en impl report)

## Conteo de tests

- Total final: **148 tests** (24 archivos), dentro del rango 144–148 establecido en R25.
- Tests nuevos en esta feature: 12 (5 en `contact-page.test.tsx` + 7 en `copy-email-button.test.tsx`).

## Resultado

Implementación cumple los 25 requirements y las 9 tasks. `./init.sh` PASS, `npm run build` PASS con `/contact` marcado como `○` (Static). Trazabilidad completa, microcopy ES exacto, cero deps nuevas, cero archivos prohibidos modificados.

**APPROVED -> #11 contact_section**
