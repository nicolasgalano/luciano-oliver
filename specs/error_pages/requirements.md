# error_pages — Requirements

> Páginas de error globales del portfolio: `src/app/not-found.tsx`
> (Server Component, 404) y `src/app/error.tsx` (Client Component que
> captura errores de runtime y expone `reset()`). Ambas renderizan
> dentro del frame ya definido por `src/app/layout.tsx` (skip link →
> `<SiteHeader>` → `<main id="main">` → `<SiteFooter>`), reutilizan
> los tokens del design_system y los primitives `<Container>` y
> `<Stack>`. No introducen tokens nuevos ni dependencias.

## User Story

Como visitante del portfolio, cuando navego a una URL inexistente o
cuando algo se rompe en el cliente, necesito ver una pantalla
coherente con el resto del sitio que (a) me diga con tono profesional
qué pasó, (b) preserve la navegación global (header y footer) para no
quedar atrapado, y (c) me ofrezca una salida clara: volver al home o
reintentar. Como autor del portfolio, necesito que ningún detalle
técnico del error se exponga al visitante y que cualquier error de
runtime quede registrado en consola para depuración.

---

## Requirements (EARS)

### R1
El sistema DEBE exponer una página `src/app/not-found.tsx` como
**Server Component** (named export `default`, sin la directiva
`"use client"` en el archivo), que se renderiza automáticamente por
Next.js App Router cuando una ruta no resuelve o cuando un Server
Component llama a `notFound()` de `next/navigation`.

### R2
El sistema DEBE exponer una página `src/app/error.tsx` como
**Client Component** (la primera línea del archivo DEBE ser la
directiva `"use client"`), que Next.js App Router monta
automáticamente como Error Boundary global cuando un Client
Component dentro del root layout lanza un error de runtime durante
el render o un event handler.

### R3
El componente exportado por `src/app/error.tsx` DEBE aceptar el
contrato de props que Next.js le inyecta:

```ts
type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};
```

Y DEBE ser un **default export** llamado `ErrorPage` (función con
nombre, pero exportada como `default` — convención de Next.js App
Router para `error.tsx`).

### R4
`src/app/not-found.tsx` DEBE renderizar (en este orden vertical):
1. un glyph decorativo grande con la cadena literal `"404"`,
   marcado como **decorativo** para tecnologías asistivas (`aria-hidden="true"`),
2. un encabezado `<h1>` con el texto exacto `"Esta página no existe."`,
3. un párrafo de soporte con el texto exacto
   `"Tal vez el enlace está roto, o la página fue movida. Volvé al inicio o explorá los proyectos."`,
4. una zona de acciones con:
   - un `<a>` (renderizado vía `next/link`) con `href="/"` y texto
     `"Volver al inicio"` seguido de un glyph de flecha `"→"` (puede ser
     parte del mismo nodo de texto o un `<span aria-hidden="true">`),
   - un `<a>` (renderizado vía `next/link`) con `href="/work"` y
     texto `"Ver los proyectos"` seguido de `"→"`.

### R5
`src/app/error.tsx` DEBE renderizar (en este orden vertical):
1. un glyph decorativo grande con la cadena literal `"Error"`
   (`aria-hidden="true"`),
2. un encabezado `<h1>` con el texto exacto
   `"Algo salió mal."`,
3. un párrafo de soporte con el texto exacto
   `"Un error inesperado interrumpió la página. Probá de nuevo o volvé al inicio."`,
4. una zona de acciones con:
   - un `<button type="button">` con texto `"Intentar de nuevo"` seguido del
     glyph `"→"`, que al activarse llama a la prop `reset()`,
   - un `<a>` (renderizado vía `next/link`) con `href="/"` y texto
     `"Volver al inicio"` seguido de `"→"`.

### R6
Ni `not-found.tsx` ni `error.tsx` DEBEN renderizar el contenido del
objeto `error` (ni `error.message`, ni `error.stack`, ni
`error.digest`) en el DOM visible. El detalle del error NO DEBE
exponerse al visitante final.

### R7
CUANDO `src/app/error.tsx` se monta o cuando la prop `error` cambia,
el componente DEBE invocar `console.error(error)` exactamente una
vez por cambio de identidad de `error`, dentro de un `useEffect`
cuya lista de dependencias incluya `error`.

### R8
CUANDO el usuario activa el botón `"Intentar de nuevo"` de `error.tsx`
mediante click, `Enter` o `Space`, el sistema DEBE invocar la prop
`reset()` recibida desde Next.js exactamente una vez por activación.
El componente NO DEBE envolver `reset` en un `try/catch` ni
modificar su argumento.

### R9
Ambas páginas DEBEN renderizarse dentro del frame del layout global
(`<SiteHeader>` y `<SiteFooter>` envolviendo `<main id="main">`).
Esto se cumple por la convención de Next.js App Router (las páginas
de error son hijos de `{children}` en `RootLayout`). El sistema NO
DEBE modificar `src/app/layout.tsx`. Ninguna de las dos páginas DEBE
renderizar su propio `<SiteHeader>`, `<SiteFooter>`, `<header>` o
`<footer>` adicional.

### R10
Ambas páginas DEBEN usar los primitives del design_system para
estructura y espaciado:
- contenedor de ancho restringido vía `<Container size="narrow">`
  (≈40rem máx — tamaño definido en design_system Decisión 11 para
  texto largo, incluyendo error pages),
- composición vertical vía `<Stack direction="column" gap="…">`.

Ningún ancho máximo (`max-w-[...]`), ni espaciado custom (`gap-[...]`,
`p-[...]` con valores numéricos arbitrarios), ni color hex / rgb /
oklch hardcoded DEBE aparecer en los archivos
`src/app/not-found.tsx` y `src/app/error.tsx`. Los espaciados, colores
y tamaños DEBEN venir exclusivamente de utilities Tailwind que
consumen tokens (ej. `text-text`, `text-text-muted`, `gap-6`,
`text-6xl`).

### R11
El glyph decorativo grande (la cadena `"404"` en `not-found.tsx` y
`"Error"` en `error.tsx`) DEBE renderizarse:
- con la familia `font-display` (Geist, definida en design_system),
- a tamaño `text-6xl` (≈61px, top de la escala definida en design_system),
- con peso `font-semibold` o superior,
- con color `text-text-muted` (no `text-text`) para que el `<h1>`
  semántico domine visualmente,
- envuelto en un elemento con `aria-hidden="true"` y `role="presentation"`
  (o equivalente accesible: ej. `<span aria-hidden="true">…</span>`).

### R12
El `<h1>` semántico de cada página DEBE renderizarse a tamaño
`text-3xl` o `text-4xl` (uno de los dos, definido por `design.md`),
con `font-display`, peso `font-medium` o `font-semibold`, color
`text-text`. El sub-mensaje (`<p>`) DEBE renderizarse con
`font-body`, tamaño `text-base` o `text-lg`, color `text-text-muted`,
`line-height` `leading-relaxed`.

### R13
Las acciones de salida DEBEN renderizarse como elementos visualmente
coherentes:
- En `not-found.tsx`: dos `<Link>` (de `next/link`) con texto y
  glyph `"→"`, espaciados horizontalmente con `<Stack direction="row" gap="6">`
  en `md:` y apilados verticalmente en mobile (mediante el `direction`
  responsive elegido en `design.md`, o usando un wrapper de Tailwind
  permitido).
- En `error.tsx`: un `<button>` `"Intentar de nuevo"` y un `<Link>` `"Volver al inicio"`,
  con el mismo tratamiento espacial.
- Ambos tipos (link y button) DEBEN compartir clases de tipografía y
  color de modo que sean indistinguibles visualmente entre sí
  (mismo peso, mismo tamaño, mismo color por defecto, mismo hover).
- Los elementos DEBEN tener focus ring visible — heredado del
  `:focus-visible` global del design_system. NO DEBEN sobreescribir
  `outline: none` ni `focus:outline-none` sin reemplazo equivalente.

### R14
Las páginas DEBEN tener altura mínima suficiente para que el bloque
de contenido aparezca **vertical y horizontalmente centrado dentro
del viewport disponible** (entre header y footer) en pantallas
≥ `md`. Esto se consigue con clases Tailwind sobre el root de la
página (ej. `min-h-[60vh] flex items-center justify-center`) que
consuman únicamente utilities Tailwind nativas — no `style={{}}`
inline.

### R15
El sistema NO DEBE exportar metadata (`export const metadata` o
`export async function generateMetadata`) desde `not-found.tsx` ni
desde `error.tsx` en esta feature. Las metadata por página se cubren
en la feature 12 (`seo_metadata`); aquí su ausencia es intencional
para no preempar decisiones de OG image o title template.

### R16
El sistema DEBE incluir tests en `tests/` que cubran al menos los
siguientes casos. Todos los tests DEBEN renderizar el componente de
la página **directamente** (sin envolver en el `RootLayout`), porque
el contrato del frame global ya está cubierto por
`tests/layout-skip-link.test.tsx` (feature `site_navigation`).

- **R16.a** `tests/not-found.test.tsx`:
  - `it("renders the decorative 404 glyph hidden from assistive tech")` —
    asserta que existe un nodo con texto `"404"` cuyo `aria-hidden` es
    `"true"` (cubre R4.1, R11).
  - `it("renders the human-readable heading as an <h1>")` —
    asserta que `getByRole("heading", { level: 1 }).textContent` es
    exactamente `"Esta página no existe."` (cubre R4.2, R12).
  - `it("renders a link back to the home page")` —
    asserta que existe `getByRole("link", { name: /volver al inicio/i })` con
    `getAttribute("href") === "/"` (cubre R4.4, R13).
  - `it("renders a secondary link to /work")` —
    asserta que existe `getByRole("link", { name: /ver los proyectos/i })`
    con `href="/work"` (cubre R4.4).
  - `it("does not render error details to the user")` —
    asserta que el documento renderizado NO contiene las cadenas
    `"stack"`, `"Error:"`, ni nodos `<pre>` ni `<code>` (cubre R6).

- **R16.b** `tests/error-page.test.tsx`:
  - Mock acotado al archivo de `next/link` SOLO si el resolver de
    Vitest no lo provee. (En general `next/link` se resuelve sin
    mock, igual que en `site-header.test.tsx` no se mockea más allá
    de `usePathname` — el implementer verifica.)
  - `it("renders the decorative Error glyph hidden from assistive tech")` —
    cubre R5.1, R11.
  - `it("renders the human-readable heading as an <h1>")` —
    `getByRole("heading", { level: 1 }).textContent` es
    `"Algo salió mal."` (cubre R5.2, R12).
  - `it("invokes reset when the Try again button is clicked")` —
    render con `<ErrorPage error={new Error("boom")} reset={resetMock} />`,
    `fireEvent.click(getByRole("button", { name: /intentar de nuevo/i }))`,
    `expect(resetMock).toHaveBeenCalledTimes(1)` (cubre R8).
  - `it("renders a link back to the home page")` —
    `getByRole("link", { name: /volver al inicio/i })` con `href="/"`
    (cubre R5.4, R13).
  - `it("logs the error to console.error exactly once on mount")` —
    spy en `console.error` (vi.spyOn) antes del render, render una
    vez, asserta `expect(consoleErrorSpy).toHaveBeenCalledTimes(1)`
    con el mismo objeto `error` como argumento; `afterEach`
    restaura el spy (cubre R7).
  - `it("does not render the raw error message, stack or digest to the DOM")` —
    render con `error = Object.assign(new Error("boom"), { digest: "ABC123" })`;
    asserta que el `textContent` del contenedor NO incluye `"boom"`,
    `"ABC123"`, ni `"Error:"` (cubre R6).

### R17
Los tests de `tests/error-page.test.tsx` NO DEBEN dejar `console.error`
silenciado entre suites. Cada test que haga spy DEBE restaurarlo en
`afterEach` con `vi.restoreAllMocks()` o equivalente. Cualquier
mock de módulos (`vi.mock(...)`) DEBE estar acotado al archivo de
test y NO DEBE afectar suites posteriores.

### R18
El sistema NO DEBE introducir dependencias nuevas en `package.json`
para implementar esta feature (no Sentry, no librería de iconos, no
`react-error-boundary`, no `clsx`). Cualquier glyph (`"→"`,
`"404"`, `"Error"`) se renderiza como cadena literal en JSX.

---

## Cobertura del `acceptance` original

Acceptance criteria de `feature_list.json` id 5:

| Acceptance criterion                                                                                                | Requirement(s)                  |
|----------------------------------------------------------------------------------------------------------------------|---------------------------------|
| Existe `src/app/not-found.tsx` con: título grande ('404' o equivalente), mensaje, CTA de vuelta a `/`                | R1, R4, R10, R11, R12, R13      |
| Existe `src/app/error.tsx` (Client Component) con: mensaje genérico, botón 'Try again' que llama a `reset()`, link a `/` | R2, R3, R5, R8, R12, R13   |
| Ambas usan tokens del design system (no estilo inline ad-hoc)                                                       | R10, R11, R12, R14              |
| Ambas renderizan dentro del `<SiteHeader>` + `<SiteFooter>` del layout global                                       | R9                              |
| Tests: render de `not-found.tsx` muestra el CTA con `href='/'`; render de `error.tsx` invoca `reset` al click en 'Try again' | R16, R17 |

Decisiones adicionales más allá del acceptance (justificadas en
`design.md`):

| Decisión adicional                                                | Requirement(s)        |
|-------------------------------------------------------------------|-----------------------|
| Glyph grande es decorativo; `<h1>` semántico carga el mensaje real | R4.1, R5.1, R11, R12 |
| `console.error(error)` dentro de `useEffect` en `error.tsx`        | R7                   |
| No exponer detalles del error (`message`, `stack`, `digest`)       | R6                   |
| Sin metadata exportada en estas páginas (reservado a feature 12)   | R15                  |
| Sin dependencias nuevas                                            | R18                  |
| Microcopy exacto (texto literal especificado)                      | R4, R5               |
| Tests con spy a `console.error` restaurado entre suites            | R17                  |
