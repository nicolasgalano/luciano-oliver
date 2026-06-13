# error_pages — Tasks

> Checklist ejecutable para el `implementer`. Cada task es un paso
> atómico con trazabilidad explícita a uno o más `R<n>` de
> `requirements.md`. Ejecutar en orden — los tests al final dependen
> de los dos archivos de página ya creados.

## Página 404 (Server Component)

- [x] T1 — Crear `src/app/not-found.tsx` como **Server Component**
  (sin `"use client"` en el archivo):
  - Imports: `Link` de `next/link`; `Container` de
    `@/components/Container`; `Stack` de `@/components/Stack`.
  - Declarar constante local `CTA_CLASS` con el string Tailwind
    exacto definido en `design.md` (sección "Firmas / contratos
    clave"):
    ```
    inline-flex items-center gap-2 text-base md:text-lg
    font-medium text-text transition-colors duration-base ease-out
    hover:text-accent focus-visible:text-accent
    ```
  - Default export `function NotFoundPage()` que renderiza:
    1. `<div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">`,
    2. dentro `<Container size="narrow">`,
    3. dentro `<Stack direction="column" gap="6">`,
    4. dentro del Stack, en este orden:
       - `<span aria-hidden="true" role="presentation" className="font-display text-6xl font-semibold text-text-muted">404</span>`,
       - `<h1 className="font-display text-3xl font-medium text-text">Esta página no existe.</h1>`,
       - `<p className="font-body text-base md:text-lg text-text-muted leading-relaxed">Tal vez el enlace está roto, o la página fue movida. Volvé al inicio o explorá los proyectos.</p>`,
       - `<div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">` que contiene dos `<Link>`:
         - `<Link href="/" className={CTA_CLASS}>Volver al inicio <span aria-hidden="true">→</span></Link>`,
         - `<Link href="/work" className={CTA_CLASS}>Ver los proyectos <span aria-hidden="true">→</span></Link>`.
  - NO exportar `metadata` ni `generateMetadata` (R15).
  - NO renderizar `<SiteHeader>`, `<SiteFooter>`, `<header>` ni
    `<footer>` adicional (R9).
  - Cubre: R1, R4, R6, R10, R11, R12, R13, R14, R15.

## Página de error (Client Component)

- [x] T2 — Crear `src/app/error.tsx` como **Client Component**
  (primera línea: `"use client";`):
  - Imports: `useEffect` de `react`; `Link` de `next/link`;
    `Container` de `@/components/Container`; `Stack` de
    `@/components/Stack`.
  - Declarar el mismo `CTA_CLASS` local que en T1 (string
    idéntico — la duplicación se acepta a propósito según
    `design.md` Decisión 5).
  - Declarar `type ErrorPageProps = { error: Error & { digest?: string }; reset: () => void; }`.
  - Default export `function ErrorPage({ error, reset }: ErrorPageProps)`.
  - Dentro del componente, antes del `return`:
    ```ts
    useEffect(() => {
      console.error(error);
    }, [error]);
    ```
  - JSX del return: mismo esqueleto que T1, con tres diferencias:
    - el glyph dice `"Error"` en lugar de `"404"`,
    - el `<h1>` dice `"Algo salió mal."`,
    - el `<p>` dice `"Un error inesperado interrumpió la página. Probá de nuevo o volvé al inicio."`,
    - el bloque de acciones contiene:
      - `<button type="button" onClick={() => reset()} className={CTA_CLASS}>Intentar de nuevo <span aria-hidden="true">→</span></button>`,
      - `<Link href="/" className={CTA_CLASS}>Volver al inicio <span aria-hidden="true">→</span></Link>`.
  - El componente NO DEBE referenciar `error.message`, `error.stack`
    ni `error.digest` en el JSX (R6).
  - NO exportar `metadata` (R15).
  - Cubre: R2, R3, R5, R6, R7, R8, R10, R11, R12, R13, R14, R15.

## Tests

- [x] T3 — Crear `tests/not-found.test.tsx`:
  - Imports: `describe`, `it`, `expect` de `vitest`; `render`,
    `screen` de `@testing-library/react`; `NotFoundPage` (default
    import) de `@/app/not-found`.
  - Casos según `design.md` (sección "Patrón de los tests →
    not-found.test.tsx"):
    - `it("renders the decorative 404 glyph hidden from assistive tech")` —
      `screen.getByText("404")` y assert
      `toHaveAttribute("aria-hidden", "true")` (R4.1, R11, R16.a).
    - `it("renders the human-readable heading as an <h1>")` —
      `screen.getByRole("heading", { level: 1 }).textContent` es
      `"Esta página no existe."` (R4.2, R12, R16.a).
    - `it("renders a link back to the home page")` —
      `screen.getByRole("link", { name: /volver al inicio/i })` con
      `href="/"` (R4.4, R13, R16.a).
    - `it("renders a secondary link to /work")` —
      `screen.getByRole("link", { name: /ver los proyectos/i })`
      con `href="/work"` (R4.4, R16.a).
    - `it("does not render error details to the user")` —
      `container.textContent` no matchea `/stack/i` ni `/error:/i`,
      y no hay `<pre>` ni `<code>` (R6, R16.a).
  - Cubre: R1, R4, R6, R11, R12, R13, R16.a.

- [x] T4 — Crear `tests/error-page.test.tsx`:
  - Imports: `describe`, `it`, `expect`, `vi`, `afterEach` de
    `vitest`; `render`, `screen`, `fireEvent` de
    `@testing-library/react`; `ErrorPage` (default import) de
    `@/app/error`.
  - `afterEach(() => { vi.restoreAllMocks(); });` (R17).
  - Cada test que renderice `<ErrorPage />` DEBE instalar primero
    `vi.spyOn(console, "error").mockImplementation(() => {})` para
    silenciar el log y poder asertarlo cuando aplique.
  - Casos según `design.md`:
    - `it("renders the decorative Error glyph hidden from assistive tech")` —
      assert `screen.getByText("Error")` con
      `aria-hidden="true"` (R5.1, R11, R16.b).
    - `it("renders the human-readable heading as an <h1>")` —
      `screen.getByRole("heading", { level: 1 }).textContent === "Algo salió mal."` (R5.2, R12, R16.b).
    - `it("invokes reset when the Try again button is clicked")` —
      `resetMock = vi.fn()`; render; `fireEvent.click(getByRole("button", { name: /intentar de nuevo/i }))`; `expect(resetMock).toHaveBeenCalledTimes(1)` (R8, R16.b).
    - `it("renders a link back to the home page")` —
      `getByRole("link", { name: /volver al inicio/i })` con `href="/"`
      (R5.4, R13, R16.b).
    - `it("logs the error to console.error exactly once on mount")` —
      `const spy = vi.spyOn(console, "error").mockImplementation(...)`;
      `const error = new Error("boom")`; render; assert
      `spy.toHaveBeenCalledTimes(1)` y
      `spy.toHaveBeenCalledWith(error)` (R7, R16.b).
    - `it("does not render the raw error message, stack or digest to the DOM")` —
      `const error = Object.assign(new Error("boom"), { digest: "ABC123" })`;
      render; assert `container.textContent` NO contiene `"boom"`,
      NO contiene `"ABC123"`, NO matchea `/error:/i` (R6, R16.b).
  - NO instalar `vi.mock("next/navigation", ...)` (el componente no
    usa). NO instalar `vi.mock("next/link", ...)` salvo que el
    resolver de Vitest lo requiera (ver Riesgo conocido en
    `design.md`). Si se requiere, mantenerlo acotado al archivo (R17).
  - Cubre: R2, R3, R5, R6, R7, R8, R11, R12, R13, R16.b, R17.

## Verificaciones por grep / inspección

- [x] T5 — Verificación de no-hardcoding de estilos:
  - `grep -nE "style=\{\{" src/app/not-found.tsx src/app/error.tsx`
    NO debe devolver coincidencias (R10).
  - `grep -nE "#[0-9a-fA-F]{3,8}|rgb\(|rgba\(|oklch\(|hsl\(" src/app/not-found.tsx src/app/error.tsx`
    NO debe devolver coincidencias (R10).
  - `grep -nE "max-w-\[" src/app/not-found.tsx src/app/error.tsx`
    NO debe devolver coincidencias (el max-width sale del
    `<Container>`, R10, R21 del design_system).
  - Cubre: R10.

- [x] T6 — Verificación de no-exposición del error:
  - `grep -nE "error\.(message|stack|digest)" src/app/error.tsx`
    NO debe devolver coincidencias en JSX. (Puede aparecer en el
    tipo `error: Error & { digest?: string }` — la verificación se
    hace **manualmente** por el implementer leyendo el archivo.)
  - Cubre: R6.

- [x] T7 — Verificación de cliente vs servidor:
  - `grep -n "use client" src/app/not-found.tsx` NO devuelve nada
    (R1).
  - `grep -n "use client" src/app/error.tsx` devuelve exactamente
    una línea, la 1 (R2).
  - Cubre: R1, R2.

- [x] T8 — Verificación de ausencia de metadata:
  - `grep -nE "export const metadata|generateMetadata" src/app/not-found.tsx src/app/error.tsx`
    NO debe devolver coincidencias (R15).
  - Cubre: R15.

- [x] T9 — Verificación de no-duplicación de chrome:
  - `grep -nE "SiteHeader|SiteFooter|<header|<footer" src/app/not-found.tsx src/app/error.tsx`
    NO debe devolver coincidencias (R9).
  - Cubre: R9.

- [x] T10 — Verificación de no-nuevas-dependencias:
  - `git diff --stat package.json package-lock.json` no debe
    mostrar líneas modificadas (R18).
  - Cubre: R18.

## Verificación funcional (manual de humo)

- [ ] T11 — Verificación visual del frame (manual, no automatizada) — pendiente reviewer:
  - Ejecutar `npm run dev`.
  - Navegar a `http://localhost:3000/no-existe-asdf`.
  - Verificar:
    1. el `<SiteHeader>` aparece arriba (logo + nav),
    2. el bloque "404 / Esta página no existe." aparece centrado,
    3. los dos CTAs ("Volver al inicio →", "Ver los proyectos →") son
       clickables y navegan correctamente,
    4. el `<SiteFooter>` aparece abajo (email + redes + año),
    5. el focus ring del design_system (anillo `--color-focus`,
       2px offset 2px) aparece al tabular por los CTAs,
    6. en mobile (< 768px), los CTAs se apilan verticalmente.
  - Cubre: R9, R14, R13 (visual).

- [ ] T12 — Verificación visual del error page (manual, no
  automatizada):
  - Insertar temporalmente un `throw new Error("test-trigger")` en
    `src/app/page.tsx` (dentro del componente, antes del return).
  - `npm run dev` (o recargar si ya está corriendo).
  - Navegar a `http://localhost:3000/`.
  - Verificar:
    1. el `<SiteHeader>` aparece arriba,
    2. el bloque "Error / Algo salió mal." aparece centrado,
    3. el botón "Intentar de nuevo →" al cliquearse vuelve a montar la
       página (y por ende vuelve a lanzar, lo cual es el
       comportamiento esperado mientras el `throw` esté presente),
    4. el link "Volver al inicio →" navega a `/` (que también dispara
       el error con el throw temporal — el visitante debe quitar
       el throw para llegar al home).
    5. la consola de DevTools muestra el `console.error` con el
       objeto `Error: test-trigger`.
    6. el DOM visible NO contiene la cadena `"test-trigger"`.
  - **Eliminar el `throw` temporal** antes de continuar.
  - **NO commitear** el `throw` temporal bajo ningún concepto.
  - Cubre: R7, R8, R6 (visual).

## Verificación final automatizada

- [x] T13 — Ejecutar en este orden y verificar exit code 0 en cada
  uno:
  1. `npm run lint`,
  2. `npm run typecheck`,
  3. `npm run build`,
  4. `npm run test`.
  Si alguno falla, NO marcar la feature como done: documentar el
  fallo textual en `progress/impl_error_pages.md` y detener el
  flujo.
  Cubre: verificación integral R1–R18.

- [x] T14 — Crear/actualizar `progress/impl_error_pages.md` con la
  tabla de trazabilidad `R<n> → test::name`:
  - una línea por requirement,
  - test concreto verificable por automatización
    (R1, R2, R4–R8, R10–R13, R15, R16, R17, R18),
  - revisión manual señalada para R9 (chrome heredado del layout,
    cubierto por T11 + T12) y R14 (centrado visual, cubierto por
    T11),
  - la verificación de R3 (firma de props de Next.js) se hace por
    `npm run typecheck` — el archivo no compila si la firma es
    incorrecta.
  Cubre: requisito de trazabilidad de `docs/specs.md`.

## Resumen de cobertura R → Task

| Requirement | Tasks que lo cubren        |
|-------------|----------------------------|
| R1          | T1, T7, T13                |
| R2          | T2, T7, T13                |
| R3          | T2, T13 (typecheck)        |
| R4          | T1, T3, T13                |
| R5          | T2, T4, T13                |
| R6          | T1, T2, T3, T4, T6, T13    |
| R7          | T2, T4, T13                |
| R8          | T2, T4, T13                |
| R9          | T1, T2, T9, T11, T12       |
| R10         | T1, T2, T5, T13            |
| R11         | T1, T2, T3, T4, T13        |
| R12         | T1, T2, T3, T4, T13        |
| R13         | T1, T2, T3, T4, T11, T13   |
| R14         | T1, T2, T11, T13           |
| R15         | T1, T2, T8, T13            |
| R16         | T3, T4, T13                |
| R17         | T4, T13                    |
| R18         | T10, T13                   |
