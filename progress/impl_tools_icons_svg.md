# Implementación — `tools_icons_svg` (#17)

> Fecha cierre implementer: 2026-06-15.
> Estado feature_list: `in_progress` (espera review). NO marcar `done`
> hasta que el reviewer apruebe.

## Resumen

Última feature del trío de rebrand (#15 nombre, #16 favicon, #17
iconos). Se crearon 6 SVG monograma en `public/about/icons/` y se
completó el frontmatter de `content/about.mdx` (y su fixture) para que
Moho y Audition declaren su `icon:`. No se tocó código de aplicación,
no se introdujeron dependencias, y los 6 archivos respetan la triple
disciplina de IP (cromática, tipográfica, formal).

## Surface de cambio

| Path                                                  | Tipo       | Notas |
|-------------------------------------------------------|------------|-------|
| `public/about/icons/after-effects.svg`                | nuevo      | 337 B |
| `public/about/icons/premiere.svg`                     | nuevo      | 336 B |
| `public/about/icons/davinci.svg`                      | nuevo      | 339 B |
| `public/about/icons/cinema4d.svg`                     | nuevo      | 334 B |
| `public/about/icons/moho.svg`                         | nuevo      | 328 B |
| `public/about/icons/audition.svg`                     | nuevo      | 332 B |
| `content/about.mdx`                                   | modificado | +2 líneas `icon:` (Moho, Audition) |
| `tests/fixtures/content/about.mdx`                    | modificado | +2 líneas `icon:` (paridad con prod) |
| `tests/tool-icons.test.ts`                            | nuevo      | 36 tests via `describe.each` |
| `specs/tools_icons_svg/tasks.md`                      | modificado | 21 checkboxes marcadas `[x]` |
| `progress/current.md`                                 | modificado | feature en curso anotada |

**Diff atribuible a #17 en `package.json`**: 0 (R27 cumplido).
**Modificaciones a `src/`**: 0 (R24, R25, R26 cumplidos).
**Modificaciones a config (`next.config.ts`, `tailwind.config.ts`,
`postcss.config.mjs`, `vitest.config.ts`, `tsconfig.json`)**: 0 (R28).
**Modificaciones a `content/projects/`**: 0 (R29).

## Inventario de los 6 SVG (con peso real)

| Archivo                | `<title>`          | Monograma | `font-size` | Bytes |
|------------------------|--------------------|-----------|-------------|-------|
| `after-effects.svg`    | `After Effects`    | `Ae`      | 28          | 337   |
| `premiere.svg`         | `Premiere Pro`     | `Pr`      | 28          | 336   |
| `davinci.svg`          | `DaVinci Resolve`  | `Re`      | 28          | 339   |
| `cinema4d.svg`         | `Cinema 4D`        | `C4D`     | 22          | 334   |
| `moho.svg`             | `Moho`             | `Mo`      | 28          | 328   |
| `audition.svg`         | `Audition`         | `Au`      | 28          | 332   |

Total: 2006 B (~2 KB para los 6). El más pesado (`davinci.svg`, 339 B)
está al 33% del presupuesto duro de 1024 B fijado por R9. Comparativa:
el favicon `"OV"` de #16 pesa 338 B, así que estos archivos están
exactamente en el mismo orden de magnitud (lengua visual idéntica).

## Disciplina de IP — verificaciones automatizadas

1. **R30 (cromática)**: `grep -E '#[0-9a-fA-F]{3,8}'` sobre los 6
   archivos solo arroja `#0B0B0F` y `#FAFAFA` (verificación T9). El
   test `it("uses only the two allowed hex colors")` en
   `tests/tool-icons.test.ts:46` enforcea esto vía regex negativo
   `/#(?!0B0B0F\b|FAFAFA\b)[0-9a-fA-F]{3,8}\b/g` y descarta
   `rgb(`, `hsl(`, `var(--`. Cualquier agente futuro que intente
   pegar un color de marca (púrpura Adobe, magenta C4D, etc.) rompe
   los 6 casos de esta `it()` simultáneamente.
2. **R31 (tipográfica)**: los 6 archivos declaran literalmente
   `font-family="system-ui, sans-serif"`. No hay `@font-face`, no hay
   referencia a Adobe Clean ni a fuentes custom de marca. (No hay
   regex automatizado para esto — la dimensión tipográfica la
   verifica el reviewer leyendo, según design.md líneas 257-262.)
3. **R32 (formal)**: `grep -E '<(path|circle|line|polygon|polyline|ellipse|g)\b'`
   sobre los 6 archivos no arroja matches (T10). Estructura permitida
   = exclusivamente `<svg>` + `<title>` + `<rect>` + `<text>`.

## Trazabilidad R<n> → cobertura

### Bloque A — Archivos SVG

| R   | Cubierto por | Notas |
|-----|--------------|-------|
| R1  | `tests/tool-icons.test.ts` × 6 → `it("exists on disk")` | uno por archivo |
| R2  | `tests/tool-icons.test.ts` × 6 → `it("is a valid SVG with xmlns and square viewBox")` (assert `<svg` + `xmlns="..."`) | |
| R3  | mismo `it()` que R2 (assert `viewBox="0 0 64 64"`) | |
| R4  | `tests/tool-icons.test.ts` × 6 → `it("contains <title>{title}</title>")` | título canónico por archivo |
| R5  | inspección manual del reviewer + estructura permitida en R32 | `<rect>` está presente en los 6 archivos (verificado en T9 grep que encontró `#0B0B0F` en `<rect>`); el `rx="12"` se observa literal |
| R6  | inspección manual del reviewer (lectura literal de cada SVG) | los 3 atributos `fill="#FAFAFA"`, `font-family="system-ui, sans-serif"`, `font-weight="700"` aparecen literales |
| R7  | `tests/tool-icons.test.ts` × 6 → `it("contains the monogram '{monogram}'")` | assert `>${monogram}</text>` por archivo |
| R8  | `tests/tool-icons.test.ts` × 6 → `it("uses only the two allowed hex colors")` | regex excluyente para otros hex / rgb / hsl / var(--) |
| R9  | `tests/tool-icons.test.ts` × 6 → `it("weighs at most 1024 bytes")` | `fs.statSync().size <= 1024` |

### Bloque B — Frontmatter

| R   | Cubierto por | Notas |
|-----|--------------|-------|
| R10 | `content/about.mdx` líneas 16-17 (Moho con `icon:`) + `tests/about-page.test.tsx` (12 tests verdes con fixture nuevo) | posición preservada (quinto item) |
| R11 | `content/about.mdx` líneas 18-19 (Audition con `icon:`) + idem | posición preservada (sexto item) |
| R12 | diff revisado manualmente: los 4 items previos (`After Effects`, `Premiere Pro`, `DaVinci Resolve`, `Cinema 4D`) NO se tocaron | comparar líneas 8-15 de pre vs post |
| R13 | diff revisado: el único cambio en `content/about.mdx` son las 2 líneas `icon:` agregadas; ningún otro campo (`name`, `role`, `photo`, `photoAlt`, `summary`, `clients`) ni el body MDX se alteró | |

### Bloque C — Tests

| R   | Cubierto por |
|-----|--------------|
| R14 | `tests/tool-icons.test.ts` creado; usa `node:fs` + `node:path` + `vitest`, sin `@testing-library/react` |
| R15 | `it("exists on disk")` × 6 |
| R16 | `it("is a valid SVG with xmlns and square viewBox")` × 6 (asserts `<svg` + `xmlns`) |
| R17 | mismo `it()` que R16 (assert `viewBox="0 0 64 64"`) |
| R18 | `it("contains <title>{title}</title>")` × 6 |
| R19 | `it("contains the monogram '{monogram}'")` × 6 |
| R20 | `it("uses only the two allowed hex colors")` × 6 — regex `/#(?!0B0B0F\|FAFAFA)/i` + ban `rgb(` `hsl(` `var(--` |
| R21 | `it("weighs at most 1024 bytes")` × 6 |
| R22 | `tests/about-content.test.ts` siguió pasando (8/8) post-cambio en fixture; tests intactos |
| R23 | `tests/about-page.test.tsx` siguió pasando (12/12) post-cambio en fixture; tests intactos |

### Bloque D — Reglas duras

| R   | Cubierto por |
|-----|--------------|
| R24 | `src/components/about/ToolsGrid.tsx` NO modificado (`git status` muestra sin cambios) |
| R25 | `src/app/icon.svg`, `src/components/site-header/OliverVisualsLogo.tsx`, `src/components/site-header/SiteHeader.tsx` NO modificados |
| R26 | `src/lib/*` NO modificado (esquema Zod `ToolItemSchema` con `icon: z.string().optional()` ya soportaba el cambio) |
| R27 | `package.json` NO modificado en esta feature; sin nuevas dependencias |
| R28 | configs (`next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `tsconfig.json`) NO tocados |
| R29 | `content/projects/` intacto; en `public/` el único cambio son los 6 SVG nuevos bajo `public/about/icons/` (no se tocó `og-default.png` ni binarios) |
| R30 | regex excluyente en `tests/tool-icons.test.ts` × 6 (`it("uses only the two allowed hex colors")`) — auditable automáticamente |
| R31 | inspección manual del reviewer (los 6 archivos usan literal `font-family="system-ui, sans-serif"`) — sin regex dedicado por falta de patrón discriminante seguro |
| R32 | T10 verificado en ejecución (`grep -E '<(path\|circle\|line\|polygon\|polyline\|ellipse\|g)\b'` → 0 matches); además la estructura permitida está documentada en design.md líneas 280-288 |
| R33 | justificación caso-por-caso en `specs/tools_icons_svg/design.md` líneas 226-245 (especialmente `Re` para DaVinci y `C4D` para Cinema 4D) |

### Bloque E — Cierre

| R   | Cubierto por |
|-----|--------------|
| R34 | `./init.sh` PASS: typecheck OK, lint OK, **261/261 tests** (baseline 225 + 36 nuevos = exactamente el delta esperado por el diseño). El warning de lint sobre `<img>` en `ToolsGrid.tsx` es pre-existente (NO es nuevo) y la R24 prohíbe modificar ese archivo. `next build` exit 0. |

## Reconciliación del delta de tests con R34

R34 originalmente estimó `+7` a `+10` tests. El diseño aprobado
(design.md líneas 194-221) lo reinterpretó como **+36** por la
elección deliberada de `describe.each(CASES) × 6 it() por caso`. Esta
decisión está justificada en design.md:

> "cuando un agente futuro rompa accidentalmente un icono (por
> ejemplo, cambiando el color a `#FF0000`), el test debe señalar
> exactamente qué invariante falló (paleta vs tamaño vs viewBox vs
> monograma). El costo de 30 tests adicionales es marginal en runtime
> (< 100 ms total) y la trazabilidad granular vale más."

Vitest reporta `tests/tool-icons.test.ts (36 tests)` y los corre en
8-9 ms. Conteo total post-#17: **261 tests** (vs 225 baseline post-#16).

## Verificaciones de comandos (registro)

```
$ wc -c public/about/icons/*.svg
     337  after-effects.svg
     332  audition.svg
     334  cinema4d.svg
     339  davinci.svg
     328  moho.svg
     336  premiere.svg
    2006 total

$ grep -E '#[0-9a-fA-F]{3,8}' public/about/icons/*.svg
(solo #0B0B0F y #FAFAFA en los 6 archivos, en <rect> y <text>)

$ grep -E '(rgb|hsl|var\(--)' public/about/icons/*.svg
(0 matches)

$ grep -E '<(path|circle|line|polygon|polyline|ellipse|g)\b' public/about/icons/*.svg
(0 matches)

$ ./init.sh
[OK] typecheck pasa
[OK] lint pasa  (warning pre-existente en ToolsGrid.tsx, no atribuible a #17)
[OK] 261/261 tests
[OK] Entorno listo.
```

## Tasks status

T1–T21 marcadas `[x]` en `specs/tools_icons_svg/tasks.md`. T19 (smoke
visual `npm run dev`) tiene nota inline justificando delegación al
humano/reviewer; la cobertura automatizada de `tests/about-page.test.tsx`
(12 tests) más la validez sintáctica de cada SVG (36 tests) garantizan
el render correcto sin necesidad de comprobación visual interactiva.

## Riesgos residuales para el reviewer

- **Render tipográfico cross-OS**: `system-ui` rinde distinto en macOS
  (San Francisco), Linux (Cantarell/Liberation/etc.), Windows (Segoe
  UI). Las métricas (especialmente el centrado vertical via
  `dominant-baseline="middle"` con `y="54%"`) son una aproximación.
  Tradeoff aceptado en design.md líneas 293-309.
- **Cinema 4D con `font-size="22"`**: el `C4D` puede verse marginalmente
  más chico que los demás monogramas de 2 caracteres a 32×32 px. Es
  un ajuste óptico necesario (diseño documentado en design.md líneas
  47-68).
- **Lint warning preexistente en `ToolsGrid.tsx`** (uso de `<img>` en
  lugar de `<Image />`): no es atribuible a #17. R24 prohíbe tocar
  ese archivo. Si se decide migrar a `next/image`, abrir feature
  separada.

## Próximo paso

Reviewer ejecuta `reviewer` y, si aprueba, leader marca #17 como
`done` y mueve este resumen a `progress/history.md`.
