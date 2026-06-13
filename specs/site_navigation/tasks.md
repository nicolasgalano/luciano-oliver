# site_navigation — Tasks

> Checklist ejecutable para el `implementer`. Cada task es un paso
> atómico con trazabilidad explícita a uno o más `R<n>` de
> `requirements.md`. Ejecutar en orden — los tests al final dependen
> del `SITE_CONFIG`, los componentes y la integración en `layout.tsx`.

## Configuración de identidad (site-config)

- [x] T1 — Crear `src/lib/site-config.ts` con:
  - Tipos exportados `SiteNavItem`, `SiteSocial`, `SiteConfig` (con
    todos los campos `readonly`), tal como define `design.md`
    (sección "Firmas / contratos clave").
  - Constante exportada `SITE_CONFIG: SiteConfig` con
    `as const`, conteniendo:
    - `name: "Luciano Oliver"`,
    - `role: "Multimedia Designer & Editor"`,
    - `email: "hello@lucianoliver.com"`,
    - `social.instagram`, `social.vimeo`, `social.linkedin` con
      `handle` y `url` placeholders coherentes
      (`https://instagram.com/lucianoliver`,
      `https://vimeo.com/lucianoliver`,
      `https://linkedin.com/in/lucianoliver`),
    - `nav` con exactamente tres entradas en este orden:
      `{ label: "Work", href: "/work" }`,
      `{ label: "About", href: "/about" }`,
      `{ label: "Contact", href: "/contact" }`.
  - Named exports only, sin `default export`. Sin `any`. Tipos
    estrictos (no `string` donde puede ser literal).
  - Cubre: R3, R4.

## Iconos (SVG inline)

- [x] T2 — Crear `src/components/site-header/HamburgerIcon.tsx`
  como Server Component (sin `"use client"`). Exporta dos named
  components: `HamburgerIcon` y `CloseIcon`. Ambos:
  - `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
    aria-hidden="true">`,
  - `HamburgerIcon`: dos `<line>` horizontales (y=9, y=15) entre
    x=4 y x=20,
  - `CloseIcon`: dos `<line>` en cruz (diagonal X).
  - Cubre: R11 (icono del botón hamburguesa).

## Componente SiteNav (cliente)

- [x] T3 — Crear `src/components/site-header/SiteNav.tsx` con
  `"use client"` en la primera línea. Implementación según
  `design.md` (sección "Firmas / contratos clave"):
  - Imports: `usePathname` de `next/navigation`; `useEffect`,
    `useId`, `useRef`, `useState` de `react`; tipo `SiteNavItem` de
    `@/lib/site-config`; `HamburgerIcon` y `CloseIcon` de
    `./HamburgerIcon`.
  - Tipo `SiteNavProps = { items: ReadonlyArray<SiteNavItem> }`.
  - Helper interno `isActive(pathname, href)`:
    - si `href === "/"` → `pathname === "/"`,
    - si no → `pathname === href || pathname.startsWith(href + "/")`.
  - Estado `isOpen` con `useState(false)`.
  - `useId()` para `panelId` (linkable con `aria-controls`).
  - `useRef` para `buttonRef` y `panelRef`.
  - `useEffect` que se ejecuta cuando `isOpen` pasa a `true`:
    1. captura `previouslyFocused = document.activeElement`,
    2. enfoca primer `<a>` del panel,
    3. instala listener `keydown` global que maneja `Escape` (cierra)
       y `Tab` / `Shift+Tab` (focus trap wrap),
    4. `document.body.style.overflow = "hidden"` (scroll lock),
    5. cleanup: remueve listener, restaura overflow previo, enfoca
       `previouslyFocused`.
  - Render:
    - **Desktop nav** (`hidden md:flex md:items-center md:gap-8`)
      con `aria-label="Primary"`: itera `items`, calcula `active`,
      aplica `aria-current="page"` SOLO si `active`, aplica clases
      activas (peso `font-semibold`, color `text-text`, underline
      `underline-offset-8 decoration-1 decoration-accent`) vs
      inactivas (`text-text-muted hover:text-text font-medium`).
    - **Botón hamburguesa** (`md:hidden`):
      `<button ref={buttonRef} type="button"
      aria-label="Open navigation menu"
      aria-expanded={isOpen ? "true" : "false"}
      aria-controls={panelId} onClick={() => setIsOpen(true)}>`
      renderiza `<HamburgerIcon />` con clases
      `text-text-muted hover:text-text`.
    - **Panel fullscreen** (renderizado condicional `{isOpen && …}`):
      `<div ref={panelRef} id={panelId} role="dialog"
      aria-modal="true" aria-label="Mobile primary navigation"
      className="fixed inset-0 z-50 bg-bg/95 md:hidden"
      onClick={backdropHandler}>` donde `backdropHandler` solo
      cierra si `event.target === event.currentTarget`. Dentro:
      - barra superior con botón close (`aria-label="Close
        navigation menu"`) → `<CloseIcon />`,
      - `<nav aria-label="Mobile primary">` centrado vertical con
        los items en `text-3xl`, mismas clases active/inactive que
        desktop pero a escala mayor,
      - `onClick` de cada link interno hace `setIsOpen(false)`
        antes de la navegación.
  - Cubre: R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R20.

- [x] T7 — **Fallback de transparencia del overlay móvil:** si
  Tailwind 3.4 NO acepta `bg-bg/95` con un color declarado como
  `var(--color-bg)`, sustituir la clase del panel por uno de estos
  fallbacks (en este orden de preferencia):
  1. `bg-[color:var(--color-bg)]/95`,
  2. `style={{ backgroundColor: "color-mix(in oklch, var(--color-bg) 95%, transparent)" }}` + clase `md:hidden fixed inset-0 z-50`.
  Verificar con `npm run build` que la clase generada no queda
  como literal `bg-bg/95` sin resolver (inspección manual de la
  hoja de estilos generada). Documentar la decisión final con un
  comentario `/* token-bridge: …*/` en la línea del JSX si el
  fallback 2 es necesario.
  Cubre: riesgo conocido en `design.md`; sirve a R11, R15.

## Componente SiteHeader (servidor)

- [x] T4 — Crear `src/components/site-header/SiteHeader.tsx` como
  Server Component (sin `"use client"`):
  - Imports: `Container` de `@/components/Container`; `SITE_CONFIG`
    de `@/lib/site-config`; `SiteNav` de `./SiteNav`.
  - Componente named export `SiteHeader`:
    - elemento raíz `<header>` con clases
      `sticky top-0 z-40 border-b border-border bg-bg`,
    - dentro `<Container size="default">`,
    - dentro un `<div className="flex h-16 items-center justify-between">`,
    - dentro un `<a href="/" aria-label={`${SITE_CONFIG.name} — Home`}
      className="font-body text-sm font-medium tracking-wide text-text">{SITE_CONFIG.name}</a>`
      y un `<SiteNav items={SITE_CONFIG.nav} />`.
  - NO usa `"use client"` en este archivo (importa `SiteNav` por
    referencia, no contamina el árbol server).
  - Cubre: R1, R4, R10, R21.

## Componente SiteFooter (servidor)

- [x] T5 — Crear `src/components/site-footer/SiteFooter.tsx` como
  Server Component (sin `"use client"`):
  - Imports: `Container`, `Stack` de `@/components/`; `SITE_CONFIG`
    de `@/lib/site-config`.
  - Calcula `year = new Date().getFullYear()` dentro del cuerpo del
    componente (no fuera, no en módulo).
  - Construye `socials` array con `[ instagram, vimeo, linkedin ]`,
    filtrando los que tengan `url.length === 0`.
  - Render según `design.md` (sección "SiteFooter"):
    - elemento raíz `<footer className="border-t border-border mt-24">`,
    - dentro `<Container size="default">`,
    - bloque superior horizontal (en `md:flex-row`, apilado en
      mobile): columna izquierda con label "Get in touch"
      (`text-xs uppercase tracking-wide text-text-muted`) y
      `<a href="mailto:{email}">` (`text-2xl font-medium`,
      condicional: render SOLO si `email.length > 0`); columna
      derecha con `<ul>` de tres `<li>` con enlaces externos
      (`target="_blank" rel="noopener noreferrer"`), cada uno con
      `aria-label="${label} — ${handle}"`,
    - `<hr className="border-border" />` divisor,
    - bloque inferior con `© <span data-testid="footer-year">{year}</span> {name}`
      a la izquierda y `{role}` a la derecha, ambos en
      `text-xs text-text-subtle`.
  - Cubre: R2, R3, R4, R18, R19, R21, R22.

## Integración en layout.tsx

- [x] T6 — Modificar `src/app/layout.tsx`:
  - Imports adicionales: `SiteHeader` de
    `@/components/site-header/SiteHeader`; `SiteFooter` de
    `@/components/site-footer/SiteFooter`.
  - Mantener carga de `next/font` y className en `<html>` tal como
    están hoy (no tocar la feature design_system).
  - Estructura del `<body>` resultante:
    1. `<a href="#main" className="sr-only focus:not-sr-only
       focus:fixed focus:top-2 focus:left-2 focus:z-50
       focus:rounded-md focus:bg-accent focus:px-4 focus:py-2
       focus:text-accent-contrast focus:font-medium">Skip to
       content</a>`,
    2. `<SiteHeader />`,
    3. `<main id="main">{children}</main>`,
    4. `<SiteFooter />`.
  - El archivo NO debe llevar `"use client"`.
  - Cubre: R5, R6, R23.g.

## Tests

- [x] T8 — Crear `tests/site-config.test.ts`:
  - Imports: `describe`, `it`, `expect` de `vitest`; `SITE_CONFIG`
    de `@/lib/site-config`.
  - Casos:
    - `it("exports nav with exactly three items in order Work, About, Contact")` —
      asserta `SITE_CONFIG.nav.length === 3` y cada item por label
      y href (R3, R23.h).
    - `it("exports a non-empty email string")` —
      `expect(SITE_CONFIG.email.length).toBeGreaterThan(0)` (R3).
    - `it("exports instagram, vimeo, linkedin social entries with non-empty url")` (R3).
  - Cubre: R3, R23.h.

- [x] T9 — Crear `tests/site-header.test.tsx`:
  - Imports: `describe`, `it`, `expect`, `vi`, `beforeEach`,
    `afterEach` de `vitest`; `render`, `screen`, `within`,
    `fireEvent` de `@testing-library/react`; `@testing-library/jest-dom`
    (cargado por `tests/setup.ts`, no se duplica aquí).
  - Mock acotado al archivo:
    ```ts
    vi.mock("next/navigation", () => ({
      usePathname: vi.fn(),
    }));
    import { usePathname } from "next/navigation";
    ```
  - `beforeEach` resetea `vi.mocked(usePathname).mockReturnValue("/")`.
  - Importar `SiteHeader` de
    `@/components/site-header/SiteHeader`.
  - Casos:
    - `it("renders a header landmark with a primary nav and three links")` —
      render con `usePathname=/`; assert `getByRole("banner")`,
      `getByRole("navigation", { name: /primary/i })`, tres `<a>`
      con texts `Work`, `About`, `Contact` (R1, R17).
    - `it("applies aria-current='page' to Work link when pathname is /work")` —
      `usePathname=/work`; asserta `getByRole("link", { name: "Work" })`
      tiene `aria-current="page"` y los otros dos NO (R7, R9, R23.a).
    - `it("applies aria-current='page' to Work link when pathname is /work/some-slug")` —
      `usePathname=/work/luminor-ad`; mismo assert (R8, R23.b).
    - `it("renders a hamburger button with aria-expanded='false' by default")` —
      `usePathname=/`; assert
      `getByRole("button", { name: /open navigation menu/i })`
      tiene `aria-expanded="false"` (R11, R23.d).
    - `it("opens the mobile panel and updates aria-expanded to 'true' on hamburger click")` —
      fireEvent.click en el botón; assert
      `aria-expanded="true"` y `getByRole("dialog")` presente con
      `aria-label=/mobile primary navigation/i` (R12, R23.e).
    - `it("closes the panel and restores focus to the hamburger when pressing Escape")` —
      abrir panel; `fireEvent.keyDown(document, { key: "Escape" })`;
      assert `aria-expanded="false"`, `dialog` ya no en DOM, y
      `document.activeElement === hamburgerButton` (R14, R23.f).
    - `it("closes the panel when clicking a nav link inside it")` —
      abrir; click en `<a>Work</a>` del panel; assert
      `aria-expanded="false"` y `dialog` no presente (R16).
    - `it("reads identity strings from SITE_CONFIG (no hardcoded social URLs)")` —
      assert que el logo render contiene `SITE_CONFIG.name` y que
      los links de nav tienen los `href` exactos de
      `SITE_CONFIG.nav` (R4).
  - `afterEach`: `vi.restoreAllMocks()`.
  - Cubre: R1, R4, R7, R8, R9, R10, R11, R12, R14, R16, R17, R23.a–f, R24.

- [x] T10 — Crear `tests/site-footer.test.tsx`:
  - Imports estándar de vitest + testing-library. No requiere mock
    de `next/navigation` (footer no usa).
  - Importar `SiteFooter` de `@/components/site-footer/SiteFooter`
    y `SITE_CONFIG` de `@/lib/site-config`.
  - Casos:
    - `it("renders a footer landmark")` —
      render; assert `getByRole("contentinfo")` presente (R2, R18).
    - `it("renders the current year inside the credit line")` —
      render; `expect(screen.getByTestId("footer-year").textContent)
      .toBe(String(new Date().getFullYear()))` (R19, R23.c).
    - `it("renders the author name in the credit line")` —
      assert que el texto del contentinfo contiene
      `SITE_CONFIG.name` (R2).
    - `it("renders a mailto link to SITE_CONFIG.email")` —
      `getByRole("link", { name: SITE_CONFIG.email })` tiene
      `href = "mailto:" + SITE_CONFIG.email` (R2, R4).
    - `it("renders three external social links with correct rel and target")` —
      iterar nombres `["Instagram", "Vimeo", "LinkedIn"]`; cada
      `<a>` tiene `target="_blank"`, `rel="noopener noreferrer"`,
      `href` igual al `url` correspondiente de
      `SITE_CONFIG.social` (R2, R4).
  - Cubre: R2, R4, R18, R19, R22, R23.c.

- [x] T11 — Crear `tests/layout-skip-link.test.tsx`:
  - Imports estándar; renderizar `RootLayout` de
    `@/app/layout` pasándole un child `<div data-testid="probe" />`
    o usar `renderToString` de `react-dom/server` igual que en
    `tests/design-tokens.test.ts` (la feature design_system ya tiene
    un patrón para Server Components — replicarlo).
  - Casos:
    - `it("renders a skip-to-content link as the first body child")` —
      assert que el primer `<a>` del body tiene `href="#main"` y
      texto `"Skip to content"` (R6, R23.g).
    - `it("renders the main landmark with id='main'")` —
      assert `<main id="main">` está presente (R5).
    - `it("renders header before main and footer after main")` —
      assert el orden de hijos del body: `[a, header, main,
      footer]` (R5).
  - Cubre: R5, R6, R23.g.

## Verificación final

- [x] T12 — Verificación de capas / cliente vs servidor:
  - Verificar que **solo** `src/components/site-header/SiteNav.tsx`
    contiene la directiva `"use client"`. Grep:
    `grep -rn "use client" src/components/site-header src/components/site-footer src/lib src/app/layout.tsx`
    debe devolver una sola línea (la de `SiteNav.tsx`).
  - Verificar que ningún archivo importa
    `@/components/site-header/SiteNav` desde otro lado que no sea
    `SiteHeader.tsx`. Grep:
    `grep -rn "from \"@/components/site-header/SiteNav\"" src/`
    debe devolver solo la línea de `SiteHeader.tsx`.
  - Cubre: R20.

- [x] T13 — Verificación de no-hardcoding:
  - Grep:
    `grep -rn "instagram.com\|vimeo.com\|linkedin.com\|mailto:" src/components/`
    NO debe devolver coincidencias (todas las URLs vienen de
    `SITE_CONFIG`).
  - Cubre: R4.

- [x] T14 — Ejecutar en este orden y verificar exit code 0 en cada
  uno:
  1. `npm run lint`,
  2. `npm run typecheck`,
  3. `npm run build`,
  4. `npm run test`.
  Si alguno falla, NO marcar la feature como done: documentar el
  fallo textual en `progress/impl_site_navigation.md` y detener el
  flujo.
  Cubre: verificación integral R1–R24.

- [x] T15 — Crear/actualizar `progress/impl_site_navigation.md` con
  la tabla de trazabilidad `R<n> → test::name`:
  - una línea por requirement,
  - test concreto verificable por automatización (R1–R8, R10–R19,
    R21–R23),
  - revisión manual señalada para R9 (visual), R13 (focus trap
    completo verificado en navegador), R20 (estructura de archivos),
    R24 (aislamiento de mocks entre suites).
  Cubre: requisito de trazabilidad de `docs/specs.md`.
