# design_system — Requirements

> Sistema de diseño base sobre el que se construyen todas las features
> posteriores (navegación, home, /work, detalle de proyecto, about,
> contacto). Tokens centralizados (color, tipografía, espaciado, radios,
> sombras, motion), carga de fuentes vía `next/font`, modo oscuro por
> defecto y dos primitivas de layout (`<Container>`, `<Stack>`).

## User Story

Como desarrollador del portfolio, necesito un sistema de diseño
consolidado en tokens CSS + Tailwind + dos componentes de layout, para
que cada feature visual posterior se construya con valores consistentes
(colores, ritmo tipográfico, espaciado, radios, sombras y movimiento)
sin re-decidir constantes ad-hoc en cada página.

---

## Requirements (EARS)

### R1
El sistema DEBE incluir un archivo `src/styles/tokens.css` que declare,
dentro de un selector `:root`, todas las custom properties de la paleta
de color (al menos: `--color-bg`, `--color-surface`, `--color-elevated`,
`--color-border`, `--color-text`, `--color-text-muted`, `--color-text-subtle`,
`--color-accent`, `--color-accent-contrast`, `--color-focus`).

### R2
El sistema DEBE incluir en `src/styles/tokens.css`, dentro del mismo
`:root`, custom properties para la escala de espaciado (al menos:
`--space-0`, `--space-1`, `--space-2`, `--space-3`, `--space-4`,
`--space-5`, `--space-6`, `--space-8`, `--space-10`, `--space-12`,
`--space-16`, `--space-20`, `--space-24`).

### R3
El sistema DEBE incluir en `src/styles/tokens.css`, dentro del mismo
`:root`, custom properties para la escala de radios (al menos:
`--radius-none`, `--radius-sm`, `--radius-md`, `--radius-lg`,
`--radius-xl`, `--radius-full`).

### R4
El sistema DEBE incluir en `src/styles/tokens.css`, dentro del mismo
`:root`, custom properties para las sombras del sistema (al menos:
`--shadow-sm`, `--shadow-md`, `--shadow-lg`).

### R5
El sistema DEBE incluir en `src/styles/tokens.css`, dentro del mismo
`:root`, custom properties para la escala tipográfica (al menos:
`--font-size-xs`, `--font-size-sm`, `--font-size-base`, `--font-size-lg`,
`--font-size-xl`, `--font-size-2xl`, `--font-size-3xl`, `--font-size-4xl`,
`--font-size-5xl`, `--font-size-6xl`) más altura de línea
(`--line-height-tight`, `--line-height-snug`, `--line-height-normal`,
`--line-height-relaxed`) y tracking (`--tracking-tight`,
`--tracking-normal`, `--tracking-wide`).

### R6
El sistema DEBE incluir en `src/styles/tokens.css`, dentro del mismo
`:root`, custom properties para tokens de motion: duraciones
(`--duration-fast`, `--duration-base`, `--duration-slow`) y easings
(`--ease-out`, `--ease-in-out`, `--ease-emphasized`).

### R7
El sistema DEBE incluir en `src/styles/tokens.css` dos variables de
familia tipográfica (`--font-display`, `--font-body`) que referencien
las CSS variables expuestas por `next/font` (p. ej.
`var(--font-display-loaded)`) y un fallback de sistema (`ui-sans-serif`,
`system-ui`, `sans-serif`).

### R8
`tailwind.config.ts` DEBE extender el `theme` consumiendo las custom
properties declaradas en `tokens.css` para `colors`, `spacing`,
`borderRadius`, `boxShadow`, `fontFamily`, `fontSize`, `lineHeight`,
`letterSpacing`, `transitionDuration` y `transitionTimingFunction`
(referencias `var(--token)`, no valores hardcoded duplicados).

### R9
SI un valor de color, espaciado, radio, sombra, tipografía o motion
existe como token en `tokens.css` ENTONCES `tailwind.config.ts` NO DEBE
duplicar literalmente ese valor (HEX, OKLCH, rem, ms) en su `theme.extend`.

### R10
El sistema DEBE cargar dos fuentes a través de `next/font` en
`src/app/layout.tsx`: una para *display* (titulares) y otra para *body*
(texto corrido), cada una expuesta como CSS variable (p. ej.
`--font-display-loaded`, `--font-body-loaded`) aplicada en la clase del
elemento `<html>` o `<body>`.

### R11
CUANDO el navegador renderiza cualquier ruta de la aplicación, el
elemento raíz DEBE tener la familia `var(--font-body)` aplicada por
defecto y los elementos `h1`, `h2`, `h3`, `h4`, `h5`, `h6` DEBEN usar
`var(--font-display)` por defecto.

### R12
El sistema DEBE servir el sitio con paleta oscura por defecto:
`src/app/layout.tsx` aplica `className="dark"` (o equivalente) en el
elemento `<html>` y `tokens.css` define los valores de los tokens de
color con una paleta apta para fondo oscuro (background near-black,
texto claro, contraste AA mínimo 4.5:1 entre `--color-text` y
`--color-bg`).

### R13
El sistema DEBE incluir un archivo `src/styles/globals.css` que:
- importa `tokens.css` antes que las directivas Tailwind,
- incluye las tres directivas `@tailwind base; @tailwind components;
  @tailwind utilities;`,
- aplica un reset moderno mínimo (`*, *::before, *::after { box-sizing:
  border-box; }`, `body { margin: 0; background: var(--color-bg);
  color: var(--color-text); font-family: var(--font-body); }`),
- define el estilo de focus visible global (`:focus-visible` con un
  outline o ring que use `var(--color-focus)`).

### R14
SI el usuario tiene `prefers-reduced-motion: reduce` activado ENTONCES
`globals.css` DEBE neutralizar las transiciones y animaciones globales
(`*, *::before, *::after { animation-duration: 0.01ms !important;
transition-duration: 0.01ms !important; }`) dentro de un bloque
`@media (prefers-reduced-motion: reduce)`.

### R15
El sistema DEBE exponer un componente `<Container>` en
`src/components/Container.tsx` que:
- es un Server Component (sin `"use client"`),
- acepta una prop opcional `size` con tres variantes
  (`"narrow" | "default" | "wide"`) cuyo `default` aplica un ancho
  máximo intermedio,
- acepta `as?: keyof JSX.IntrinsicElements` para permitir cambiar el
  tag raíz (default `"div"`),
- acepta y propaga `className` y `children`,
- aplica padding horizontal responsivo usando tokens de espaciado.

### R16
CUANDO `<Container size="narrow">` se renderiza, su nodo raíz DEBE
tener un ancho máximo menor (texto largo, p. ej. ~640px / 40rem) que
`<Container size="default">` (~1120px / 70rem), y este a su vez DEBE
ser menor que `<Container size="wide">` (~1440px / 90rem).

### R17
El sistema DEBE exponer un componente `<Stack>` en
`src/components/Stack.tsx` que:
- es un Server Component (sin `"use client"`),
- acepta `direction?: "row" | "column"` (default `"column"`),
- acepta `gap?: "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16"`
  (default `"4"`) mapeado a tokens de espaciado,
- acepta `align?: "start" | "center" | "end" | "stretch"` (default
  `"stretch"`) y `justify?: "start" | "center" | "end" | "between"`
  (default `"start"`),
- acepta `as?: keyof JSX.IntrinsicElements` (default `"div"`),
- acepta y propaga `className` y `children`.

### R18
CUANDO `<Stack direction="row">` se renderiza, su nodo raíz DEBE tener
clases que produzcan `display: flex; flex-direction: row;` y CUANDO
`<Stack direction="column">` se renderiza, su nodo raíz DEBE tener
clases que produzcan `display: flex; flex-direction: column;`.

### R19
CUANDO `<Container>` o `<Stack>` reciben una prop `className`, el nodo
raíz renderizado DEBE incluir esas clases adicionales además de las
clases internas del componente (merge, no reemplazo).

### R20
El sistema DEBE incluir tests en `tests/`:
- al menos un test de render de `<Container>` que verifique que las
  variantes `narrow`, `default`, `wide` aplican clases / max-widths
  distintos sobre el nodo raíz (cubre R15, R16, R19),
- al menos un test de render de `<Stack>` que verifique
  `direction="row"` vs `direction="column"` y la aplicación de `gap`
  (cubre R17, R18, R19),
- al menos un test que verifique que `globals.css` (o el layout) deja
  el documento con paleta oscura aplicada por defecto: el elemento
  `<html>` se renderiza con `class="dark"` (cubre R12),
- al menos un test que verifique que `tailwind.config.ts` referencia
  los tokens por `var(--token)` y no duplica valores literales
  (snapshot del config o assertion sobre el objeto exportado; cubre
  R8, R9).

---

## Cobertura del `acceptance` original

| Acceptance criterion (feature_list.json id 2)                                                                | Requirement(s)         |
|--------------------------------------------------------------------------------------------------------------|------------------------|
| Existe `src/styles/tokens.css` con CSS custom properties para colores, espaciado, radios                     | R1, R2, R3, R4, R5, R6 |
| Tailwind extiende los tokens (no se duplican valores hardcoded)                                              | R8, R9                 |
| Tipografía principal cargada con `next/font` (display + body)                                                | R7, R10, R11           |
| Modo oscuro por defecto (paleta dark-first apropiada para portfolio de video)                                | R12                    |
| Existe `src/styles/globals.css` con reset moderno y aplicación de tokens                                     | R13, R14               |
| Componente `<Container>` y `<Stack>` mínimos para layout consistente                                         | R15, R16, R17, R18, R19|
| Tests: snapshot/render test de `<Container>` con distintos tamaños                                           | R20                    |
