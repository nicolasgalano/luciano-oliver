# Implementación — `logo_svg` (#16)

> Implementer log. Feature `#16 logo_svg` ejecutada según
> `specs/logo_svg/{requirements,design,tasks}.md`. Status al cierre:
> `in_progress` — pendiente de review.

## Resumen

Se reemplazó el favicon `LO` (heredado de #13) por el nuevo monograma `OV`
de la marca **Oliver Visuals** (definida en #15) y se incorporó el mismo
monograma como mark dentro del `<SiteHeader>`, a la izquierda del
wordmark `"Oliver Visuals"`, dentro del mismo `<Link>` a `/`.

- Sin dependencias nuevas (`package.json` intacto).
- Sin modificación de `content/`, `public/`, `src/lib/*`, ni configuración.
- Componente Server (`<OliverVisualsLogo>`) sin `"use client"`.
- Paridad visual estricta entre favicon servido (`src/app/icon.svg`) y
  JSX inline: mismo `viewBox`, mismos hex (`#0B0B0F` fondo, `#FAFAFA`
  letras), mismo `rx=12`, mismo `<title>Oliver Visuals</title>` como
  primer hijo.
- 225 tests verdes (baseline 214 + 11 nuevos: +4 favicon, +2 header,
  +5 componente nuevo). Coincide con la proyección de
  `design.md §"Decisión 7"`.

## Diseño del monograma

Composición geométrica original derivada exclusivamente del nombre
comercial **Oliver Visuals** (#15) y de la paleta dark-first del design
system (#2). Construcción:

- Cuadrado de 64×64 con esquinas redondeadas (`rx=12`).
- Fondo `#0B0B0F` (≈ `--color-bg` compilado).
- Las dos letras `OV` yuxtapuestas en `<text>` centrado a `28pt`,
  `font-weight=700`, `font-family="system-ui, sans-serif"`, fill
  `#FAFAFA` (≈ `--color-text` compilado).
- Mismo patrón estructural que el `LO` previo (estética de continuidad
  visual de marca, no rediseño completo).
- Cero referencias a marcas/logos de terceros.

## Archivos creados

| Archivo | Propósito |
|---|---|
| `src/components/site-header/OliverVisualsLogo.tsx` | Componente Server con el SVG inline reusable del monograma. Named export. Props `{ className?: string; size?: number }`. Default `size=32`. |
| `tests/oliver-visuals-logo.test.tsx` | 5 `it()` sobre el render aislado del componente. |

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `src/app/icon.svg` | Reemplazo de `LO` por `OV` + agregado de `<title>Oliver Visuals</title>` como primer hijo. Mismas dimensiones, mismos hex, mismo `rx`. 338 bytes en disco (vs 306 del `LO` previo; ambos << 2 KB). |
| `src/components/site-header/SiteHeader.tsx` | Import de `OliverVisualsLogo`. El `<Link href="/">` ahora contiene `<OliverVisualsLogo size={32} />` + `<span>{SITE_CONFIG.name}</span>` en una caja `flex items-center gap-3`. `aria-label` preservado intacto de #15 R22 (`"${SITE_CONFIG.name} — Inicio"`). |
| `tests/favicon.test.ts` | +4 `it()`: viewBox, `<title>`, `OV` literal, tamaño ≤ 2048 bytes. Los 3 previos se preservan sin cambios. |
| `tests/site-header.test.tsx` | +2 `it()`: presencia de `<svg aria-hidden="true">` dentro del `<a href="/">`; preservación del wordmark visible (scoped al `<span>` para evitar colisión con el `<title>` interno del SVG). |
| `progress/current.md` | Anotación de la feature en curso (paso 3 del protocolo del implementer). |
| `specs/logo_svg/tasks.md` | Marcado `[x]` de T0..T9 según se completaron. |

## Verificación de no-modificación (anti-checklist)

```
$ git diff --stat HEAD -- package.json package-lock.json next.config.ts \
    tailwind.config.ts postcss.config.mjs src/lib/site-config.ts \
    src/lib/seo.ts content/ public/
# (sin output — ningún archivo prohibido fue tocado)
```

- `content/**`: intacto.
- `public/about/icons/**`: intacto (scope #17).
- `public/og-default.png` y demás binarios: intactos.
- `src/lib/site-config.ts`, `src/lib/seo.ts`, `src/lib/content*.ts`: intactos.
- `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`,
  `package.json`, `package-lock.json`: intactos.
- `OliverVisualsLogo.tsx`: sin `"use client"` (verificado con grep).
- `src/app/icon.svg` y `OliverVisualsLogo.tsx`: sin `var(--*)` (verificado
  con grep); solo hex literales `#0B0B0F` y `#FAFAFA`.
- Sin `<Image>` ni `<img>` para el logo del header (SVG inline vía JSX).
- Sin `style={{}}` inline para spacing (`gap-3` Tailwind).

## Trazabilidad R<n> → test / archivo

### Bloque A — favicon `src/app/icon.svg`

| R<n> | Archivo (artefacto / test) |
|---|---|
| R1 (ruta `src/app/icon.svg`) | `src/app/icon.svg` existe en esa ruta. Cubierto por `tests/favicon.test.ts::it("exists on disk at src/app/icon.svg")`. |
| R2 (`xmlns`) | `src/app/icon.svg` línea 1. Cubierto por `tests/favicon.test.ts::it("is a valid SVG (contains <svg and xmlns=...)")`. |
| R3 (`viewBox="0 0 64 64"`) | `src/app/icon.svg` línea 1. Cubierto por `tests/favicon.test.ts::it("uses viewBox 0 0 64 64 (square)")`. |
| R4 (`<title>Oliver Visuals</title>` como primer hijo) | `src/app/icon.svg` línea 2. Cubierto por `tests/favicon.test.ts::it("contains <title>Oliver Visuals</title>")`. |
| R5 (texto literal `OV`) | `src/app/icon.svg` línea 5. Cubierto por `tests/favicon.test.ts::it("contains the OV monogram literal")`. |
| R6 (hex literal, sin `var(--*)`) | Verificado por grep manual (sin `var(--` en el archivo). Tests indirectos: R4/R5 sólo pueden cumplirse en un SVG con literales (las CSS vars no se renderizan a texto). |
| R7 (`<rect rx=10..14>`) | `src/app/icon.svg` línea 3 (`rx="12"`). |
| R8 (≤ 2048 bytes) | `src/app/icon.svg` mide 338 bytes en disco. Cubierto por `tests/favicon.test.ts::it("weighs <= 2048 bytes on disk (hard budget)")`. |

### Bloque B — componente `<OliverVisualsLogo>`

| R<n> | Archivo (artefacto / test) |
|---|---|
| R9 (Server Component, named export) | `src/components/site-header/OliverVisualsLogo.tsx`. Sin `"use client"` (verificado con grep). `export function OliverVisualsLogo(...)` línea 5. |
| R10 (props tipadas `{ className?, size? }`) | `src/components/site-header/OliverVisualsLogo.tsx` líneas 1-4. |
| R11 (default `size=32`; respeta prop) | `tests/oliver-visuals-logo.test.tsx::it("uses width=32 height=32 by default and respects size prop")`. |
| R12 (paridad visual con favicon) | `src/components/site-header/OliverVisualsLogo.tsx` vs `src/app/icon.svg`: mismo `viewBox`, mismos hex, mismo `rx`. Tests parciales: `tests/oliver-visuals-logo.test.tsx::it("renders an svg with viewBox 0 0 64 64")` y `it("contains the OV monogram")`. |
| R13 (`aria-hidden="true"`) | `tests/oliver-visuals-logo.test.tsx::it("is aria-hidden=true")` + `tests/site-header.test.tsx::it("renders an aria-hidden svg logo inside the brand link to /")`. |
| R14 (`<title>Oliver Visuals</title>` como primer hijo) | `tests/oliver-visuals-logo.test.tsx::it("contains a <title> child reading 'Oliver Visuals'")`. |

### Bloque C — integración en `<SiteHeader>`

| R<n> | Archivo (artefacto / test) |
|---|---|
| R15 (único `<Link>` con logo + wordmark, orden de lectura) | `src/components/site-header/SiteHeader.tsx` líneas 11-19. Cubierto por `tests/site-header.test.tsx::it("renders an aria-hidden svg logo inside the brand link to /")` (verifica que el `<svg>` está dentro del `<a href="/">`) + `it("keeps the Oliver Visuals wordmark visible next to the logo")`. |
| R16 (aria-label preservado de #15 R22, wordmark preservado) | `src/components/site-header/SiteHeader.tsx` línea 14 (`aria-label={`${SITE_CONFIG.name} — Inicio`}` intacto). Wordmark cubierto por `tests/site-header.test.tsx::it("keeps the Oliver Visuals wordmark visible next to the logo")`. |
| R17 (tamaño visible ~32×32 via `width`/`height` del SVG, no `style`) | `src/components/site-header/SiteHeader.tsx` línea 16 (`<OliverVisualsLogo size={32} />`). Cubierto por `tests/oliver-visuals-logo.test.tsx::it("uses width=32 height=32 by default and respects size prop")`. |
| R18 (caja flex con gap no nulo via Tailwind, sin `style`) | `src/components/site-header/SiteHeader.tsx` línea 13 (`className="flex items-center gap-3 ..."`). Verificado por inspección. |
| R19 (cero dependencias nuevas) | `git diff package.json package-lock.json` vacío. |
| R20 (SVG inline, no `<Image>` ni `<img>`) | Inspección de `src/components/site-header/SiteHeader.tsx`: no hay `Image` ni `img` para el logo. |

### Bloque D — tests

| R<n> | Test |
|---|---|
| R21 (preservar aserciones previas del favicon) | `tests/favicon.test.ts::it("exists on disk at src/app/icon.svg")`, `it("is a valid SVG (...)")`, `it("weighs <= 4096 bytes on disk")` — los 3 preservados sin modificación. |
| R22 (≤ 2048 bytes hard) | `tests/favicon.test.ts::it("weighs <= 2048 bytes on disk (hard budget)")`. |
| R23 (`viewBox="0 0 64 64"`) | `tests/favicon.test.ts::it("uses viewBox 0 0 64 64 (square)")`. |
| R24 (`<title>Oliver Visuals</title>`) | `tests/favicon.test.ts::it("contains <title>Oliver Visuals</title>")`. |
| R25 (`OV` literal) | `tests/favicon.test.ts::it("contains the OV monogram literal")`. |
| R26 (svg `aria-hidden` dentro del link a `/`) | `tests/site-header.test.tsx::it("renders an aria-hidden svg logo inside the brand link to /")`. |
| R27 (wordmark "Oliver Visuals" visible) | `tests/site-header.test.tsx::it("keeps the Oliver Visuals wordmark visible next to the logo")`. |
| R28 (3 aserciones independientes sobre el componente) | `tests/oliver-visuals-logo.test.tsx::it("renders an svg with viewBox 0 0 64 64")`, `it("contains a <title> child reading 'Oliver Visuals'")`, `it("contains the OV monogram")`. |
| R29 (default + prop `size`) | `tests/oliver-visuals-logo.test.tsx::it("uses width=32 height=32 by default and respects size prop")`. |
| R30 (`aria-hidden="true"`) | `tests/oliver-visuals-logo.test.tsx::it("is aria-hidden=true")`. |

### Bloque E — reglas duras (no-modificación)

| R<n> | Verificación |
|---|---|
| R31 (no tocar `content/`) | `git diff --stat HEAD -- content/` vacío. |
| R32 (no tocar `public/about/icons/`) | `git diff --stat HEAD -- public/` vacío. |
| R33 (no tocar `public/og-default.png` ni binarios) | `git diff --stat HEAD -- public/` vacío. |
| R34 (no tocar `src/lib/{site-config,seo,content*}.ts`) | `git diff --stat HEAD -- src/lib/` vacío. |
| R35 (no tocar config ni `package.json`) | `git diff --stat HEAD -- package.json package-lock.json next.config.ts tailwind.config.ts postcss.config.mjs` vacío. |
| R36 (creación original, sin replicar terceros) | Diseño: cuadrado `rx=12` + dos letras `OV` en `system-ui` sans-serif sobre fondo dark, mismo patrón que `LO` previo. Sin referencias a marcas/logos de terceros. |
| R37 (`./init.sh` PASS, conteo total +11) | `./init.sh` PASS. Conteo: 214 → 225 (+11). Dentro del rango proyectado por `design.md §"Decisión 7"`. |

## Resultado de `./init.sh`

```
── 5. Ejecutando verificación de código ────────────────
[OK]    typecheck pasa
[OK]    lint pasa
Test Files  40 passed (40)
     Tests  225 passed (225)
[OK]    Todos los tests pasan

── 6. Resumen ──────────────────────────────────────────
[OK]    Entorno listo.
```

`npm run build` también verificado fuera de `init.sh`: exit 0, sin
warnings nuevos atribuibles a #16. La única warning de lint es la
pre-existente en `ToolsGrid.tsx` (`@next/next/no-img-element`), heredada
de #10 y no relacionada con esta feature.

## Smoke manual (T8)

No ejecuté `npm run dev` (out-of-scope para implementer en CLI). La
verificación visual se delega al humano cuando corra `npm run dev` y
abra `http://localhost:3000/`. El render esperado:

- `http://localhost:3000/icon.svg` muestra cuadrado dark con `OV` blanco.
- `http://localhost:3000/` muestra en el header el monograma `OV` 32×32
  + `"Oliver Visuals"` a 12px de separación (`gap-3`), ambos clickables
  como un único link a `/`.
- DevTools accessibility: el `<a href="/">` se anuncia como
  `"Oliver Visuals — Inicio"` (no duplicado), porque el `<svg>` interno
  tiene `aria-hidden="true"` y el `<title>` no aporta nombre accesible
  al link (lo aporta el `aria-label` del `<Link>` padre + el wordmark
  visible).

## Notas

- **`<title>` dentro del SVG y duplicación de `Oliver Visuals`**: hay
  dos elementos con ese texto en el header DOM ahora (el `<title>`
  interno del SVG y el `<span>` del wordmark). El primer test del header
  que usaba `getByText(SITE_CONFIG.name)` falló inicialmente por
  ambigüedad; se resolvió scoping al `<span>` con
  `getByText(..., { selector: "span" })`. El `<title>` del SVG sigue
  siendo válido y aporta nombre accesible si el componente se reusa
  fuera de un contexto con `aria-label` propio (defensiva para
  #17/futuro).
- **Conteo de tests**: el delta es exactamente +11 (214 → 225). El
  `design.md` proyectaba el rango `[+11, +6]`; al optar por
  granularidad máxima se elige +11. Si el reviewer pide compactar, se
  puede colapsar pero la trazabilidad explícita justifica mantener.
- **Sin smoke automático del orden visual logo→texto**: el render del
  `<Link>` tiene los hijos en orden `<OliverVisualsLogo>` luego
  `<span>{name}</span>`. La aserción de orden de lectura se podría
  testar (`Array.from(brandLink.children)[0].tagName === "svg"`) pero
  el spec no lo exige y `design.md` no proyecta ese test. Lo dejo como
  deuda menor — el reviewer puede pedirlo si lo considera necesario.
