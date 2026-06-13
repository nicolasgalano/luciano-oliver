# Design — `logo_svg`

> Decisiones técnicas para implementar el monograma `"OV"` como favicon y
> como mark inline en el `<SiteHeader>`. Esta feature roza dos áreas
> sensibles del repo: (a) el asset SVG servido por Next 15 desde
> `src/app/icon.svg` y (b) un componente Server nuevo embebido en el
> layout global. Documentamos las decisiones que no caen por defecto de
> `docs/architecture.md` ni de `docs/conventions.md`.

## Resumen ejecutivo

1. **Dos artefactos visualmente idénticos**: un archivo SVG plano
   (`src/app/icon.svg`) y un componente JSX inline
   (`<OliverVisualsLogo>`). Mismo `viewBox`, mismos colores hex, misma
   composición. El reviewer verifica paridad explícitamente.
2. **Sin dependencias nuevas**. SVG escrito a mano. JSX construido
   manualmente sin SVGR.
3. **Hex literal en ambos artefactos** (no `var(--color-*)`). Razón en
   §"Decisión 2".
4. **Logo + wordmark en un único `<Link>`** dentro del header. El logo
   es decorativo (`aria-hidden="true"`), el accesible name viene del
   wordmark visible más el `aria-label` heredado de #15.
5. **Tamaño visible 32×32 px** en desktop, vía `width`/`height` en el
   `<svg>` (no via CSS).

## Archivos a crear / modificar

### Nuevos

| Archivo                                                                 | Tipo          | Propósito |
|-------------------------------------------------------------------------|---------------|-----------|
| `src/components/site-header/OliverVisualsLogo.tsx`                      | Server comp.  | SVG inline reusable del monograma `"OV"` (R9–R14). |
| `tests/oliver-visuals-logo.test.tsx`                                    | Test          | Render aislado del componente (R28–R30). |

### Modificados

| Archivo                                                                 | Cambio |
|-------------------------------------------------------------------------|--------|
| `src/app/icon.svg`                                                      | Reemplazo del contenido `"LO"` por `"OV"` (R1–R8). Misma ruta, misma estética (cuadrado con esquinas redondeadas, dos colores). |
| `src/components/site-header/SiteHeader.tsx`                             | Insertar `<OliverVisualsLogo size={32} />` antes del texto `"Oliver Visuals"` dentro del `<Link>` (R15–R18). Importar el componente. |
| `tests/favicon.test.ts`                                                 | Añadir aserciones para `viewBox`, `<title>`, contenido `OV`, tamaño ≤ 2048 bytes (R21–R25). Las aserciones heredadas de #13 se preservan. |
| `tests/site-header.test.tsx`                                            | Añadir dos `it()` nuevos: presencia del `<svg>` decorativo dentro del `<Link href="/">` (R26) y preservación del wordmark visible (R27). |

### No tocados (refuerzo explícito)

- `content/**`
- `public/about/icons/**` (scope #17)
- `public/og-default.png` y demás binarios en `public/`
- `src/lib/site-config.ts`, `src/lib/seo.ts`, `src/lib/content*.ts`
- `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`,
  `package.json`, `package-lock.json`
- Cualquier MDX bajo `content/`
- `src/components/site-header/SiteNav.tsx`, `HamburgerIcon.tsx`
- `src/components/site-footer/**`

## Firmas nuevas

### `<OliverVisualsLogo>` (Server Component)

```tsx
// src/components/site-header/OliverVisualsLogo.tsx
type OliverVisualsLogoProps = {
  className?: string;
  size?: number;
};

export function OliverVisualsLogo({
  className,
  size = 32,
}: OliverVisualsLogoProps): JSX.Element;
```

- `size` por defecto `32` (R11).
- `className` se reenvía al `<svg>` raíz para permitir override en
  contextos futuros (no se usa en el header de esta feature; documentado
  para evitar que el implementer lo elimine "porque no se usa").
- No es Client Component — sin `useState`, sin `useEffect`, sin event
  handlers (sigue la regla por defecto de
  `docs/conventions.md §"Cliente vs servidor"`).

### Forma del `<svg>` producido (idéntica en favicon y JSX)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
  <title>Oliver Visuals</title>
  <rect width="64" height="64" rx="12" fill="#0B0B0F"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="system-ui, sans-serif" font-weight="700"
        font-size="28" fill="#FAFAFA">OV</text>
</svg>
```

Notas:
- El `<text>` con `font-family="system-ui, sans-serif"` es la misma
  estrategia del favicon `"LO"` anterior. NO requiere que Geist esté
  cargada (un favicon servido como asset estándalone NO puede depender
  de `next/font`). El render concreto puede diferir entre OS pero el
  monograma sigue siendo legible. Si en el futuro se quiere render
  determinista, se convierte a `<path>` en una feature aparte
  (`logo_svg_outlined`); fuera de scope aquí.
- El favicon (`src/app/icon.svg`) NO incluye `width`/`height` (el
  navegador escala según el contexto del favicon: 16, 32, 48...). Solo
  el `viewBox` cuadrado. El JSX inline SÍ incluye `width`/`height` (R11
  + R17).
- En el favicon NO se incluye `aria-hidden`; ese atributo solo aplica
  cuando el SVG está embebido en un DOM HTML (caso JSX). En el
  archivo `.svg` estándalone es ruido.

## Decisiones técnicas

### Decisión 1 — Render inline (JSX) vs `<Image>` para el header

**Adoptada**: SVG inline vía componente Server `<OliverVisualsLogo>`.

**Descartada**: `<Image src="/oliver-visuals-logo.svg" />` con
`next/image`.

**Justificación**:
- El SVG pesa < 2 KB. Un round-trip HTTP adicional + el overhead de
  `next/image` (placeholder, blurhash, optimización) no aportan valor.
- Como el componente es Server, el SVG se sirve inline en el HTML del
  documento — cero peticiones extra, cache primario via cache de la
  página.
- El logo se renderiza en el header global (presente en todas las
  rutas), así que el HTML aumenta apenas ~400 bytes una vez y se
  amortiza vía gzip.
- `<Image>` introduciría además dimensiones declaradas externas y
  CLS-handling que no necesitamos (el SVG ya declara `viewBox` y
  `width`/`height`).
- El JSX inline permite consistencia ortográfica con `<HamburgerIcon>`
  / `<CloseIcon>` (ver `src/components/site-header/HamburgerIcon.tsx`)
  que ya está en el repo siguiendo la misma estrategia.

### Decisión 2 — Hex literal vs `var(--color-*)` en los SVG

**Adoptada**: hex literal (`#0B0B0F` para fondo, `#FAFAFA` para letras)
en **ambos** artefactos (favicon servido y JSX inline).

**Descartada**: `var(--color-bg)` y `var(--color-text)` en el JSX
inline, hex literal solo en el favicon.

**Justificación**:
- En el favicon servido como asset estándalone, `var(--*)` del `:root`
  del CSS del sitio NO se resuelve. Es obligatorio el hex literal.
- En el JSX inline, `var(--color-bg)` SÍ se resolvería (el SVG hereda
  el contexto CSS del documento). Pero **mezclar las dos estrategias**
  rompe la invariante de paridad visual: si en el futuro alguien cambia
  `--color-bg` en `tokens.css`, el favicon (hex) y el header (var) se
  desincronizan visualmente sin que ningún test lo capture.
- Mantener hex literal en ambos da una única fuente visual: cambias
  los hex en los dos artefactos, o no cambias ninguno. El reviewer
  comprueba la paridad por bytes literales.
- Los hex elegidos coinciden con los valores compilados aproximados de
  los tokens del design system (negro casi puro como `--color-bg`,
  blanco casi puro como `--color-text`). El sitio entero queda
  visualmente coherente.
- Costo: si en el futuro se introduce light mode dinámico, el logo no
  se invertirá automáticamente. Es deuda aceptada — light mode no está
  en el roadmap del proyecto (paleta dark-first definida en #2).

### Decisión 3 — Letras como `<text>` vs `<path>`

**Adoptada**: `<text>` con `font-family="system-ui, sans-serif"`
(misma estrategia que `"LO"` previo en #13).

**Descartada**: convertir `OV` a `<path>` outlined.

**Justificación**:
- El favicon `"LO"` actual usa `<text>` con `system-ui` y funciona en
  producción desde #13. No hay razón documentada para cambiar el
  enfoque ahora.
- `<path>` produce render bit-perfect entre OSes, pero infla el
  archivo (típicamente ×3–×5 vs `<text>`), complica la edición y obliga
  a decidir qué font se outliñea (Geist está cargada vía next/font solo
  para el sitio, no podemos asumirla en el favicon estándalone).
- Si en el futuro se quiere render determinista, se introduce un
  pipeline de outline en una feature aparte. Cero blocker hoy.

### Decisión 4 — Composición visual del monograma

**Adoptada**: dos letras `OV` yuxtapuestas centradas en un cuadrado con
esquinas redondeadas (`rx=12`), mismo patrón que `"LO"` previo.

**Descartada**: letras superpuestas / entrelazadas (`O` con `V` adentro).

**Justificación**:
- Yuxtapuestas a 28pt en un cuadrado de 64×64 son legibles a 16×16
  (tamaño mínimo de favicon). Superpuestas pierden definición a esa
  escala (la `V` "perfora" la `O` y queda ambigua).
- Coherencia con el favicon previo: la transición visual `"LO"` → `"OV"`
  comunica "es la misma marca, evolucionada", no "se rediseñó todo el
  branding".
- El parámetro `font-size="28"` se mantiene del original. Si en
  implementación se descubre que `OV` necesita menor cuerpo por su
  perfil más ancho que `LO`, ajustar entre 26 y 28 es aceptable; el
  test no acopla a un valor específico.

### Decisión 5 — Aria semantics

**Adoptada**: `aria-hidden="true"` en el `<svg>` del JSX inline + `<title>`
estructural dentro del `<svg>`.

**Descartada**: `role="img" aria-label="Oliver Visuals"` en el `<svg>`.

**Justificación**:
- El `<Link>` padre ya tiene `aria-label="${SITE_CONFIG.name} — Inicio"`
  (de #15 R22). Si el `<svg>` también expone su propio nombre accesible,
  los screen readers anuncian "Oliver Visuals" dos veces seguidas
  (verboso, antipattern conocido).
- El wordmark `"Oliver Visuals"` además es texto real visible y forma
  parte del nombre del link automáticamente.
- El `<title>` interno del `<svg>` se preserva porque (a) refleja la
  intención semántica del asset, (b) es defensiva para reuso futuro
  fuera del header, y (c) los tests pueden asertarlo sin acoplar a la
  estructura externa.

### Decisión 6 — Gap entre logo y wordmark en el header

**Adoptada**: `gap-3` (12px en escala Tailwind por defecto) en la caja
flex del `<Link>` del header.

**Descartada**: `gap-2` (8px, demasiado apretado), `gap-4` (16px,
demasiado aire para un header de 64px de alto).

**Justificación**: 12px proporciona separación clara entre el
monograma de 32×32 y el texto de 14px sin que el conjunto se sienta
"flotando" en el header sticky de altura `h-16`. El reviewer puede
contestar la elección concreta vía `design.md`; no es invariante del
spec (R18 solo exige `gap-{2,3,4}`).

### Decisión 7 — Estructura del bloque de tests

**Adoptada**:
- `tests/favicon.test.ts` (modificado): suma 4 aserciones nuevas como
  `it()` separados dentro del mismo `describe` ya existente. Conteo de
  tests del archivo: 3 → 7 (delta +4).
- `tests/site-header.test.tsx` (modificado): suma 2 `it()` nuevos en
  el `describe` ya existente. Conteo: 9 → 11 (delta +2).
- `tests/oliver-visuals-logo.test.tsx` (nuevo): 5 `it()` —
  (a) viewBox, (b) `<title>` con "Oliver Visuals", (c) contenido "OV",
  (d) width/height por defecto + con prop `size`, (e) `aria-hidden`.
  Total: 5 tests nuevos.

**Delta total esperado**: +4 + 2 + 5 = **+11** tests. Conteo total
proyectado: `214 + 11 = 225` (cabe en el rango `~217–220` del enunciado
si se compactan algunos `it()`, pero preferimos granularidad para que
el mapa de trazabilidad sea explícito; el implementer puede colapsar
`it()` si argumenta una ganancia de claridad).

**Descartada**: snapshot test del SVG inline. Justificación: los
snapshots por bytes son frágiles (cambio de `font-size` o `rx` los
rompe sin razón semántica). Las aserciones estructurales (viewBox,
title, OV, aria-hidden) capturan la intención sin la fragilidad.

## Excepciones / decisiones documentadas

### E1 — `"OV"` en `<text>` puede no ser leído como texto por scrapers

Algunos parsers de SVG no recorren `<text>` (lo tratan como contenido
gráfico). Por eso R5 admite "contenido de `<text>` **o** atributo
accesible". El implementer elige `<text>OV</text>` por defecto. Si en
una feature futura se outliñea a `<path>`, se añade `data-monogram="OV"`
en el `<svg>` para preservar la aserción del test.

### E2 — Conteo de tests proyectado puede variar

El enunciado proyecta `+3 a +6` tests; este spec proyecta `+11`. La
divergencia es deliberada: preferimos granularidad (un `it()` por
aserción semántica) sobre concisión. Si el reviewer pide compactar, se
mergean los 4 nuevos del favicon en 1 `it()` con 4 `expect()`. La
trazabilidad queda intacta porque cada `expect()` mapea a un `R<n>`.

### E3 — Sin acceso a `var(--color-*)` en el SVG inline

Aunque técnicamente el JSX inline podría leer custom properties del
documento, lo prohibimos por la razón documentada en Decisión 2. Si en
el futuro el design system introduce light mode (no en roadmap), se
abrirá una feature `logo_themed` para invertir colores dinámicamente
vía CSS.

## Alternativas descartadas (resumen formal)

1. **`<Image src="/oliver-visuals-logo.svg" />`** — descartada por
   overhead injustificado (Decisión 1).
2. **`var(--color-bg)` y `var(--color-text)` en SVG inline** —
   descartada por romper paridad con el favicon (Decisión 2).
3. **Letras outlined a `<path>`** — descartada por inflar el archivo y
   acoplar a una fuente específica sin ganancia (Decisión 3).
4. **Letras superpuestas/entrelazadas** — descartada por baja
   legibilidad a 16×16 (Decisión 4).
5. **`role="img" aria-label="..."` en el `<svg>`** — descartada por
   producir nombre accesible duplicado (Decisión 5).
6. **Snapshot test del SVG** — descartada por fragilidad y bajo valor
   semántico vs aserciones estructurales (Decisión 7).
7. **Dependencias externas** (SVGR, react-icons, lucide) — descartadas
   por política del repo (R19, R35).

## Mapa requirement → archivo

| R<n>           | Archivo                                                     |
|----------------|-------------------------------------------------------------|
| R1–R8          | `src/app/icon.svg`                                          |
| R9–R14         | `src/components/site-header/OliverVisualsLogo.tsx`          |
| R15–R18        | `src/components/site-header/SiteHeader.tsx`                 |
| R19, R35       | `package.json` / `next.config.ts` / `tailwind.config.ts` (no modificación) |
| R20            | `src/components/site-header/SiteHeader.tsx`                 |
| R21–R25        | `tests/favicon.test.ts`                                     |
| R26–R27        | `tests/site-header.test.tsx`                                |
| R28–R30        | `tests/oliver-visuals-logo.test.tsx`                        |
| R31–R34, R36   | (no modificación de carpetas/archivos listados)             |
| R37            | `./init.sh` (verificación final)                            |
