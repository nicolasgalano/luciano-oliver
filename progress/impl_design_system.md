# Implementación design_system

## Estado
- Tareas completadas: 11/11
- `./init.sh`: PASS (typecheck OK, lint OK, 13 tests OK en 4 archivos)
- `npm run build`: PASS (compilado limpio, 4 páginas estáticas generadas)

## Archivos creados/modificados

- `src/styles/tokens.css` (nuevo, 80 líneas) — Fuente única de tokens dark-first
  bajo `:root`: 10 colores OKLCH, 13 espacios (escala 4px), 6 radios, 3
  sombras, 10 tamaños tipográficos (ratio Major Third), 4 line-heights, 3
  trackings, 2 familias (`--font-display`, `--font-body` con fallback de
  sistema), 3 duraciones y 3 easings.
- `src/styles/globals.css` (modificado, 84 líneas) — Importa `tokens.css`,
  declaras `@tailwind` base/components/utilities, reset moderno,
  `background`/`color`/`font-family` desde tokens, defaults de h1-h6 a
  `--font-display`, focus visible con `--color-focus`, media query
  `prefers-reduced-motion`.
- `src/app/layout.tsx` (modificado, 28 líneas) — Carga `Geist` (display,
  preload) e `Inter` (body, sin preload) vía `next/font/google`, expone
  variables `--font-display-loaded` y `--font-body-loaded`, aplica
  `className="dark"` al `<html>`.
- `tailwind.config.ts` (modificado, 96 líneas) — `darkMode: "class"` y
  `theme.extend` que referencia tokens via `var(--token)` en colors,
  spacing, borderRadius, boxShadow, fontFamily, fontSize, lineHeight,
  letterSpacing, transitionDuration, transitionTimingFunction. Cero
  valores hardcoded.
- `src/components/Container.tsx` (nuevo, 30 líneas) — Server Component
  con prop `size` (narrow/default/wide), `as`, `className`. `max-w-[40rem]
  | 70rem | 90rem` con padding responsivo `px-4 sm:px-6 lg:px-8`. Data
  attribute `data-container-size` para tests.
- `src/components/Stack.tsx` (nuevo, 73 líneas) — Server Component con
  props `direction`, `gap` (1..16), `align`, `justify`, `as`, `className`.
  Mapas literales para cada eje, defaults column/4/stretch/start. Data
  attributes para tests.
- `tests/container.test.tsx` (nuevo, 5 tests) — Verifica default render,
  size=default, diferenciación de tres variantes, merge de className,
  prop `as`.
- `tests/stack.test.tsx` (nuevo, 4 tests) — Verifica defaults, direction
  row, mapeo de gap, merge de className.
- `tests/design-tokens.test.ts` (nuevo, 3 tests) — Recorre las 10
  secciones de `theme.extend`, asserta que todo valor es `var(--...)` o
  está en la allowlist `["0", "9999px"]`; verifica `darkMode === "class"`;
  renderiza `RootLayout` con `renderToString` y asserta que el HTML
  contiene `class="dark`.
- `tests/stubs/next-font-google.ts` (nuevo) — Stub de `Geist` e `Inter`
  para entorno Vitest (`next/font/google` es un codemod del compilador
  de Next y su módulo runtime queda vacío). Necesario para poder
  importar `RootLayout` en tests.
- `vitest.config.ts` (modificado) — Añadido alias `next/font/google` →
  `tests/stubs/next-font-google.ts`. Resto del config intacto.

## Trazabilidad R<n> → archivo / test

| Req  | Archivo / Test |
|------|----------------|
| R1   | `src/styles/tokens.css` (10 tokens de color en `:root`); test indirecto vía `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"` (consume los tokens). |
| R2   | `src/styles/tokens.css` (13 índices de espaciado); `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"` (referencia spacing). |
| R3   | `src/styles/tokens.css` (6 tokens de radius); `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"`. |
| R4   | `src/styles/tokens.css` (3 sombras); `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"`. |
| R5   | `src/styles/tokens.css` (10 sizes + 4 line-heights + 3 trackings); `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"`. |
| R6   | `src/styles/tokens.css` (3 duraciones + 3 easings); `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"`. |
| R7   | `src/styles/tokens.css` (`--font-display`, `--font-body` con fallback `ui-sans-serif, system-ui, sans-serif`); smoke visual (sin test unitario directo). |
| R8   | `tailwind.config.ts`; `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token), not literal values"`. |
| R9   | `tailwind.config.ts`; `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token), not literal values"` (asserta no-literales). |
| R10  | `src/app/layout.tsx` (`Geist({variable: "--font-display-loaded"})`, `Inter({variable: "--font-body-loaded"})`); cobertura por `npm run build` PASS. |
| R11  | `src/styles/globals.css` (`body { font-family: var(--font-body) }` y `h1..h6 { font-family: var(--font-display) }`); smoke visual. |
| R12  | `src/app/layout.tsx` (`className="dark …"`); `tests/design-tokens.test.ts::"layout sets html className to include 'dark' for default dark mode"`. |
| R13  | `src/styles/globals.css` (import tokens primero, reset, `:focus-visible`); smoke visual. |
| R14  | `src/styles/globals.css` (bloque `@media (prefers-reduced-motion: reduce)`); smoke visual. |
| R15  | `src/components/Container.tsx`; `tests/container.test.tsx::"renders children inside a div by default"`, `"applies max-w-[70rem] when size='default'"`, `"respects the as prop to change the root tag"`. |
| R16  | `src/components/Container.tsx`; `tests/container.test.tsx::"renders narrow, default, wide with different max-width classes"`. |
| R17  | `src/components/Stack.tsx`; `tests/stack.test.tsx::"renders flex-col with gap-4 by default"`, `"maps gap prop to the corresponding gap-N class"`. |
| R18  | `src/components/Stack.tsx`; `tests/stack.test.tsx::"renders flex-col with gap-4 by default"`, `"renders flex-row when direction='row'"`. |
| R19  | `src/components/Container.tsx`, `src/components/Stack.tsx`; `tests/container.test.tsx::"preserves consumer className alongside internal classes"`, `tests/stack.test.tsx::"merges consumer className with internal classes"`. |
| R20  | Cobertura cumplida por los tres archivos: `tests/container.test.tsx` (5 tests), `tests/stack.test.tsx` (4 tests), `tests/design-tokens.test.ts` (3 tests). |

## Decisiones y desvíos

- **Stub de `next/font/google` para Vitest.** El módulo runtime de
  `next/font/google` queda vacío fuera del compilador de Next (los
  `Geist`/`Inter` son codemods SWC). El diseño aprobado (`design.md`)
  pide explícitamente `renderToString(RootLayout)` para verificar R12, lo
  cual exige importar `layout.tsx`, que a su vez importa `Geist`/`Inter`.
  Para honrar la intención del spec sin tocar el código de la app, añadí
  `tests/stubs/next-font-google.ts` (devuelve `{variable, className,
  style}` falsos) y un alias en `vitest.config.ts`. Esto NO es un mock
  de runtime de Next (rutas, RSC, etc.) sino del *codemod* de fonts —
  consistente con el espíritu de `docs/conventions.md` ("renderiza en
  aislamiento" sin depender del compilador de Next). Si el reviewer
  prefiere otra estrategia (p. ej. test "artefacto" leyendo `layout.tsx`
  como string), es un cambio mecánico.
- **CSS de tokens en formato condensado.** El diseño documenta los
  tokens con comentarios alineados; los implementé con comentarios más
  cortos (un comentario por bloque) para mantener Prettier feliz y
  evitar líneas > 100 chars en líneas como `--space-12`. Los valores son
  idénticos al spec.
- **Sin desvíos de alcance.** Cero archivos fuera de los enumerados en
  `design.md`. Sin lib/, sin componentes adicionales, sin tocar
  `next.config.ts` ni `package.json`.

## Pendiente para el reviewer

- Confirmar que el approach del stub `next/font/google` es aceptable
  como verificación de R12. Alternativas posibles si no convence:
  (a) test que lee `src/app/layout.tsx` como texto y asserta substring
  `"dark"` en el JSX (menos preciso pero sin alias), (b) E2E con build
  real (fuera del alcance de esta feature).
- Verificar visualmente (smoke `npm run dev`) que la home aplica fondo
  oscuro, tipografía Geist en h1, Inter en body, focus ring ámbar al
  tabular. Esto cubre R7, R11, R13, R14 que tienen verificación
  primariamente visual.
- Confirmar que `tests/stubs/` queda como una convención aceptada del
  repo (no estaba documentada antes; podría documentarse en
  `docs/conventions.md` si se quiere formalizar).
