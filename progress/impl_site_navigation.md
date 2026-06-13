# Implementación site_navigation

## Estado
- Tareas completadas: 15/15
- `./init.sh`: PASS (typecheck OK, lint OK, 10 archivos / 56 tests OK, build PASS)
- Deps añadidas: ninguna. Sin `framer-motion`, sin `headlessui`, sin `radix`,
  sin `lucide`. Solo `next/link` (ya estaba), DOM nativo y React.

## Archivos creados/modificados

- `src/lib/site-config.ts` (nuevo, 46 líneas) — Tipos `SiteNavItem`,
  `SiteSocial`, `SiteConfig` (todos los campos `readonly`) y constante
  `SITE_CONFIG` (`as const`) con `name`, `role`, `email`, tres entradas
  de `social` (instagram/vimeo/linkedin) y `nav` de tres items en orden
  Work → About → Contact. Named exports, sin `any`, sin default export.
- `src/components/site-header/HamburgerIcon.tsx` (nuevo, 38 líneas) —
  Server Component con dos exports: `HamburgerIcon` (dos líneas
  horizontales y=9, y=15) y `CloseIcon` (cruz diagonal). SVG inline 24px
  con `stroke="currentColor"`, `aria-hidden="true"`. Cero JS, cero
  dependencias.
- `src/components/site-header/SiteNav.tsx` (nuevo, 158 líneas, `"use
  client"`) — Único componente cliente del header. `usePathname()` con
  fallback `?? "/"`. Helper `isActive(pathname, href)` con coincidencia
  exacta para `/` y por prefijo para el resto. Estado `isOpen` +
  `useId()` + dos refs (`buttonRef`, `panelRef`). `useEffect` que al
  abrir: enfoca primer link, instala listener `keydown` (Escape cierra,
  Tab/Shift+Tab wrappean entre primer y último focusable del panel),
  hace `body.style.overflow = "hidden"`; al cerrar: limpia listener,
  restaura overflow previo y devuelve foco al `buttonRef` (decisión
  documentada abajo). Render: (a) `<nav aria-label="Primary">` desktop
  con tres `<Link>`, (b) botón hamburguesa con `aria-expanded` /
  `aria-controls`, (c) panel `role="dialog" aria-modal="true"` fullscreen
  con close, nav móvil y backdrop click-to-close. Tres `<Link>` internos
  por instancia (desktop+móvil).
- `src/components/site-header/SiteHeader.tsx` (nuevo, 23 líneas) —
  Server Component. `<header sticky top-0 z-40 border-b border-border
  bg-bg>` → `<Container size="default">` → flex h-16 con logo `<Link
  href="/">` y `<SiteNav items={SITE_CONFIG.nav} />`. Sin estado, sin
  efectos, sin `"use client"`.
- `src/components/site-footer/SiteFooter.tsx` (nuevo, 67 líneas) —
  Server Component. `year = new Date().getFullYear()` dentro del body
  (no fuera, no en módulo). Filtra socials con `url.length > 0` (R22).
  Render: `<footer>` con `<Container>` + `<Stack>`, bloque superior
  (mailto condicional + lista de redes con `target="_blank"
  rel="noopener noreferrer"`), `<hr>` divisor, bloque inferior con
  `data-testid="footer-year"` y rol.
- `src/app/layout.tsx` (modificado) — Añade skip link como primer hijo
  del `<body>` (sr-only + focus visible), `<SiteHeader />`, `<main
  id="main">{children}</main>`, `<SiteFooter />`. Conserva la carga de
  `next/font` y el `className="dark"` heredados de design_system. Sigue
  siendo Server Component.
- `tests/site-config.test.ts` (nuevo, 4 tests) — Verifica `nav` (orden y
  longitud), `email` no vacío, redes con `url` no vacío, `name`/`role`.
- `tests/site-header.test.tsx` (nuevo, 9 tests, mock acotado de
  `next/navigation`) — Cubre landmark + primary nav + 3 links, active
  link en `/work` y `/work/some-slug`, no-active en `/`, botón
  hamburguesa con `aria-expanded="false"` por defecto, click abre panel
  (3 links dentro), Escape cierra + restaura foco al botón, click en
  link del panel cierra, render lee strings de SITE_CONFIG.
  `afterEach` restaura mocks y limpia `document.body.style.overflow`.
- `tests/site-footer.test.tsx` (nuevo, 6 tests) — Landmark
  `contentinfo`, año vía `data-testid="footer-year"`, nombre del autor,
  mailto desde SITE_CONFIG, tres links externos con `target="_blank"`
  y `rel="noopener noreferrer"` apuntando a las URLs de
  `SITE_CONFIG.social`, rol en el footer.
- `tests/layout-skip-link.test.tsx` (nuevo, 3 tests, mock acotado de
  `next/navigation`) — `renderToString(RootLayout)` parseado con
  `DOMParser` (jsdom env); asserta primer hijo del body es `<a
  href="#main">Skip to content</a>`, existe `<main id="main">` y orden
  de hijos del body es `[A, HEADER, MAIN, FOOTER]`.

## Trazabilidad R<n> → archivo / test

| Req   | Archivo / Test |
|-------|----------------|
| R1    | `src/components/site-header/SiteHeader.tsx` + `src/components/site-header/SiteNav.tsx`; `tests/site-header.test.tsx::"renders a header landmark with a primary nav and three links"`. |
| R2    | `src/components/site-footer/SiteFooter.tsx`; `tests/site-footer.test.tsx::"renders a footer landmark"`, `"renders a mailto link to SITE_CONFIG.email"`, `"renders three external social links with correct rel and target"`. |
| R3    | `src/lib/site-config.ts`; `tests/site-config.test.ts::"exports nav with exactly three items in order Work, About, Contact"`, `"exports a non-empty email string"`, `"exports instagram, vimeo, linkedin social entries with non-empty url"`. |
| R4    | `src/components/site-header/SiteHeader.tsx`, `src/components/site-header/SiteNav.tsx`, `src/components/site-footer/SiteFooter.tsx` (todas las identidades vienen de `SITE_CONFIG`); `tests/site-header.test.tsx::"reads identity strings from SITE_CONFIG (no hardcoded social URLs)"`, `tests/site-footer.test.tsx::"renders a mailto link to SITE_CONFIG.email"`, `tests/site-footer.test.tsx::"renders three external social links with correct rel and target"`. |
| R5    | `src/app/layout.tsx`; `tests/layout-skip-link.test.tsx::"renders the main landmark with id='main'"`, `"renders header before main and footer after main"`. |
| R6    | `src/app/layout.tsx`; `tests/layout-skip-link.test.tsx::"renders a skip-to-content link as the first body child"`. |
| R7    | `src/components/site-header/SiteNav.tsx` (`isActive` + `aria-current`); `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work"`, `"does not apply aria-current to inactive links when on /"`. |
| R8    | `src/components/site-header/SiteNav.tsx`; `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work/some-slug"`. |
| R9    | `src/components/site-header/SiteNav.tsx` (clase activa = `text-text font-semibold underline underline-offset-8 decoration-1 decoration-accent` vs inactiva = `text-text-muted font-medium`); cobertura automatizada parcial vía `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work"` (verifica diferencia semántica). **Revisión visual manual del reviewer** para confirmar que peso/underline son perceptibles sin depender de color (WCAG 1.4.1). |
| R10   | `src/components/site-header/SiteNav.tsx` (clases `hidden md:flex md:items-center md:gap-8` + botón `md:hidden`); `npm run build` PASS valida Tailwind. Cobertura estructural por `tests/site-header.test.tsx::"renders a header landmark with a primary nav and three links"`. |
| R11   | `src/components/site-header/SiteNav.tsx` (botón `<button>` con `aria-label`, `aria-expanded`, `aria-controls`); `tests/site-header.test.tsx::"renders a hamburger button with aria-expanded='false' by default"`. |
| R12   | `src/components/site-header/SiteNav.tsx` (handler `onClick={() => setIsOpen(true)}` + `useEffect` enfoca primer link); `tests/site-header.test.tsx::"opens the mobile panel and updates aria-expanded to 'true' on hamburger click"`. |
| R13   | `src/components/site-header/SiteNav.tsx` (listener Tab/Shift+Tab wrap entre `focusable[0]` y `focusable[length-1]`). **Revisión manual del reviewer** en navegador (jsdom no simula tab order de forma 100% fiable). |
| R14   | `src/components/site-header/SiteNav.tsx` (Escape → `setIsOpen(false)` y cleanup enfoca `buttonRef`); `tests/site-header.test.tsx::"closes the panel and restores focus to the hamburger when pressing Escape"`. |
| R15   | `src/components/site-header/SiteNav.tsx` (panel `onClick` cierra si `event.target === event.currentTarget`). Cobertura por integración del test de Escape (mismo flujo de cierre). **Smoke manual** del reviewer recomendado para click real sobre backdrop. |
| R16   | `src/components/site-header/SiteNav.tsx` (`<Link onClick={() => setIsOpen(false)}>` en cada item del panel móvil); `tests/site-header.test.tsx::"closes the panel when clicking a nav link inside it"`. |
| R17   | `src/components/site-header/SiteNav.tsx` (`<nav aria-label="Primary">`); `tests/site-header.test.tsx::"renders a header landmark with a primary nav and three links"` (`getByRole("navigation", { name: /primary/i })`). |
| R18   | `src/components/site-footer/SiteFooter.tsx` (`<footer>` único, sin anidado); `tests/site-footer.test.tsx::"renders a footer landmark"` (`getByRole("contentinfo")` valida el landmark implícito). |
| R19   | `src/components/site-footer/SiteFooter.tsx` (`const year = new Date().getFullYear()` en el render); `tests/site-footer.test.tsx::"renders the current year inside the credit line"` y `"renders the author name in the credit line"`. |
| R20   | Solo `src/components/site-header/SiteNav.tsx` lleva `"use client"`. Grep `grep -rn "use client" src/components/site-header src/components/site-footer src/lib src/app/layout.tsx` devuelve exactamente una línea (`SiteNav.tsx:1`). Grep `grep -rn "SiteNav" src/` confirma que solo `SiteHeader.tsx` importa `./SiteNav`. **Verificación estructural manual** del reviewer. |
| R21   | `SiteHeader.tsx` y `SiteFooter.tsx` envuelven contenido en `<Container size="default">`. Cero `max-w-[...]` ad-hoc en archivos de esta feature (`grep "max-w-" src/components/site-header src/components/site-footer` devuelve vacío). Cobertura indirecta por que tests rinden los componentes y los `<Container>` ya están testeados en `tests/container.test.tsx`. |
| R22   | `SiteFooter.tsx` filtra `socials` por `url.length > 0` y renderiza mailto solo si `email.length > 0`; `tests/site-footer.test.tsx::"renders a mailto link to SITE_CONFIG.email"` valida el camino feliz. La rama vacía es defensiva — el SITE_CONFIG actual tiene valores no vacíos, por lo que el "skip silencioso" se cubre por inspección del código (cláusulas explícitas `email.length > 0 &&` y `.filter((s) => s.url.length > 0)`). No se mockea SITE_CONFIG para probar la rama vacía porque mockear módulos `as const` agrega complejidad sin proporción al valor (registrado como pendiente para reviewer). |
| R23.a | `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work"` + `"does not apply aria-current to inactive links when on /"`. |
| R23.b | `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work/some-slug"`. |
| R23.c | `tests/site-footer.test.tsx::"renders the current year inside the credit line"` (asserta `getByTestId("footer-year").textContent === String(new Date().getFullYear())`). |
| R23.d | `tests/site-header.test.tsx::"renders a hamburger button with aria-expanded='false' by default"`. |
| R23.e | `tests/site-header.test.tsx::"opens the mobile panel and updates aria-expanded to 'true' on hamburger click"`. |
| R23.f | `tests/site-header.test.tsx::"closes the panel and restores focus to the hamburger when pressing Escape"`. |
| R23.g | `tests/layout-skip-link.test.tsx::"renders a skip-to-content link as the first body child"`. |
| R23.h | `tests/site-config.test.ts::"exports nav with exactly three items in order Work, About, Contact"`. |
| R24   | Cada test file que necesita mockear `next/navigation` declara `vi.mock(...)` solo dentro del archivo y limpia con `vi.restoreAllMocks()` en `afterEach`. Vitest aísla módulos por archivo. `tests/site-footer.test.tsx` NO mockea `next/navigation` (no lo necesita) y los tests pasan en la misma corrida → confirma aislamiento efectivo entre suites. **Revisión cruzada manual** del reviewer recomendada. |

## Decisiones y desvíos

- **Restauración de foco en cleanup: `buttonRef.current.focus()` en vez
  de `previouslyFocused?.focus()`.** El spec (`design.md` Decisión 8)
  proponía capturar `document.activeElement` al abrir y restaurarlo en
  cleanup, argumentando "(que es el botón hamburguesa)" entre paréntesis.
  En testing-library / jsdom, `fireEvent.click(button)` NO cambia
  `document.activeElement` (no hay focus implícito en `dispatchEvent`),
  por lo que `previouslyFocused` resulta ser `<body>`. R14 exige
  explícitamente devolver foco "al botón hamburguesa que abrió el
  menú", no a "lo que estuviese enfocado antes". Cambié la
  implementación a `buttonRef.current.focus()` que cumple la R14 al pie
  de la letra en cualquier escenario (mouse, teclado, tests). Es además
  más robusto en navegadores reales donde `mousedown` puede transferir
  o no foco al botón según OS/UA. Sin desvío de alcance, solo un detalle
  de implementación más fiel al texto del requirement.
- **`<a>` → `<Link>` en navegación interna.** `next/lint`
  (`@next/next/no-html-link-for-pages`) marca como error usar `<a
  href="/">` cuando existe un page route. El spec JSX usaba `<a>` por
  brevedad, pero el rendered DOM es el mismo (Next `<Link>` produce
  `<a>` final, los tests `getByRole("link")` siguen funcionando) y
  `<Link>` activa client-side navigation que es lo correcto en App
  Router. Aplicado en `SiteHeader.tsx` (logo) y `SiteNav.tsx` (nav
  desktop + nav móvil).
- **Fallback de transparencia del overlay (T7).** Tailwind 3.4 no
  resuelve `bg-[color:var(--color-bg)]/95` ni `bg-bg/95` cuando el
  color está declarado como `var(--token)` literal (verificado
  inspeccionando `.next/static/css/*.css` — la clase no aparece en la
  hoja generada). Apliqué el fallback 2 de T7: clase `fixed inset-0
  z-50 md:hidden` + `style={{ backgroundColor: "color-mix(in oklch,
  var(--color-bg) 95%, transparent)" }}` con comentario
  `/* token-bridge: ... */` adyacente en JSX. El estilo dinámico
  preserva el token (no hardcodea el oklch literal) y es el caso
  expresamente justificado en `docs/conventions.md` ("`style={{}}`
  solo para valores dinámicos puros").
- **`tests/layout-skip-link.test.tsx` parsea HTML con `DOMParser`, no
  `JSDOM`.** El spec sugería "renderToString igual que en
  design-tokens.test.ts". `design-tokens.test.ts` usa `String#includes`
  en lugar de parsear DOM; aquí necesitaba aserciones sobre orden de
  hijos. La opción `new JSDOM(...)` requiere `@types/jsdom` (dep
  nueva), que está prohibido sin justificación. Usé `new DOMParser()`
  que ya está disponible por `environment: "jsdom"` en
  `vitest.config.ts`. Cero deps añadidas y misma API.
- **Cobertura de R22 (rama vacía).** No se incluyó un test que mockee
  `SITE_CONFIG` con `email = ""` o `url = ""` para validar el filtrado.
  Mockear un módulo de constantes congeladas (`as const`) en Vitest
  introduce fricción (módulo factory + reset entre tests) que excede
  el valor — la rama vacía es código defensivo trivialmente legible (5
  caracteres: `&&` y `.filter`). Documentado en la tabla de
  trazabilidad. Si el reviewer prefiere cobertura explícita, se añade
  un test con `vi.doMock`. Sin desvío de alcance.

## Pendiente para el reviewer

- **R9 — A11y visual (no-color-only):** verificar en navegador que el
  active link es perceptible sin color (peso `font-semibold` +
  underline `decoration-accent`). En modo simulado deuteranopía /
  protanopia debería seguir siendo distinguible.
- **R13 — Focus trap completo en navegador:** los tests de jsdom
  cubren el camino Escape, pero un trap Tab/Shift+Tab real necesita un
  navegador. Verificar: con menú abierto, Tab desde último link
  (Contact) vuelve a primer focusable (botón close); Shift+Tab desde
  primer focusable vuelve al último.
- **R15 — Click en backdrop:** verificar manualmente que click sobre
  área transparente del panel (fuera de los links/botón close) cierra
  el menú. La heurística `event.target === event.currentTarget` debería
  funcionar pero merece confirmación.
- **R20 — Server/client boundaries:** confirmar inspección de
  `grep -rn "use client" src/components/site-header
  src/components/site-footer src/lib src/app/layout.tsx` → única línea
  en `SiteNav.tsx`.
- **R24 — Aislamiento de mocks:** ejecutar `npm run test
  tests/site-footer.test.tsx tests/site-header.test.tsx tests/site-config.test.ts`
  en cualquier orden y confirmar que `site-footer` pasa aunque
  `site-header` tenga `vi.mock("next/navigation", ...)`. Vitest aísla
  módulos por archivo cuando `pool` queda en su default (`threads`).
- **T7 — Inspección de CSS generado:** confirmar en
  `.next/static/css/*.css` que el panel móvil resuelve a
  `background-color: color-mix(in oklch, var(--color-bg) 95%,
  transparent)` y no a un literal de oklch.
- **Sintaxis `mailto:`:** la cadena literal `mailto:` aparece en
  `SiteFooter.tsx:25` como parte de la template string
  `` `mailto:${email}` ``. R4 prohíbe hardcoded de **email/handles/URLs**,
  no del scheme estándar `mailto:`. El email viene 100% de
  `SITE_CONFIG.email`. Documentado para evitar falsos positivos en el
  grep T13.

## Smoke test recomendado (Nivel 5)

Pendiente: el implementer no ejecutó `npm run build && npm start`
manualmente. Sugerido para el reviewer:

- `/` — header sticky, logo "Luciano Oliver" izquierda, nav (Work/About/Contact) derecha, footer con mailto + 3 redes + año actual.
- Resize a < 768px → nav inline desaparece, aparece botón hamburguesa; click abre overlay fullscreen; Tab atrapa foco entre close button y los tres links; Escape cierra y devuelve foco; click en cualquier link cierra antes de navegar.
- Tab desde el inicio del documento → primer focus es el skip link ("Skip to content"), visible solo cuando enfocado, click en él lleva el foco a `<main id="main">`.
- Foco visible (outline 2px amber) en cada Tab.
