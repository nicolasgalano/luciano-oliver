# Review design_system

## Veredicto
APPROVE

## Trazabilidad R<n> → verificación

- **R1** (10 tokens de color en `:root`) → `src/styles/tokens.css` L2-L12 declara los 10 nombres exactos del requirement (`--color-bg`, `--color-surface`, `--color-elevated`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-text-subtle`, `--color-accent`, `--color-accent-contrast`, `--color-focus`). Verificación indirecta: `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token)"` itera `colors` y exige `var(--…)`, lo cual obligaría a que existan. **PASS**.
- **R2** (13 índices de spacing) → `src/styles/tokens.css` L15-L27 declara los 13 índices exigidos. Cubierto indirectamente por `tests/design-tokens.test.ts` recorriendo `spacing`. **PASS**.
- **R3** (6 radios) → `src/styles/tokens.css` L30-L35 declara los 6 (none/sm/md/lg/xl/full). **PASS**.
- **R4** (3 sombras) → `src/styles/tokens.css` L38-L40. **PASS**.
- **R5** (10 sizes + 4 line-heights + 3 trackings) → `src/styles/tokens.css` L46-L64 declara los 17 tokens. **PASS**.
- **R6** (3 duraciones + 3 easings) → `src/styles/tokens.css` L67-L73. **PASS**.
- **R7** (`--font-display` / `--font-body` con referencia a `var(--font-…-loaded)` + fallback de sistema) → `src/styles/tokens.css` L43-L44 (`var(--font-display-loaded, ui-sans-serif), system-ui, sans-serif`). Verificación visual (smoke); no hay test unitario directo, pero el contrato es trivialmente cumplido por inspección de archivo. **PASS** (smoke).
- **R8** (Tailwind extiende los tokens via `var(--token)`) → `tailwind.config.ts` L7-L86 referencia las 10 secciones; `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token), not literal values"` itera las 10 secciones nombradas y verifica que cada valor empieza por `var(--`. **PASS**.
- **R9** (NO duplicación de literales en Tailwind) → mismo test que R8 incluye assertion negativa (única excepción: allowlist `["0", "9999px"]`). **PASS**.
- **R10** (next/font con dos familias como CSS variables) → `src/app/layout.tsx` L3-L17 instancia `Geist` con `variable: "--font-display-loaded"` e `Inter` con `variable: "--font-body-loaded"`, ambas con `display: "swap"`; aplica `${fontDisplay.variable} ${fontBody.variable}` al `<html>` (L23). `npm run build` PASS confirma que el codemod resuelve. **PASS**.
- **R11** (body usa `var(--font-body)`; h1-h6 usan `var(--font-display)` por defecto) → `src/styles/globals.css` L27 (`body { font-family: var(--font-body); }`) y L34-L44 (`h1..h6 { font-family: var(--font-display); }`). Verificación por inspección de archivo (smoke). **PASS** (smoke).
- **R12** (paleta oscura por defecto: `className="dark"` en `<html>` + paleta oscura + contraste AA) → `src/app/layout.tsx` L23 aplica `dark`; `tests/design-tokens.test.ts::"layout sets html className to include 'dark' for default dark mode"` lo verifica con `renderToString`. Contraste AA `--color-text` (`oklch(0.97 …)`, ≈ blanco) sobre `--color-bg` (`oklch(0.16 …)`, near-black) es ampliamente superior a 4.5:1 (verificable matemáticamente con OKLCH `L`). **PASS**.
- **R13** (`globals.css` con import-first, tailwind directivas, reset, focus visible con `--color-focus`) → `src/styles/globals.css` L1 (`@import "./tokens.css";`), L3-L5 (tailwind directivas), L7-L17 (reset box-sizing + margin), L58-L62 (`:focus-visible` con `outline: 2px solid var(--color-focus)`). **PASS** (smoke).
- **R14** (`prefers-reduced-motion: reduce` neutraliza transition/animation duration) → `src/styles/globals.css` L69-L78 contiene el `@media` con las reglas `animation-duration: 0.01ms !important; transition-duration: 0.01ms !important;`. **PASS** (smoke).
- **R15** (`<Container>` Server Component, `size`, `as`, `className`, padding responsivo) → `src/components/Container.tsx` (sin `"use client"`, tipos correctos, `mx-auto w-full px-4 sm:px-6 lg:px-8`). Tests: `"renders children inside a div by default"`, `"applies max-w-[70rem] when size='default'"`, `"respects the as prop to change the root tag"`. **PASS**.
- **R16** (narrow < default < wide por max-width) → `tests/container.test.tsx::"renders narrow, default, wide with different max-width classes"` asserta clases distintas y exclusivas. **PASS**.
- **R17** (`<Stack>` Server Component, props completas, defaults `column`/`4`/`stretch`/`start`, 10 entradas de GAP) → `src/components/Stack.tsx` L18-L48 mapas, L50-L57 defaults. Tests: `"renders flex-col with gap-4 by default"`, `"maps gap prop to the corresponding gap-N class"`. **PASS**.
- **R18** (direction row → `flex-row`; direction column → `flex-col`) → `tests/stack.test.tsx::"renders flex-col with gap-4 by default"` y `"renders flex-row when direction='row'"` cubren ambos casos. **PASS**.
- **R19** (merge de `className` consumer, no reemplazo) → `tests/container.test.tsx::"preserves consumer className alongside internal classes"` y `tests/stack.test.tsx::"merges consumer className with internal classes"`. **PASS**.
- **R20** (cuatro tests demandados) → cubiertos por:
  - `tests/container.test.tsx::"renders narrow, default, wide with different max-width classes"` (R15/R16/R19).
  - `tests/stack.test.tsx::"renders flex-row when direction='row'"` + `"maps gap prop to the corresponding gap-N class"` (R17/R18/R19).
  - `tests/design-tokens.test.ts::"layout sets html className to include 'dark'…"` (R12).
  - `tests/design-tokens.test.ts::"tailwind config references tokens via var(--token), not literal values"` (R8/R9).
  Los cuatro tests demandados existen. **PASS**.

Cobertura total: **20/20 requirements** cubiertos por test automatizable o smoke documentado en archivo.

## Tareas

`specs/design_system/tasks.md`: **11/11 marcadas `[x]`** (T1–T11). Inspección manual confirma que cada task tiene archivo correspondiente:
- T1 → `src/styles/tokens.css` (75 líneas, 10 secciones).
- T2 → `src/styles/globals.css` (79 líneas, todas las reglas demandadas).
- T3 → `src/app/layout.tsx` (29 líneas, Geist + Inter + `className="dark"`).
- T4 → `tailwind.config.ts` (92 líneas, 10 secciones de extend + `darkMode: "class"`).
- T5 → `src/components/Container.tsx` (33 líneas).
- T6 → `src/components/Stack.tsx` (69 líneas).
- T7 → `tests/container.test.tsx` (5 tests).
- T8 → `tests/stack.test.tsx` (4 tests).
- T9 → `tests/design-tokens.test.ts` (3 tests).
- T10 → `./init.sh` PASS verificado durante esta revisión.
- T11 → `progress/impl_design_system.md` con tabla R<n> → test::name completa.

## Verificación del entorno

- **`./init.sh`**: PASS. Termina con `[OK] Entorno listo. Puedes empezar a trabajar.`
- **typecheck**: PASS (cero errores).
- **lint**: PASS (`✔ No ESLint warnings or errors`). Nota: aparece deprecación informativa de `next lint` heredada del scaffold (no es warning de código).
- **tests**: 4 archivos / 13 tests, todos en verde (`13 passed (13)`).
- **`npm run build`**: PASS. 4 páginas estáticas, sin warnings.

## Observaciones

### Consistencia spec ↔ código
La implementación es **muy disciplinada**. Todos los valores literales de `design.md` se reflejan en código byte-a-byte (paleta OKLCH, escala tipográfica Major Third, espaciado 4px, easings personalizados). La estructura de carpetas (`src/styles/`, `src/components/`) coincide con la sección "Estructura resultante" del design. Cero archivos creados fuera de los listados en `design.md`.

### Stub de `next/font/google` (`tests/stubs/next-font-google.ts`)
Decisión **razonable y bien acotada**:
- `next/font/google` es un codemod del compilador de Next; fuera de él, el módulo runtime está vacío. Importar `RootLayout` en Vitest sin stub falla porque `Geist`/`Inter` no son funciones reales en ese contexto.
- El stub devuelve la forma mínima de `FontLoaderResult` (`variable`, `className`, `style`) que `layout.tsx` consume (solo lee `.variable`). No oculta bugs reales: si `layout.tsx` cambiase la forma del consumo (p.ej. acceder a `.preload`), el stub lo evidenciaría con `undefined`.
- El alias está aislado en `vitest.config.ts` (solo afecta tests, no afecta build de producción que sigue usando el codemod real). `npm run build` PASS confirma que el código real de Next sigue funcionando.
- Convención adicional sugerida (no bloqueante): documentar `tests/stubs/` como patrón aceptado en `docs/conventions.md` si se prevén más stubs de este tipo en features futuras. Es una mejora de mantenibilidad, no un cambio requerido.

### Decisiones de diseño
- **Container size mediante `max-w-[Nrem]` arbitrary value**: aceptable y consistente con la decisión 11 del design. Una alternativa más "tailwindy" sería añadir `maxWidth: { container-narrow: ... }` en `tailwind.config.ts`, pero introduciría literales (rompiendo R9) o aliases que en realidad no aportan. La elección actual es coherente.
- **Container concatena clases con plantilla y `.trim()`**: simple y suficiente. No necesita `clsx`/`cn` en esta feature.
- **`fontFamily.sans` aliasea `var(--font-body)`**: pragmatic — utility `font-sans` de Tailwind seguirá funcionando con la familia body, consistente con el patrón "Inter como default".

### Limpieza
- Sin `console.log`, `TODO`, `FIXME` en `src/` ni `tests/`.
- Sin `"use client"` en Container/Stack (Server Components puros, como exige el spec y `docs/conventions.md`).
- Sin `any` en código nuevo.
- Sin archivos temporales ni `.DS_Store`.

### Checkpoints relevantes (CHECKPOINTS.md)
- **C3 — Arquitectura**: `src/` solo contiene `app/`, `components/`, `styles/` (`lib/` se difiere a feature 3). Sin `any`, sin `console.log`, sin `"use client"` injustificado. **OK**.
- **C4 — Verificación**: tests por componente en `tests/`, typecheck/lint/test/build verdes. **OK**.
- **C6 — SDD**: feature con `"sdd": true` tiene `requirements.md` (EARS estricto, 20 reqs), `design.md` (decisiones justificadas), `tasks.md` (11 tareas, todas `[x]`), y cada `R<n>` cubierto por test o smoke documentado en `progress/impl_design_system.md`. **OK**.
- **C7 — Calidad UI**: focus visible global definido (`:focus-visible` con outline accent), `prefers-reduced-motion` respetado, contraste `text/bg` muy superior a AA (OKLCH L=0.97 vs L=0.16). El responsive en breakpoints concretos (360/768/1280) y la verificación de "sin warnings en consola del browser" son smoke tests que aplican mejor a las features visuales posteriores (home, /work). **OK para esta feature**.

## Cambios requeridos
Ninguno. Feature lista para marcar `done`.
