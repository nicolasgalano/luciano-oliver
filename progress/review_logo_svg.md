# Review — feature #16 `logo_svg`

**Veredicto:** APPROVED

## Resumen

Implementación verificada contra `specs/logo_svg/{requirements,design,tasks}.md`
y `progress/impl_logo_svg.md`. Todos los R1–R37 trazables a archivo:línea
y/o `it()` concreto. Tasks T0..T9 marcadas `[x]` en `specs/logo_svg/tasks.md`.

## Trazabilidad confirmada

- **Bloque A (R1–R8) favicon `src/app/icon.svg`** (338 bytes ≤ 2048):
  `xmlns` línea 1, `viewBox="0 0 64 64"` línea 1, `<title>Oliver Visuals</title>`
  como **primer hijo** (línea 2), `<rect rx="12"` línea 3 (∈ [10,14]),
  literal `OV` línea 6, hex `#0B0B0F`/`#FAFAFA` únicamente (grep `var(--`
  vacío). Cubierto por `tests/favicon.test.ts` (7 `it()`, +4 nuevos: viewBox,
  `<title>`, `OV`, ≤ 2048 bytes).

- **Bloque B (R9–R14) componente `src/components/site-header/OliverVisualsLogo.tsx`**:
  Server Component (grep `"use client"` vacío), named export
  (`export function OliverVisualsLogo` línea 6), props tipadas
  `{ className?; size? }` líneas 1-4, default `size = 32` línea 8,
  `aria-hidden="true"` línea 16, `<title>Oliver Visuals</title>` primer
  hijo línea 19. Paridad estricta con favicon: mismo `viewBox="0 0 64 64"`,
  mismos hex `#0B0B0F`/`#FAFAFA`, mismo `rx="12"`, mismo monograma `OV`.

- **Bloque C (R15–R20) `src/components/site-header/SiteHeader.tsx`**:
  Único `<Link href="/">` (líneas 12-19) con orden de lectura
  `<OliverVisualsLogo size={32} />` (línea 17) → `<span>{SITE_CONFIG.name}</span>`
  (línea 18). `aria-label={`${SITE_CONFIG.name} — Inicio`}` preservado de
  #15 R22 (línea 15). Caja flex `gap-3` línea 14 (sin `style={{}}` inline).
  Cero `<Image>`/`<img>` (grep vacío).

- **Bloque D (R21–R30) tests**: `tests/favicon.test.ts` (7 `it()` total,
  4 nuevos), `tests/site-header.test.tsx` (11 `it()`, 2 nuevos en líneas
  146-167), `tests/oliver-visuals-logo.test.tsx` NUEVO con 5 `it()`
  granulares (viewBox, `<title>`, `OV`, default+`size={48}`, `aria-hidden`).

- **Bloque E (R31–R37) reglas duras**: `git diff` vacío para `content/`,
  `public/`, `src/lib/`, `next.config.ts`, `tailwind.config.ts`,
  `postcss.config.mjs`, `package.json`, `package-lock.json` (verificado
  contra `HEAD` post-commit `e3bd061`). R36 respetada: `<text>` con
  `system-ui, sans-serif` (tipografía sistémica, no marca registrada) +
  hex propios del design system. Cero glifos/fuentes/colores de terceros.

## init.sh PASS

```
typecheck pasa, lint pasa
Test Files  40 passed (40)
     Tests  225 passed (225)
```

Baseline 214 + 11 nuevos = 225, exactamente la proyección de
`design.md §"Decisión 7"`. El delta +11 (vs +3..+6 del enunciado)
está justificado en `design.md §E2` (granularidad: un `it()` por
aserción semántica) y mantiene la trazabilidad R↔test explícita y limpia.

## next build

Rutas estables: `/icon.svg` `○`, `/work` `ƒ`, `/work/[slug]` `●`
(4 slugs: bismarck-sabaton-lyrics-video, correccion-de-color,
short-3d-horror-animation, transformers-fan-made-intro), `/about` `○`,
`/contact` `○`, `/sitemap.xml` `○`, `/robots.txt` `○`. Sin warnings nuevos
(la única warning pre-existente es `@next/next/no-img-element` en
`ToolsGrid.tsx`, heredada de #10).

## Notas

- Paridad favicon ↔ JSX inline verificada byte por byte (mismo viewBox,
  hex, rx, monograma, `<title>`).
- Presupuesto duro de 2 KB cumplido con holgura (338 bytes, 16.5% del
  techo).
- Regla léxica de IP (R36) respetada: composición geométrica original
  con tipografía sistémica.
- Sin `"use client"` introducido en archivos modificados.

`approved -> #16 logo_svg`
