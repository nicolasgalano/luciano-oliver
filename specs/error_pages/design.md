# error_pages — Design

> Decisiones visuales y técnicas para `src/app/not-found.tsx` y
> `src/app/error.tsx`. Esta feature **compone sobre** los tokens del
> design_system (feature 2), los primitives `<Container>` y `<Stack>`
> (feature 2) y el frame del layout global (feature 4). No introduce
> tokens nuevos, ni componentes reutilizables, ni dependencias.
>
> Su rol es resolver la primera **pantalla terminal** del sitio
> (error state) con un tono editorial coherente con el resto del
> portfolio: el chrome del sitio se mantiene, el contenido en el
> centro es breve, jerárquico y profesional. Establece el patrón
> visual de **CTA tipo link con flecha** (`"Volver al inicio →"`) que el
> resto del sitio reutilizará — no hay un `<Button>` componente
> todavía y esta feature no es el momento de inventarlo.

---

## Filosofía de diseño (dominio → decisiones visuales)

El dominio es un portfolio de un diseñador multimedia / editor. Las
páginas de error de un portfolio editorial deben:

1. **No romper el tono.** Nada de ilustraciones genéricas, emojis
   tristes, o "Whoops!". El visitante llegó por un link roto o un
   bug — la respuesta es breve y profesional, como una nota en la
   página final de una revista que dice "fe de erratas".
2. **No esconder que algo falló.** El glyph grande (`"404"` o
   `"Error"`) reconoce explícitamente el estado. Pero es
   **decorativo**: la pieza semántica es el `<h1>`. Esto es lo
   contrario al patrón común de "404 enorme como `<h1>`" que falla
   accesibilidad (un número no es un mensaje).
3. **Ofrecer una salida en una decisión.** Dos enlaces máximo, sin
   formularios, sin "reportar este error". El visitante decide en
   medio segundo: ir al home, o (en error) reintentar. No más.
4. **El chrome global se preserva.** El `<SiteHeader>` y el
   `<SiteFooter>` ya están en el layout: el visitante NUNCA queda
   atrapado sin nav. Esto es una consecuencia automática del App
   Router de Next 15 (las páginas de error son hijas de `children`
   en el `RootLayout`), pero merece ser explícito.
5. **El acento se sigue reservando.** El design_system fija que
   `--color-accent` aparece **una vez por viewport**: en el active
   link del header (feature 4) o en el skip link enfocado (también
   feature 4). En estas páginas el acento **no aparece por defecto**.
   Aparece solo en `:focus-visible` (heredado del global) y en
   `:hover` del CTA — donde sirve como confirmación de
   interactividad, no como decoración.

---

## Alcance — archivos creados / modificados

```
src/
└── app/
    ├── not-found.tsx                              (nuevo, server)
    └── error.tsx                                  (nuevo, client)

tests/
├── not-found.test.tsx                             (nuevo)
└── error-page.test.tsx                            (nuevo)
```

No se crean componentes en `src/components/`. No se introducen
módulos en `src/lib/`. No se modifica `src/app/layout.tsx`. No se
introducen dependencias en `package.json`.

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Dos archivos en la convención App Router, nada más
- **Elegido:** Únicamente `src/app/not-found.tsx` (Server Component)
  y `src/app/error.tsx` (Client Component) según convención de
  Next.js 15 App Router. Sin `global-error.tsx`, sin error boundaries
  por segmento (`work/error.tsx`, etc.).
- **Descartado A:** Añadir `src/app/global-error.tsx` para capturar
  errores del propio root layout.
- **Descartado B:** Crear un `<ErrorBoundary>` reutilizable en
  `src/components/` y consumirlo desde ambas páginas.
- **Por qué:** El acceptance original (feature_list.json id 5) pide
  exactamente dos archivos. `global-error.tsx` cubriría el caso en
  que el propio `<SiteHeader>` o `<SiteFooter>` lance — pero esos
  componentes son simples, sin IO, su superficie de fallo en runtime
  es esencialmente cero. Si en el futuro emergen errores que
  necesiten `global-error.tsx`, se añade en una feature dedicada
  (con su propio diseño visual sin chrome, porque global-error
  reemplaza el layout entero). El componente reutilizable
  `<ErrorBoundary>` se descarta porque no hay un segundo consumidor
  previsto y la "DRYness" de dos archivos de ~40 líneas no merece
  abstracción anticipada.

### Decisión 2 — Página 404: Server Component; página error: Client Component
- **Elegido:**
  - `src/app/not-found.tsx`: **Server Component** (sin `"use client"`).
  - `src/app/error.tsx`: **Client Component** (`"use client"` como
    primera línea del archivo) — es **obligatorio** por contrato de
    Next.js App Router: `error.tsx` recibe `reset: () => void` como
    prop, una función de cliente que solo tiene sentido en runtime
    browser; además debe ejecutar `console.error` vía `useEffect`.
- **Descartado:** Marcar `not-found.tsx` como Client.
- **Por qué:** `not-found.tsx` no necesita estado, ni eventos del
  DOM, ni APIs de browser. Mantenerlo en Server reduce el bundle del
  cliente para la página 404 a **cero JS adicional** (solo el JS del
  layout y los components client que el header ya monta). En la
  práctica, los crawlers (que son los principales "visitantes" del
  404) reciben HTML inmediato sin esperar hydration.

### Decisión 3 — Jerarquía vertical: glyph decorativo grande → h1 semántico → párrafo de soporte → CTAs
- **Elegido (orden visual, top-down):**
  1. **Glyph decorativo grande** (`"404"` o `"Error"`):
     - `text-6xl` (≈61px, el nivel más grande de la escala
       Major Third del design_system),
     - `font-display` (Geist, la display family),
     - `font-semibold`,
     - color **`text-text-muted`** (gris ~72% L, no blanco) — es
       importante que **no sea el elemento de mayor contraste**.
       Si fuera blanco puro competiría con el `<h1>`.
     - `aria-hidden="true"`, envuelto en `<span>` o `<div>` con
       `role="presentation"` (R11).
  2. **`<h1>` semántico** con el mensaje real:
     - `text-3xl` (≈31px),
     - `font-display` (Geist),
     - `font-medium`,
     - color **`text-text`** (blanco ~97% L) — este es el ancla
       visual real.
     - `tracking-tight` heredado del reset CSS de h1–h6.
  3. **Párrafo de soporte (`<p>`)**:
     - `text-base` (16px) en mobile, `text-lg` (18px) en `md:`
       (un solo step de escalado responsivo, sin `clamp()` para
       mantener simpleza),
     - `font-body` (Inter),
     - `text-text-muted`,
     - `leading-relaxed`,
     - max-width implícito por `<Container size="narrow">` (~40rem) —
       el párrafo se rompe a 2–3 líneas en desktop.
  4. **Acciones (CTAs)** — siguiente decisión.

- **Descartado A:** El `"404"` como `<h1>`.
- **Descartado B:** Glyph grande **abajo** del h1 (orden invertido,
  estilo Tailwind UI).
- **Por qué:** El patrón "número grande como h1" es popular pero
  semánticamente roto: un screen reader anuncia "Heading level 1:
  404", lo cual es información sin contexto. El visitante con SR
  necesita oír "Heading level 1: This page doesn't exist." Hacer el
  glyph decorativo (a11y-hidden) y mantenerlo visualmente grande
  resuelve ambos: humanos videntes ven la jerarquía visual familiar,
  asistidos oyen el mensaje real. El orden top-down (glyph → h1)
  refuerza visualmente que el glyph es la "primera línea" del
  bloque, y `text-text-muted` lo empuja a un segundo plano de
  contraste sin perder tamaño.

### Decisión 4 — Microcopy exacto (texto literal)
- **Elegido (todos los textos visibles al usuario en español, política del portfolio):**
  - **not-found.tsx**
    - Glyph: `"404"`.
    - h1: `"Esta página no existe."`.
    - Párrafo: `"Tal vez el enlace está roto, o la página fue movida. Volvé al inicio o explorá los proyectos."`.
    - CTA primario: `"Volver al inicio"` (+ glyph `"→"`).
    - CTA secundario: `"Ver los proyectos"` (+ glyph `"→"`).
  - **error.tsx**
    - Glyph: `"Error"` (la palabra es idéntica en español).
    - h1: `"Algo salió mal."`.
    - Párrafo: `"Un error inesperado interrumpió la página. Probá de nuevo o volvé al inicio."`.
    - CTA primario: `"Intentar de nuevo"` (+ glyph `"→"`) — botón que llama
      `reset()`.
    - CTA secundario: `"Volver al inicio"` (+ glyph `"→"`).
- **Descartado A:** "Página no encontrada 😢" / "¡Uy! Algo se rompió"
  (tono de app SaaS).
- **Descartado B:** "404. La página que estás buscando no pudo ser
  encontrada. Por favor probá una de las siguientes opciones:" (tono
  de mensaje de servidor Apache).
- **Descartado C:** Mantener los textos en inglés. Rechazado por
  política del portfolio: todo microcopy visible al usuario debe estar
  en español natural (los nombres de archivo y código siguen en inglés).
- **Por qué:** El tono editorial requiere frases completas, sin
  interjecciones de marketing ("uy"), sin emojis, sin signos de
  exclamación. Punto final al final de cada frase: es prosa, no UI
  copy. El h1 declara el hecho ("Esta página no existe." — presente
  simple, voz directa). El párrafo da contexto y abre dos
  caminos. Las CTAs usan formas cortas y conversacionales en voseo
  rioplatense ("Volver al inicio", "Intentar de nuevo", "Ver los
  proyectos") + glyph `→` que da dirección visual sin necesidad de
  un componente `<Button>`. El glyph `"Error"` (no `"500"`) en
  error.tsx evita comprometernos con un código de estado HTTP que no
  tenemos (los errores de client side no corresponden a un 500
  estricto), y la palabra "Error" funciona idéntica en castellano e
  inglés, lo cual nos permite mantener el mismo glyph visual.

### Decisión 5 — CTA pattern: link/button con glyph `→`, no botón filled
- **Elegido:**
  - Las acciones en `not-found.tsx` son dos `<Link>` de `next/link`.
  - Las acciones en `error.tsx` son un `<button type="button">` y un
    `<Link>` de `next/link`.
  - Ambos tipos comparten clases idénticas para tipografía y color
    (extraídas como una constante local en cada archivo o como
    `className` literal repetido — la duplicación es local y
    legible):
    ```
    inline-flex items-center gap-2 text-base md:text-lg
    font-medium text-text
    transition-colors duration-base ease-out
    hover:text-accent
    focus-visible:text-accent
    ```
  - El glyph `"→"` se renderiza como nodo de texto separado dentro
    de un `<span aria-hidden="true">` para que el SR lea
    `"Back home"` y no `"Back home arrow"`.
- **Descartado A:** Crear un componente `<Button>` o `<CTALink>`
  reutilizable en `src/components/`.
- **Descartado B:** CTA con fondo lleno (`bg-accent text-accent-contrast`).
- **Descartado C:** Underline permanente en la CTA inactiva.
- **Por qué:**
  - **Sin componente reutilizable**: el sitio aún no tiene un
    sistema de botones definido (las features 6–11 lo necesitarán
    una vez, en `contact_section`). Crearlo aquí preempa decisiones
    (variants, sizes, loading state) sin información suficiente.
    Cuando aparezca el primer botón "real" (probablemente "Copy
    email" en feature 11), se extrae componente con dos call sites
    como evidencia.
  - **Sin fondo lleno**: un botón filled con `bg-accent` rompe la
    regla del design_system (el acento aparece una vez por
    viewport). El active link del header ya consume el acento en
    su underline. Un CTA con `bg-accent` competiría.
  - **`hover:text-accent`**: el acento aparece **sólo** al
    interactuar, como confirmación. En reposo, el CTA es
    `text-text` (blanco), lo cual lo distingue del párrafo
    (`text-text-muted`) sin necesitar color saturado.
  - **Glyph `→` con `aria-hidden`**: el SR ya sabe que es un link
    porque el `<Link>` se renderiza como `<a>`. Anunciar "arrow" es
    ruido. La flecha es señal visual de "ir hacia algo", no
    información semántica.

### Decisión 6 — Layout: `<Container size="narrow">` + flex centrado vertical
- **Elegido:**
  - El root de cada página es un `<div>` con clases
    `flex min-h-[60vh] items-center justify-center py-16 md:py-24`.
    - `min-h-[60vh]` da garantía de altura mínima sin invadir
      footer; usar `60vh` (no `100vh`) deja un colchón superior
      visible debajo del header para que el contenido se sienta
      "puesto en el centro de la página", no flotando en el aire.
  - Dentro, un `<Container size="narrow">` (≈40rem máx — design_system
    Decisión 11 documenta explícitamente que `narrow` se usa para
    "texto largo: about, descripción de proyecto, **error pages**").
  - Dentro del container, un `<Stack direction="column" gap="6">`
    que agrupa: glyph, h1, párrafo y bloque de acciones.
  - El bloque de acciones es un `<Stack direction="column" gap="4">`
    apilado en mobile y `direction="row" gap="6"` en `md:` (esto
    requiere un wrapper que renderice ambos `<Stack>` con clases
    Tailwind responsive, o un único `<div>` con
    `flex flex-col md:flex-row gap-4 md:gap-6`).
    - **Implementación elegida:** un `<div>` con clases
      `flex flex-col gap-4 md:flex-row md:items-center md:gap-6 mt-4`
      en lugar de duplicar `<Stack>`. Esto es coherente con la regla
      "Stack existe para legibilidad, no para encapsular lógica"
      (design_system Decisión 12); romper a `<div>` aquí es
      pragmático para el caso responsivo sin reinventar la API de
      Stack (que hoy es non-responsive).
- **Descartado A:** Usar `<Container size="default">` (~70rem).
- **Descartado B:** `min-h-screen` para centrado vertical absoluto.
- **Descartado C:** CSS Grid en lugar de flex para el centrado.
- **Por qué:**
  - `narrow` (~40rem) acota el párrafo a 2–3 líneas en desktop:
    es el ancho de lectura óptimo (~65 caracteres por línea), y
    coincide con el uso documentado.
  - `default` (~70rem) extendería el párrafo a 1 línea muy larga,
    rompiendo el ritmo editorial.
  - `min-h-screen` empujaría el footer fuera de viewport en mobile
    con header sticky, generando un scroll vacío.
  - `60vh` es heurístico pero consistente: con el header de 64px y
    un footer con `mt-24 + py-12` (~150px adicional + altura propia),
    `min-h-[60vh]` deja el bloque centrado verticalmente en la
    franja visible sin solapamiento.

### Decisión 7 — `error.tsx`: `console.error` dentro de `useEffect`, no en render
- **Elegido:**
  ```tsx
  useEffect(() => {
    console.error(error);
  }, [error]);
  ```
- **Descartado A:** Llamar `console.error(error)` directamente en el
  body del componente (fuera de `useEffect`).
- **Descartado B:** Integrar Sentry / un logger externo.
- **Por qué:**
  - En el body del componente, `console.error` ejecuta en cada
    render, no solo cuando cambia `error`. Si Next.js re-renderiza
    el componente (por ejemplo por un `reset()` que falla y vuelve
    a montar), se loggea repetidamente. En `useEffect([error])` se
    loggea exactamente cuando la identidad del objeto error cambia.
  - Sentry / logger externo introduce dependencia + decisión de
    privacidad (qué se envía, dónde, con qué key). Fuera de scope.
    Si la feature 13 (`deploy_and_lighthouse`) o una futura feature
    de observabilidad necesita logging remoto, se añade entonces.
  - `console.error` (vs `console.log`) tiene semántica: aparece en
    rojo en DevTools, los hooks de monitoring de DevTools lo
    detectan. Es el primitivo correcto.

### Decisión 8 — No exponer detalles del error al visitante
- **Elegido:** El JSX renderizado NUNCA referencia `error.message`,
  `error.stack`, ni `error.digest`. Solo el párrafo de microcopy
  literal aparece (R6).
- **Descartado A:** Mostrar `error.message` en modo desarrollo
  (`process.env.NODE_ENV !== "production"`).
- **Descartado B:** Mostrar `error.digest` siempre (Next 15 lo
  recomienda para soporte).
- **Por qué:**
  - El portfolio es público: cualquier visitante podría ver el
    error. `error.message` puede leakear paths internos, slugs no
    publicados, o estado interno.
  - `error.digest` es un identificador opaco que Next 15 genera para
    correlacionar logs server↔client. Es genuinamente útil **si
    hay un canal de soporte donde el visitante reporte el digest**.
    Este portfolio no tiene tal canal (no hay ticketing); el digest
    expuesto sería ruido visual.
  - El comportamiento "ocultar siempre" simplifica los tests: una
    sola aserción sobre el DOM (no se renderiza "boom" ni "ABC123")
    en lugar de dos paths condicionales por `NODE_ENV`.

### Decisión 9 — Scope del error boundary: app/error.tsx atrapa todo dentro de RootLayout, excepto el propio layout
- **Decisión documental, no de código.** Next.js App Router fija
  este comportamiento:
  - `src/app/error.tsx` actúa como Error Boundary para **toda
    ruta** del segmento `app/` que **no tenga su propio
    `error.tsx` más cercano** en la jerarquía.
  - **NO atrapa**: errores que ocurren durante el render del
    propio `src/app/layout.tsx`, errores del root template
    (`template.tsx`, no existe aquí), ni errores en
    `error.tsx` mismo.
  - Para esos casos, Next.js usa `global-error.tsx` (no creamos
    uno en esta feature — Decisión 1).
- **Implicación para el visitante:** si el header o el footer
  lanzan (improbable, son componentes simples sin IO), el sitio
  cae a la pantalla por defecto de Next sin chrome. Es un
  trade-off aceptado.

### Decisión 10 — Sin `metadata` exportada
- **Elegido:** Ningún `export const metadata` ni
  `export async function generateMetadata` en estas dos páginas.
- **Descartado:** Definir `metadata.title = "404"` y
  `metadata.title = "Error"`.
- **Por qué:** La feature 12 (`seo_metadata`) define el sistema de
  metadata global con title template (`"%s | Luciano Oliver"`),
  Open Graph image, robots, etc. Si esta feature fija
  `metadata.title = "404"`, en la feature 12 habrá que refactorar
  para integrar con el template. Mejor dejar que Next.js use el
  `metadata` heredado del root layout (vacío hoy) y que la feature
  12 introduzca metadata de error con conocimiento completo.

### Decisión 11 — Sin tests de integración con `<SiteHeader>` / `<SiteFooter>`
- **Elegido:** Los tests de `not-found.tsx` y `error.tsx` renderizan
  el componente de la página **directamente** (sin envolverlo en
  `RootLayout`). La presencia del chrome se asume vía R9 (contrato
  documental) y se valida por separado en
  `tests/layout-skip-link.test.tsx` (feature 4) más una verificación
  manual de humo (`npm run dev`, navegar a `/no-existe`, ver
  header + footer).
- **Descartado A:** Renderizar `<RootLayout><NotFoundPage /></RootLayout>`
  en los tests.
- **Descartado B:** Renderizar la página via `next/test` o
  Playwright (test e2e).
- **Por qué:**
  - Probar el chrome en cada test de página acopla los tests al
    layout y multiplica el costo de cualquier cambio del header
    (todos los suites se rompen por una corrección visual).
  - El frame ya tiene su test dedicado en feature 4
    (`layout-skip-link.test.tsx` verifica `[a, header, main,
    footer]` como hijos del body). La invariante "una `page.tsx`
    se renderiza como hijo del `<main>` del `RootLayout`" es un
    contrato de Next.js que no necesitamos retesteear.
  - E2E con Playwright es overkill para esta feature. Si emerge
    necesidad, se añade en feature 13 como parte de la auditoría
    Lighthouse.

---

## Estructura resultante

```
src/
└── app/
    ├── layout.tsx          (sin cambios; ya integra header + footer + skip link)
    ├── page.tsx            (sin cambios)
    ├── not-found.tsx       (nuevo, server)
    └── error.tsx           (nuevo, client)

tests/
├── not-found.test.tsx      (nuevo)
└── error-page.test.tsx     (nuevo)
```

---

## Firmas / contratos clave

### `src/app/not-found.tsx` (Server Component)

```tsx
import Link from "next/link";
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">
      <Container size="narrow">
        <Stack direction="column" gap="6">
          <span
            aria-hidden="true"
            role="presentation"
            className="font-display text-6xl font-semibold text-text-muted"
          >
            404
          </span>
          <h1 className="font-display text-3xl font-medium text-text">
            Esta página no existe.
          </h1>
          <p className="font-body text-base md:text-lg text-text-muted leading-relaxed">
            Tal vez el enlace está roto, o la página fue movida. Volvé al
            inicio o explorá los proyectos.
          </p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <Link href="/" className={CTA_CLASS}>
              Volver al inicio <span aria-hidden="true">→</span>
            </Link>
            <Link href="/work" className={CTA_CLASS}>
              Ver los proyectos <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
```

Notas:
- Default export con función nombrada `NotFoundPage` — Next.js App
  Router exige `default export` para `not-found.tsx`.
- El h1 en español no contiene apóstrofes ni caracteres que disparen
  `react/no-unescaped-entities` (no se requiere `&apos;`).
- `CTA_CLASS` se declara como constante local en lugar de
  `clsx`/utility — sin dependencia nueva (R18), sin componente
  reutilizable prematuro (Decisión 5).
- `role="presentation"` redunda con `aria-hidden="true"` pero
  refuerza intención para tests (R11).

### `src/app/error.tsx` (Client Component)

```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">
      <Container size="narrow">
        <Stack direction="column" gap="6">
          <span
            aria-hidden="true"
            role="presentation"
            className="font-display text-6xl font-semibold text-text-muted"
          >
            Error
          </span>
          <h1 className="font-display text-3xl font-medium text-text">
            Algo salió mal.
          </h1>
          <p className="font-body text-base md:text-lg text-text-muted leading-relaxed">
            Un error inesperado interrumpió la página. Probá de nuevo o volvé
            al inicio.
          </p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <button
              type="button"
              onClick={() => reset()}
              className={CTA_CLASS}
            >
              Intentar de nuevo <span aria-hidden="true">→</span>
            </button>
            <Link href="/" className={CTA_CLASS}>
              Volver al inicio <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
```

Notas:
- `"use client"` en la primera línea (obligatorio para `error.tsx`).
- `onClick={() => reset()}` (en vez de `onClick={reset}`): evita que
  el event handler pase el `MouseEvent` como argumento accidental
  a `reset` (que no acepta argumentos). Es una micro-defensa contra
  cambios futuros del contrato de Next.
- El `<button>` reusa `CTA_CLASS` íntegro → indistinguible del
  `<Link>` adyacente.
- `type="button"` explícito (no hay `<form>`, pero la convención
  evita que algún ancestro `<form>` futuro lo tome como submit).

### Patrón de los tests

#### `tests/not-found.test.tsx`

```ts
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import NotFoundPage from "@/app/not-found";

describe("NotFoundPage", () => {
  it("renders the decorative 404 glyph hidden from assistive tech", () => {
    render(<NotFoundPage />);
    const glyph = screen.getByText("404");
    expect(glyph).toHaveAttribute("aria-hidden", "true");
  });

  it("renders the human-readable heading as an <h1>", () => {
    render(<NotFoundPage />);
    expect(
      screen.getByRole("heading", { level: 1 }).textContent
    ).toBe("Esta página no existe.");
  });

  it("renders a link back to the home page", () => {
    render(<NotFoundPage />);
    const link = screen.getByRole("link", { name: /volver al inicio/i });
    expect(link).toHaveAttribute("href", "/");
  });

  it("renders a secondary link to /work", () => {
    render(<NotFoundPage />);
    const link = screen.getByRole("link", { name: /ver los proyectos/i });
    expect(link).toHaveAttribute("href", "/work");
  });

  it("does not render error details to the user", () => {
    const { container } = render(<NotFoundPage />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/stack/i);
    expect(text).not.toMatch(/error:/i);
    expect(container.querySelector("pre")).toBeNull();
    expect(container.querySelector("code")).toBeNull();
  });
});
```

#### `tests/error-page.test.tsx`

```ts
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ErrorPage from "@/app/error";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ErrorPage", () => {
  it("renders the decorative Error glyph hidden from assistive tech", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    const glyph = screen.getByText("Error");
    expect(glyph).toHaveAttribute("aria-hidden", "true");
  });

  it("renders the human-readable heading as an <h1>", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    expect(
      screen.getByRole("heading", { level: 1 }).textContent
    ).toBe("Algo salió mal.");
  });

  it("invokes reset when the Try again button is clicked", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const resetMock = vi.fn();
    render(<ErrorPage error={new Error("boom")} reset={resetMock} />);
    fireEvent.click(screen.getByRole("button", { name: /intentar de nuevo/i }));
    expect(resetMock).toHaveBeenCalledTimes(1);
  });

  it("renders a link back to the home page", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorPage error={new Error("boom")} reset={() => {}} />);
    expect(
      screen.getByRole("link", { name: /volver al inicio/i })
    ).toHaveAttribute("href", "/");
  });

  it("logs the error to console.error exactly once on mount", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("boom");
    render(<ErrorPage error={error} reset={() => {}} />);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(error);
  });

  it("does not render the raw error message, stack or digest to the DOM", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("boom"), { digest: "ABC123" });
    const { container } = render(<ErrorPage error={error} reset={() => {}} />);
    const text = container.textContent ?? "";
    expect(text).not.toContain("boom");
    expect(text).not.toContain("ABC123");
    expect(text).not.toMatch(/error:/i);
  });
});
```

Notas:
- El spy a `console.error` se instala en CADA test para silenciar el
  ruido del log durante la batería (sin él, vitest imprime el stack
  de `new Error("boom")` por cada caso). Se restaura en `afterEach`
  con `vi.restoreAllMocks()` (R17).
- No hay `vi.mock("next/navigation", ...)` ni mock global — el
  componente no usa `next/navigation`. `next/link` se resuelve por
  el resolver de Vitest sin mock (igual que en tests existentes —
  ver `site-footer.test.tsx`, que importa de Next sin mockear).

---

## Ejemplo de uso (verificación manual)

Estas páginas no son consumidas explícitamente por código del repo;
las invoca el runtime de Next.js. Para verificar manualmente:

```bash
npm run dev
# luego en el navegador:
# http://localhost:3000/no-existe         → renderiza not-found.tsx
# http://localhost:3000/work/no-existe    → renderiza not-found.tsx
#   (cuando la feature 8 implemente notFound() en el slug handler)
```

Para forzar `error.tsx` en desarrollo, el implementer puede insertar
temporalmente un `throw new Error("test")` en cualquier Client
Component dentro del árbol; el error boundary global lo atrapará y
mostrará la pantalla. Esta verificación NO queda commited.

---

## Excepciones añadidas

Ninguna excepción nueva. La feature **consume** el contrato de
Next.js (la página `not-found.tsx` se monta cuando el router decide;
`error.tsx` recibe `{ error, reset }` por inyección del runtime).
No se añaden tipos `throw` propios.

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- **Capas:** ambas páginas viven en `src/app/`. No leen filesystem,
  no acceden a `content/`, no llaman a `src/lib/`. Cumplen "El
  contenido es la fuente de verdad" trivialmente: no hay datos de
  proyecto involucrados. ✅
- **Server Components por defecto:** `not-found.tsx` es server.
  `error.tsx` es client **porque tiene que serlo** (contrato de
  Next + `useEffect` + event handler) — justificación obligatoria
  presente. ✅
- **Sin estado global / sin context:** trivialmente cumplido. ✅
- **A11y obligatoria:** glyph decorativo con `aria-hidden`, `<h1>`
  semántico carga el mensaje real, focus ring heredado del global
  `:focus-visible`, contraste AA garantizado por los tokens
  (`text-text` sobre `--color-bg` cumple AAA, `text-text-muted`
  sobre `--color-bg` cumple AA — verificado por design_system). ✅
- **Convenciones de nombres:** archivos en `kebab-case` por
  convención de Next.js App Router (`not-found.tsx`, `error.tsx`),
  función exportada en `PascalCase`. ✅
- **Tailwind primero:** todos los estilos son utilities Tailwind
  que consumen tokens del design_system. Cero `style={{}}`. ✅
- **Sin dependencias nuevas:** ningún paquete nuevo (R18). ✅
- **Sin lógica de fetch / IO dentro del componente:** trivialmente
  cumplido. ✅
- **Sin `console.log`:** se usa `console.error`, justificado en
  Decisión 7 (semántica + DevTools surface), permitido por la
  regla "no dejar `console.log`" (que prohíbe `log` de debug
  olvidado, no `error` intencional). ✅

---

## Riesgos conocidos

- **`next/link` en tests:** los tests renderizan `<NotFoundPage />`
  y `<ErrorPage />` directamente con `@testing-library/react`.
  `next/link` se renderiza como `<a>` en el entorno de test
  (jsdom + Vitest), siempre que el resolver de Vitest no requiera
  un mock de `next/link`. La feature 4 (`site_navigation`) ya
  renderiza componentes que usan `next/link` (vía el header) sin
  mock — si en aquellos tests funcionó, aquí también. Si emergiera
  un fallo, el implementer añade `vi.mock("next/link", ...)`
  acotado al archivo, devolviendo un componente que renderiza
  `<a href={...}>{children}</a>` (R17 prohíbe que se filtre a
  otras suites; restauración en `afterEach`).
- **Caracteres acentuados en el microcopy en español:** las cadenas
  `"Esta página no existe."`, `"Algo salió mal."`, `"Volver al inicio"`,
  etc. contienen tildes y la letra `ñ`. El archivo fuente DEBE
  guardarse como UTF-8 (default de Next.js / Node). Las aserciones de
  test usan los literales exactos (`.toBe("Esta página no existe.")`)
  y matchean por `textContent`, que es el carácter Unicode tal cual.
  No se requiere ningún escape HTML (`&aacute;`, `&ntilde;`); React
  renderiza Unicode directamente. No hay apóstrofes en el microcopy
  en español, así que `react/no-unescaped-entities` no aplica acá.
- **`min-h-[60vh]`:** Tailwind v3.4 acepta arbitrary values
  `min-h-[60vh]` sin configuración adicional. Si por alguna razón
  emergiera un fallo de purging, el implementer cae a la utility
  semántica `min-h-screen` con `pb-24` ajustado (registrado en
  `tasks.md` como T-fallback).
- **Año del footer en SSR vs error boundaries:** cuando
  `error.tsx` se monta, el `<SiteFooter>` server ya está
  renderizado del SSR original (el error es client side y NO
  re-renderiza el layout). El año mostrado es el del request
  original — comportamiento esperado, no es bug.
- **Próximas iteraciones:** cuando la feature 12 introduzca
  metadata global, podría querer añadir
  `metadata.title = "Page not found"` aquí. Esa decisión se
  difiere intencionalmente (Decisión 10).

---

## Trazabilidad rápida (R → archivo / test)

| Req       | Archivo / Test                                              |
|-----------|-------------------------------------------------------------|
| R1        | `src/app/not-found.tsx`                                     |
| R2, R3    | `src/app/error.tsx`                                         |
| R4        | `src/app/not-found.tsx`; `tests/not-found.test.tsx`         |
| R5        | `src/app/error.tsx`; `tests/error-page.test.tsx`            |
| R6        | ambos archivos; `tests/{not-found,error-page}.test.tsx` (assert "does not render error details") |
| R7        | `src/app/error.tsx` (`useEffect`); `tests/error-page.test.tsx` (spy `console.error`) |
| R8        | `src/app/error.tsx` (`onClick`); `tests/error-page.test.tsx` (resetMock) |
| R9        | herencia automática del layout (sin código); verificación manual |
| R10       | ambos archivos (uso de `<Container size="narrow">` + `<Stack>`); grep de no-hardcoding |
| R11       | ambos archivos (`<span aria-hidden="true">` con clases display); tests verifican `aria-hidden="true"` |
| R12       | ambos archivos (`<h1 className="...">`); tests verifican `getByRole("heading", { level: 1 })` |
| R13       | ambos archivos (`CTA_CLASS` compartida + `<Stack>` row/col); test verifica `getByRole("link"/"button", { name: ... })` |
| R14       | ambos archivos (`min-h-[60vh] flex items-center justify-center`) |
| R15       | ambos archivos (ausencia de `export const metadata`); verificación por grep |
| R16, R17  | `tests/not-found.test.tsx`, `tests/error-page.test.tsx`     |
| R18       | `package.json` sin cambios; verificación por `git diff`     |
