# design_system — Tasks

> Checklist ejecutable para el `implementer`. Cada task es un paso
> atómico con trazabilidad explícita a uno o más `R<n>` de
> `requirements.md`. Ejecutar en orden — los tests al final dependen
> de todo lo anterior.

## Tokens y estilos globales

- [x] T1 — Crear `src/styles/tokens.css` con todas las custom properties
  declaradas en el bloque `:root` documentado en `design.md`:
  - Color (10 tokens, incluido focus y accent-contrast).
  - Espaciado (13 índices: 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24).
  - Radios (6 tokens).
  - Sombras (3 tokens).
  - Tipografía: 10 sizes, 4 line-heights, 3 trackings, dos familias
    (`--font-display`, `--font-body`) que referencian
    `var(--font-display-loaded, …)` y `var(--font-body-loaded, …)`.
  - Motion: 3 duraciones, 3 easings.
  Cubre: R1, R2, R3, R4, R5, R6, R7.

- [x] T2 — Modificar `src/styles/globals.css` para:
  - `@import "./tokens.css";` como primera línea.
  - Mantener las tres directivas `@tailwind base/components/utilities`.
  - Añadir reset moderno (`box-sizing` global, reset de `margin`).
  - Aplicar `background: var(--color-bg)`, `color: var(--color-text)`,
    `font-family: var(--font-body)`, `color-scheme: dark` al
    `html`/`body`.
  - Definir defaults de `h1`-`h6` con `font-family: var(--font-display)`,
    `line-height: var(--line-height-tight)`,
    `letter-spacing: var(--tracking-tight)`, `margin: 0`.
  - Añadir reglas `:focus-visible` con outline en
    `var(--color-focus)` y `outline-offset: 2px`.
  - Añadir bloque `@media (prefers-reduced-motion: reduce)` que
    neutraliza `animation-duration` y `transition-duration`.
  Cubre: R11, R13, R14.

## Carga de fuentes y modo oscuro

- [x] T3 — Modificar `src/app/layout.tsx` para:
  - Importar `Geist` e `Inter` desde `next/font/google`.
  - Configurar `Geist` con `subsets: ["latin"]`,
    `variable: "--font-display-loaded"`, `display: "swap"`,
    `preload: true`.
  - Configurar `Inter` con `subsets: ["latin"]`,
    `variable: "--font-body-loaded"`, `display: "swap"`,
    `preload: false`.
  - Aplicar al `<html>`: `lang="en"` y
    `className="dark ${fontDisplay.variable} ${fontBody.variable}"`.
  - Mantener `import "@/styles/globals.css"` como primera línea.
  Cubre: R10, R12.

## Tailwind: extender con referencias a tokens

- [x] T4 — Modificar `tailwind.config.ts` para que `theme.extend`
  referencie los tokens (todos los valores son strings `var(--…)`,
  ningún valor literal duplicado):
  - `colors`: bg, surface, elevated, border, text, text-muted,
    text-subtle, accent, accent-contrast, focus.
  - `spacing`: índices 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24.
  - `borderRadius`: none, sm, md, lg, xl, full.
  - `boxShadow`: sm, md, lg.
  - `fontFamily`: display, body, sans (sans alias de body).
  - `fontSize`: xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl.
  - `lineHeight`: tight, snug, normal, relaxed.
  - `letterSpacing`: tight, normal, wide.
  - `transitionDuration`: fast, base, slow.
  - `transitionTimingFunction`: out, in-out, emphasized.
  Añadir además `darkMode: "class"` al root del config.
  Cubre: R8, R9.

## Primitivas de layout

- [x] T5 — Crear `src/components/Container.tsx` como Server Component
  (sin `"use client"`) con la firma de `design.md`:
  - Props: `children`, `size?: "narrow" | "default" | "wide"`,
    `as?: ElementType`, `className?: string`.
  - Mapeo `SIZE_CLASS`: narrow → `max-w-[40rem]`, default →
    `max-w-[70rem]`, wide → `max-w-[90rem]`.
  - Clases base: `mx-auto w-full px-4 sm:px-6 lg:px-8` + clase de size.
  - Atributo `data-container-size={size}` en el nodo raíz.
  - Merge de `className` consumer (concatenación con space).
  - Named export `Container`.
  Cubre: R15, R16, R19.

- [x] T6 — Crear `src/components/Stack.tsx` como Server Component (sin
  `"use client"`) con la firma de `design.md`:
  - Props: `children`, `direction?`, `gap?`, `align?`, `justify?`,
    `as?`, `className?`.
  - Defaults: `direction="column"`, `gap="4"`, `align="stretch"`,
    `justify="start"`.
  - Mapas literales: `DIRECTION_CLASS`, `GAP_CLASS` (10 entradas: 1, 2,
    3, 4, 5, 6, 8, 10, 12, 16), `ALIGN_CLASS`, `JUSTIFY_CLASS`.
  - Clases base: `flex` + las cuatro derivadas.
  - Atributos `data-stack-direction` y `data-stack-gap` en el nodo
    raíz.
  - Merge de `className` consumer.
  - Named export `Stack`.
  Cubre: R17, R18, R19.

## Tests

- [x] T7 — Crear `tests/container.test.tsx` con casos:
  - `it("renders children inside a div by default")`.
  - `it("applies max-w-[70rem] when size='default'")` — verifica clase
    y `data-container-size="default"`.
  - `it("renders narrow, default, wide with different max-width classes")` —
    monta los tres y asserta que cada uno tiene su clase única.
  - `it("preserves consumer className alongside internal classes")`.
  - `it("respects the `as` prop to change the root tag")` — render con
    `as="article"` y assertion sobre `nodeName`.
  Cubre: R15, R16, R19, R20.

- [x] T8 — Crear `tests/stack.test.tsx` con casos:
  - `it("renders flex-col with gap-4 by default")`.
  - `it("renders flex-row when direction='row'")` — verifica clase y
    `data-stack-direction="row"`.
  - `it("maps gap prop to the corresponding gap-N class")` — monta con
    `gap="2"` y `gap="8"` y asserta clases distintas.
  - `it("merges consumer className with internal classes")`.
  Cubre: R17, R18, R19, R20.

- [x] T9 — Crear `tests/design-tokens.test.ts` con casos:
  - `it("tailwind config references tokens via var(--token), not literal values")` —
    importa `tailwindConfig` desde `tailwind.config.ts`, recorre las
    secciones `theme.extend` listadas en T4 y asserta que cada valor
    string empieza con `"var(--"`, o está en la allowlist
    `["0", "9999px"]` (radius-full / spacing-0). Asegura que ningún
    valor literal (HEX, OKLCH, ms, rem) se duplica.
  - `it("layout sets html className to include 'dark' for default dark mode")` —
    importa `RootLayout` desde `@/app/layout`, lo invoca con un child
    `<div>ok</div>` y serializa con `renderToString` de
    `react-dom/server`; asserta que el output contiene `class="dark`
    (substring). Si el renderizado server requiere `await` por ser
    async RSC, manejar con `await`.
  Cubre: R8, R9, R12, R20.

## Verificación final

- [x] T10 — Ejecutar en este orden y verificar exit code 0 en cada uno:
  `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test`.
  Si alguno falla, **NO** marcar la feature como done: documentar el
  fallo en `progress/impl_design_system.md` con el error textual y
  detener el flujo. Cubre: verificación integral de R1-R20.

- [x] T11 — Crear/actualizar `progress/impl_design_system.md` con la
  tabla de trazabilidad `R<n> → test::name` (un test concreto por cada
  requirement con verificación automatizable, y "smoke visual" para
  los puramente visuales). Cubre: requisito de trazabilidad de
  `docs/specs.md`.
