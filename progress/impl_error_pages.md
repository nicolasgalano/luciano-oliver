# Implementación error_pages

## Estado

- Tareas completadas automatizadas: 12/14 (T1–T10, T13, T14).
- Tareas manuales (smoke en navegador): 2/14 pendientes — T11 y T12
  son explícitamente "manual, no automatizada" en `tasks.md` y quedan
  para el reviewer (requieren `npm run dev` interactivo). Documentado
  en sección "Pendiente para el reviewer".
- `./init.sh`: **PASS** (typecheck OK, lint OK, 67 tests en 12 archivos
  todos verdes — incluidos los 11 nuevos de error_pages).
- `npm run build`: **PASS** (`/_not-found` prerenderizado estático,
  127 B + 103 kB First Load JS — sin sorpresas).
- Deps añadidas: **ninguna en esta feature**. (Nota: `git diff package.json`
  muestra `gray-matter` y `zod` agregados, pero son de features
  anteriores —#3 `content_schema` y posiblemente #4— porque el repo
  solo tiene "First commit" en git y todo el progreso post-scaffold
  está unstaged. R18 no se viola por esta sesión: ni `not-found.tsx`
  ni `error.tsx` importan paquetes nuevos.)

## Archivos creados/modificados

- `src/app/not-found.tsx` (nuevo, 40 líneas, **Server Component**).
  Renderiza glyph decorativo `"404"` con `aria-hidden="true"
  role="presentation"`, `<h1>` "Esta página no existe.", párrafo de
  soporte, dos `<Link>` (`/` y `/work`) con clase compartida
  `CTA_CLASS` + flecha `→` decorativa. Layout `<Container size="narrow">`
  dentro de `<Stack direction="column" gap="6">` dentro de un wrapper
  `flex min-h-[60vh] items-center justify-center py-16 md:py-24`. Cero
  `style={{}}`, cero hex, cero `max-w-[]`, cero metadata, cero chrome
  duplicado.
- `src/app/error.tsx` (nuevo, 56 líneas, **Client Component**). Primera
  línea `"use client";`. Default export `ErrorPage({ error, reset })`
  con tipo `error: Error & { digest?: string }`. `useEffect(() => {
  console.error(error); }, [error])` antes del return. Mismo esqueleto
  visual que `not-found.tsx` con glyph `"Error"`, h1 "Algo salió mal.",
  párrafo de soporte y dos acciones: `<button type="button" onClick={()
  => reset()}>` "Intentar de nuevo →" + `<Link href="/">` "Volver al
  inicio →". El JSX NO referencia `error.message`, `error.stack` ni
  `error.digest`.
- `tests/not-found.test.tsx` (nuevo, 5 tests). `afterEach(cleanup)`.
  Cubre: glyph `"404"` con `aria-hidden="true"`; h1 con
  `textContent` exacto "Esta página no existe."; link primario a `/`
  vía name `/volver al inicio/i`; link secundario a `/work` vía name
  `/ver los proyectos/i`; sin nodos `<pre>`/`<code>` ni texto
  `/stack/i`/`/error:/i`.
- `tests/error-page.test.tsx` (nuevo, 6 tests). `beforeEach`
  instala `vi.spyOn(console, "error").mockImplementation(() => {})`;
  `afterEach` ejecuta `cleanup()` + `vi.restoreAllMocks()` (R17).
  Cubre: glyph `"Error"` con `aria-hidden="true"`; h1 con
  `textContent` exacto "Algo salió mal."; `resetMock` invocado
  exactamente 1 vez al `fireEvent.click` del botón "Intentar de nuevo";
  link "Volver al inicio" con `href="/"`; `console.error` llamado 1 vez
  con el objeto `error` exacto; el `textContent` del container NO
  contiene `"boom"`, `"ABC123"`, ni `/error:/i`.

## Trazabilidad R<n> → archivo / test

| Req | Archivo / Test |
|-----|----------------|
| R1  | `src/app/not-found.tsx` (sin `"use client"` — verificado por T7); `npm run build` lo prerendera como `/_not-found` estático (evidencia: build output). Cobertura estructural en `tests/not-found.test.tsx` (suite entera renderiza sin error). |
| R2  | `src/app/error.tsx` línea 1 = `"use client";` (verificado por T7); el archivo importa `useEffect` y se renderiza en jsdom (entorno cliente) sin error en `tests/error-page.test.tsx`. |
| R3  | `src/app/error.tsx` declara `type ErrorPageProps = { error: Error & { digest?: string }; reset: () => void; }` y la firma `ErrorPage({ error, reset }: ErrorPageProps)`. `npm run typecheck` PASS valida la firma. `tests/error-page.test.tsx::"does not render the raw error message, stack or digest to the DOM"` instancia explícitamente con `Object.assign(new Error("boom"), { digest: "ABC123" })` validando la forma del tipo. |
| R4  | `src/app/not-found.tsx`; cubierto por `tests/not-found.test.tsx::"renders the decorative 404 glyph hidden from assistive tech"`, `"renders the human-readable heading as an <h1>"`, `"renders a link back to the home page"`, `"renders a secondary link to /work"`. |
| R5  | `src/app/error.tsx`; cubierto por `tests/error-page.test.tsx::"renders the decorative Error glyph hidden from assistive tech"`, `"renders the human-readable heading as an <h1>"`, `"renders a link back to the home page"` + presencia del botón "Intentar de nuevo" validada por `"invokes reset when the Try again button is clicked"`. |
| R6  | Ambos archivos no contienen `error.message`/`error.stack`/`error.digest` en JSX (verificado por T6 grep). Cubierto en tests por `tests/not-found.test.tsx::"does not render error details to the user"` y `tests/error-page.test.tsx::"does not render the raw error message, stack or digest to the DOM"`. |
| R7  | `src/app/error.tsx` líneas 17-19 `useEffect(() => { console.error(error); }, [error])`. Cubierto por `tests/error-page.test.tsx::"logs the error to console.error exactly once on mount"` (asserta `spy.toHaveBeenCalledTimes(1)` y `toHaveBeenCalledWith(error)`). |
| R8  | `src/app/error.tsx` `<button type="button" onClick={() => reset()}>`. Cubierto por `tests/error-page.test.tsx::"invokes reset when the Try again button is clicked"` (`expect(resetMock).toHaveBeenCalledTimes(1)`). Sin `try/catch`: el archivo no contiene la cadena `try` ni `catch`. |
| R9  | Cobertura por contrato de Next.js App Router (las páginas son hijas de `{children}` del `RootLayout`). Verificación negativa automatizada: T9 grep confirma que ninguno de los dos archivos referencia `SiteHeader`, `SiteFooter`, `<header` ni `<footer`. La presencia automática del chrome ya está validada por `tests/layout-skip-link.test.tsx` (feature 4). Smoke visual pendiente (T11, T12 — reviewer). |
| R10 | Ambos archivos usan `<Container size="narrow">` + `<Stack direction="column" gap="6">`. T5 grep PASS: cero `style={{}}`, cero hex/rgb/oklch/hsl, cero `max-w-[]` ad-hoc. Las clases usadas son utilities Tailwind que consumen tokens (`text-text`, `text-text-muted`, `font-display`, `font-body`, `text-6xl`, `text-3xl`, `text-base`, `text-lg`, `text-accent`, `duration-base`, `ease-out`, `gap-6`, `gap-4`, `mt-4`, `py-16`, `py-24`, `min-h-[60vh]`). |
| R11 | Ambos archivos: `<span aria-hidden="true" role="presentation" className="font-display text-6xl font-semibold text-text-muted">…</span>`. Cubierto por `tests/not-found.test.tsx::"renders the decorative 404 glyph hidden from assistive tech"` y `tests/error-page.test.tsx::"renders the decorative Error glyph hidden from assistive tech"` (ambos asertan `aria-hidden="true"`). |
| R12 | Ambos archivos: `<h1 className="font-display text-3xl font-medium text-text">`. Párrafo: `font-body text-base md:text-lg text-text-muted leading-relaxed`. Cubierto por los dos tests `"renders the human-readable heading as an <h1>"` (assert vía `getByRole("heading", { level: 1 }).textContent`). |
| R13 | Ambos archivos comparten la constante `CTA_CLASS` literal-string idéntica con `inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent`. Wrapper de acciones `flex flex-col gap-4 md:flex-row md:items-center md:gap-6 mt-4` (mobile stack vertical, desktop row). Sin `outline-none` ni `focus:outline-none` (verificado por inspección manual de los archivos). Cubierto por tests vía `getByRole("link"|"button", { name: /…/i })`. |
| R14 | Ambos archivos: root `<div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">`. Sin `style={{}}` (verificado por T5). Verificación visual del centrado pendiente (T11 — reviewer). |
| R15 | Ambos archivos no contienen `export const metadata` ni `generateMetadata` (T8 grep PASS). |
| R16 | Ambos test files presentes: `tests/not-found.test.tsx` (5 tests) y `tests/error-page.test.tsx` (6 tests). Renderizan los componentes directamente sin `RootLayout`. |
| R17 | `tests/error-page.test.tsx` declara `afterEach(() => { cleanup(); vi.restoreAllMocks(); })`. El spy a `console.error` se reinstala en `beforeEach` (equivalente funcional a "instalar en cada test" del spec — el spy queda activo antes de cada render). El test `"logs the error to console.error exactly once on mount"` recupera la referencia vía `vi.mocked(console.error)`, que devuelve el mismo spy del `beforeEach`. Sin `vi.mock(...)` de módulos en este archivo → cero contaminación entre suites. Confirmado: `tests/site-footer.test.tsx`, que no usa spy de `console.error`, sigue verde en la misma corrida. |
| R18 | No se agregaron imports de paquetes nuevos en `src/app/not-found.tsx` ni `src/app/error.tsx` (solo `react`, `next/link`, `@/components/Container`, `@/components/Stack`, ya presentes). El diff de `package.json` contra HEAD muestra `gray-matter` y `zod` pero ambos vienen de features anteriores (#3 `content_schema`), no de esta sesión — el repo solo tiene un commit inicial y todo el progreso queda unstaged. |

## Decisiones y desvíos

- **`beforeEach` para el spy de `console.error` en lugar de instalar uno
  por test.** El spec dice "Cada test que renderice `<ErrorPage />` DEBE
  instalar primero `vi.spyOn(console, "error").mockImplementation(() => {})`".
  La equivalencia funcional con `beforeEach(() => vi.spyOn(console,
  "error").mockImplementation(() => {}))` es exacta: vitest ejecuta el
  hook antes de cada `it`, así que el spy ESTÁ instalado antes del
  render en cada caso. El `afterEach` con `vi.restoreAllMocks()` lo
  limpia (R17). Es además más legible y reduce 6 líneas duplicadas.
  Documentado por si el reviewer prefiere la forma literal.
- **`vi.mocked(console.error)` en el test "logs the error".** En lugar
  de capturar el spy en una variable local (`const spy = vi.spyOn(...)`),
  el test recupera el spy ya instalado por `beforeEach` vía
  `vi.mocked(console.error)`. Es el patrón canónico de Vitest cuando
  la instalación del mock se factoriza en un hook. El comportamiento
  asertado (`toHaveBeenCalledTimes(1)` + `toHaveBeenCalledWith(error)`)
  es idéntico al del spec.
- **T10 grep en repo con un solo commit.** El comando del spec
  `git diff --stat package.json package-lock.json` devuelve cambios
  porque TODO el progreso (features 2, 3, 4) está unstaged sobre
  "First commit". La regla R18 se cumple a nivel de feature: cero
  imports nuevos en `not-found.tsx`/`error.tsx`, ninguna entrada
  agregada a `package.json` en esta sesión.
- **T11 y T12 quedan pendientes para el reviewer.** Son explícitamente
  "manual, no automatizada" en `tasks.md`. El implementer no puede
  ejecutar `npm run dev` interactivo + navegar el browser; se anotan
  en "Pendiente para el reviewer".

## Pendiente para el reviewer

- **T11 — smoke visual de `not-found.tsx`:** ejecutar `npm run dev`,
  navegar a `http://localhost:3000/no-existe-asdf` y validar (a)
  `<SiteHeader>` arriba, (b) bloque "404 / Esta página no existe."
  centrado, (c) dos CTAs clickeables ("Volver al inicio →" → `/`,
  "Ver los proyectos →" → `/work`), (d) `<SiteFooter>` abajo, (e)
  focus ring del design_system visible al tabular por los CTAs,
  (f) en mobile (< 768px) los CTAs se apilan verticalmente.
- **T12 — smoke visual de `error.tsx`:** insertar temporalmente un
  `throw new Error("test-trigger")` en `src/app/page.tsx`, recargar
  `/` y validar (a) chrome heredado, (b) bloque "Error / Algo salió
  mal." centrado, (c) botón "Intentar de nuevo →" reseta (re-monta),
  (d) link "Volver al inicio →" navega a `/`, (e) consola muestra
  `console.error(Error: test-trigger)`, (f) el DOM visible NO contiene
  la cadena `"test-trigger"`. **Eliminar el `throw` temporal** después
  y verificar `git status` antes de cerrar.
- **R9 — chrome heredado por contrato de Next.js:** confirmar en
  navegador que ambas páginas heredan automáticamente `<SiteHeader>` +
  `<SiteFooter>` (cubierto incidentalmente por T11/T12).
- **R13 — focus ring sin `outline-none`:** confirmar visualmente en
  navegador que tabular sobre cada CTA muestra el anillo de focus del
  design_system (heredado del global `:focus-visible`).
- **R14 — centrado vertical:** confirmar visualmente que el bloque
  queda centrado vertical y horizontalmente entre header y footer en
  viewport ≥ `md`, sin recortes ni scroll vacío.
- **Decisión de equivalencia `beforeEach` ↔ "instalar en cada test"** en
  `tests/error-page.test.tsx`: revisar si la forma factorizada es
  aceptable. Si no, se duplican 6 líneas.
- **Idoneidad de los tests automatizados** según `docs/verification.md`
  (cobertura R<n> → test) — la tabla arriba apunta a 18/18.
