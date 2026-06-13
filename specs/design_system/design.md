# design_system — Design

> Decisiones visuales y técnicas para el sistema base de Luciano Oliver
> Portfolio. Toda página del sitio consume estos tokens. La intención de
> diseño parte del dominio: portfolio de un **editor y diseñador
> multimedia**, donde el trabajo (video) es el protagonista y la chrome
> del sitio debe **retroceder** para dejar respirar las miniaturas y los
> embeds. Dark-first es la decisión correcta porque maximiza el contraste
> percibido del video y minimiza la fatiga visual al ver reels.

## Alcance

Se crean / modifican exclusivamente estos archivos:

- `src/styles/tokens.css` (nuevo) — fuente única de verdad de los tokens.
- `src/styles/globals.css` (modificado) — importa tokens, reset, focus,
  reduced-motion, aplicación base de tokens al document.
- `src/app/layout.tsx` (modificado) — carga `next/font`, aplica
  `className="dark"` y variables CSS de fuentes al `<html>`.
- `tailwind.config.ts` (modificado) — `theme.extend` referencia tokens
  via `var(--token)`. Cero valores duplicados.
- `src/components/Container.tsx` (nuevo) — primitive de layout.
- `src/components/Stack.tsx` (nuevo) — primitive de layout.
- `tests/container.test.tsx` (nuevo).
- `tests/stack.test.tsx` (nuevo).
- `tests/design-tokens.test.ts` (nuevo) — verifica `tailwind.config.ts`
  y modo oscuro por defecto.

No se crean `content/`, `src/lib/`, ni más componentes (Button, Card,
etc.). Esas piezas pertenecen a features posteriores y se construirán
encima de estos tokens.

---

## Filosofía de diseño (dominio → tokens)

El dominio es portfolio de video. Reglas guía que justifican las
decisiones concretas más abajo:

1. **El video manda.** El fondo del documento debe ser *casi* negro pero
   nunca `#000` puro: `#000` aplasta el contraste del propio video
   (negros del player se confunden con el fondo). Usamos un near-black
   ligeramente desaturado (~`oklch(0.16 0.005 240)`) que hace que los
   negros del embed se perciban como negros y los blancos como blancos.
2. **Jerarquía con tipografía, no con color saturado.** Una sola
   familia display de carácter (sans geométrico moderno con buena
   variabilidad de peso), pesos contrastados (400/500/700), y escala
   tipográfica con ratio explícito **1.250 (Major Third)**: lo bastante
   amplio para dar drama editorial sin caer en headlines tipo landing
   genérica.
3. **Ritmo basado en 4px.** Toda la escala de espaciado es múltiplo de
   `0.25rem` (`4px @ root 16px`). Esto da snap visual y permite alinear
   las miniaturas de video (16:9) sin medias divisiones.
4. **Acento mínimo, alto contraste.** Un solo color de acento, cálido y
   sutilmente saturado (no neón). Sirve para focus, links activos y
   eventualmente CTAs. El resto del UI es escala de grises sobre dark.
5. **Motion sutil, nunca decorativo.** Duraciones cortas (120–240ms),
   easings con salida natural (no rebotes), respeto absoluto a
   `prefers-reduced-motion`. Nada de stagger automáticos, parallax o
   transiciones de página: el reel ya tiene movimiento, la UI no debe
   competir.

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Tokens en CSS custom properties + Tailwind por referencia
- **Elegido:** Declarar valores **una sola vez** en `src/styles/tokens.css`
  bajo `:root` y referenciarlos en `tailwind.config.ts` mediante
  `var(--token)` dentro de `theme.extend`.
- **Descartado A:** Declarar los valores duplicados en
  `tailwind.config.ts` (HEX/rem hardcoded) y en `tokens.css`.
- **Descartado B:** Tailwind v4 con `@theme` directiva CSS-only.
- **Por qué:** El acceptance pide explícitamente "Tailwind extiende los
  tokens (no se duplican valores hardcoded)". CSS variables permiten
  además **theming runtime** (si en el futuro se añade modo light o
  ajustes por sección) sin recompilar. Tailwind v4 se descarta porque
  el scaffold (feature 1) fijó Tailwind v3.4 y el patrón
  `colors: { bg: "var(--color-bg)" }` es nativo y estable en v3.

### Decisión 2 — Dark-first con near-black desaturado, no `#000`
- **Elegido:** Background base `oklch(0.16 0.005 240)` (≈ `#101114`),
  superficies sobre fondo en pasos perceptualmente uniformes vía OKLCH
  (`L=0.20`, `L=0.24`).
- **Descartado:** Background `#000000` puro o un azul oscuro saturado
  (tipo navy `#0a0e27`).
- **Por qué:** `#000` aplasta el contraste de los thumbnails y embeds
  (negros del video se funden con el fondo, el ojo no separa las cards).
  El navy compite con el color del propio contenido del video, que
  varía entre cliente y cliente. Un gris neutro frío y casi negro deja
  que cada thumb gobierne su propia paleta. OKLCH se elige por
  uniformidad perceptual: subir `L` 0.04 produce diferencias *visualmente*
  similares en cada paso, cosa que HSL no garantiza.

### Decisión 3 — Acento cálido único en OKLCH, no paleta multicolor
- **Elegido:** Un solo acento `oklch(0.78 0.14 65)` (warm amber/ochre,
  ≈ `#f1b86b`).
- **Descartado:** Paleta multicolor con primary/secondary/tertiary
  saturados.
- **Por qué:** El portfolio es una galería: el color "del sitio" debe
  retroceder y dejar que cada pieza tenga el suyo. Un único acento
  cálido se diferencia bien del rango azul-frío típico de la mayoría
  de portfolios tech, da una identidad editorial (revistas de cine,
  carteles), y a la vez ofrece contraste AAA contra el fondo oscuro
  para focus rings y links sin necesidad de subir saturación.

### Decisión 4 — Pareja tipográfica: Geist (display) + Inter (body)
- **Elegido:** `Geist` Sans para display (titulares, números grandes,
  metadata destacada) e `Inter` para body, ambas cargadas con
  `next/font/google` y expuestas como CSS variables.
- **Descartado A:** Una sola familia para todo (e.g. solo Inter).
- **Descartado B:** Display serif (e.g. Fraunces, GT Sectra).
- **Por qué:** Una sola familia plana hace que el sitio se sienta
  documento técnico; un serif tira hacia "agencia boutique" y compite
  con el carácter editorial neutral que queremos. **Geist** (open
  source, mantenida por Vercel, soporte nativo en `next/font`) tiene
  formas geométricas modernas con personalidad sutil (la `g` de doble
  loop, la `Q` con cola larga, números tabulares) — funciona muy bien
  como display sin gritar. **Inter** sigue siendo la mejor opción para
  body en interfaces densas: hinting impecable a 14–16px y métricas
  conocidas. Ambas son variable fonts → un solo asset por familia
  cubre todos los pesos, lo cual es importante para LCP en la home
  con showreel.

### Decisión 5 — Escala tipográfica modular con ratio 1.250 (Major Third)
- **Elegido:** Base `1rem` (16px) y multiplicador `1.250` produciendo
  10 niveles: xs (0.75), sm (0.875), base (1), lg (1.125), xl (1.25),
  2xl (1.563), 3xl (1.953), 4xl (2.441), 5xl (3.052), 6xl (3.815).
- **Descartado A:** Ratio 1.333 (Perfect Fourth) — saltos demasiado
  dramáticos en los pasos medios; los titulares de section se sienten
  desconectados del body.
- **Descartado B:** Escala Tailwind por defecto sin ratio definido.
- **Por qué:** 1.250 da una progresión audible sin volverse caricatura.
  En 6xl alcanzamos ~61px, suficiente para hero del home sin necesidad
  de clamp() loco. Para responsivo, los hero usan `clamp()` al consumir
  el token (decisión local de la feature `home_page`), no aquí.

### Decisión 6 — Escala de espaciado en múltiplos de 4px
- **Elegido:** Tokens `--space-N` donde `N` es un índice estable
  (0,1,2,3,4,5,6,8,10,12,16,20,24) mapeado a `N * 0.25rem`.
- **Descartado:** Escala "T-shirt" (xs, sm, md, lg, xl) sin valores
  numéricos.
- **Por qué:** Los índices numéricos son los que ya espera Tailwind
  (`p-4`, `gap-8`). Mantener la convención reduce fricción mental al
  alternar entre Tailwind utilities y CSS variables. Saltamos índices
  poco usados (7, 9, 11) para que la escala incite a usar valores
  consistentes.

### Decisión 7 — Radios moderados, no extremos
- **Elegido:** `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg:
  12px`, `--radius-xl: 20px`, `--radius-full: 9999px`.
- **Descartado:** Radios grandes tipo iOS (`20px` como default).
- **Por qué:** Las miniaturas de video 16:9 piden bordes definidos y
  pequeños (4–8px) para mantener una sensación cinematográfica
  (proyección, polaroid). `xl` (20px) queda reservado para tarjetas
  contenedoras grandes ocasionales; `full` para indicadores circulares
  y eventualmente chips/pills del filtro de categorías (feature 9).

### Decisión 8 — Sombras suaves, casi imperceptibles
- **Elegido:** Tres sombras (`sm`, `md`, `lg`) con `box-shadow` muy
  ligero, baja opacidad (8–24%), color negro puro (`rgb(0 0 0 / 0.X)`).
- **Descartado:** Sombras de color (acent shadow, glow neon).
- **Por qué:** Sobre fondo oscuro las sombras saturadas se vuelven
  artefactos visuales feos. La sombra aquí se usa para *elevación
  funcional* (hover state de cards, dropdowns), no como recurso
  estético. Sobre dark, una sombra muy oscura sobre fondo casi negro
  se manifiesta más como **viñeteado** que como sombra clásica —
  funciona y se siente cinematográfico.

### Decisión 9 — Motion tokens cortos con easings naturales
- **Elegido:**
  - `--duration-fast: 120ms` (micro: hover de card, focus ring fade).
  - `--duration-base: 200ms` (estándar: cualquier transition por defecto).
  - `--duration-slow: 320ms` (mayor: aparición de menú móvil, reveal de
    overlay sobre card en /work).
  - `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` (default; sensación de
    "deceleración natural").
  - `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)` (transiciones que
    salen y llegan, p. ej. opacidad de poster → autoplay).
  - `--ease-emphasized: cubic-bezier(0.2, 0, 0, 1)` (Material 3 emphasized;
    para revelados y entradas con un poco de presencia).
- **Descartado A:** Duraciones largas tipo 400–600ms.
- **Descartado B:** Easings `ease-in-out` nativos del browser sin
  customizar.
- **Por qué:** El sitio compite por atención con el video que reproduce.
  Duraciones > 250ms se vuelven notorias en un sitio donde el contenido
  ya está animado. Los easings nativos producen sensaciones genéricas
  tipo "AI default" — los easings elegidos están afinados para que la
  UI desaparezca, no para que se luzca.

### Decisión 10 — `next/font` con `display: "swap"` y `preload: true` solo en display
- **Elegido:** Geist (`display`) preload + variable CSS, Inter (`body`)
  sin preload (subset latin), ambas `display: "swap"`.
- **Descartado:** Preload de ambas familias.
- **Por qué:** Preload tiene coste de banda. La familia display aparece
  en el hero (above the fold) — preload reduce CLS y mejora LCP. Inter
  aparece en body, donde el flash de fallback es aceptable y se
  amortiza por el resto de la navegación.

### Decisión 11 — Container con tres tamaños fijos, no fluido
- **Elegido:** `<Container size="narrow" | "default" | "wide">` con
  `max-width` discretos: `narrow=40rem`, `default=70rem`, `wide=90rem`,
  padding horizontal responsivo (`px-4 sm:px-6 lg:px-8`).
- **Descartado:** Container fluido con `min(100% - 2rem, 1200px)`.
- **Por qué:** El portfolio tiene tres modos visuales claros:
  - **narrow** (texto largo: about, descripción de proyecto, error pages).
  - **default** (grid de proyectos, navegación, contenido estándar).
  - **wide** (showreel del home en cinemascope, hero, eventualmente
    casos donde la miniatura quiere romperse).
  Tres tamaños explícitos hacen el lenguaje del repo legible: leer
  `<Container size="wide">` deja claro intent. Fluido sería ergonómico
  para escribir, pero opacas el diseño.

### Decisión 12 — Stack como wrapper flex declarativo
- **Elegido:** `<Stack direction gap align justify>` que mapea
  directamente a clases Tailwind (`flex flex-col gap-4 items-stretch
  justify-start`). El componente existe para **legibilidad**, no para
  encapsular lógica.
- **Descartado A:** Componente `<Box>` polimórfico estilo Chakra.
- **Descartado B:** No crear el componente y usar `flex` directamente.
- **Por qué:** El acceptance pide explícitamente Container + Stack.
  `<Stack>` evita que cada feature reinvente `flex flex-col gap-N`
  inconsistentemente y centraliza el mapeo `gap → token de espaciado`.
  Lo mantenemos minimal: sin polimorfismo agresivo, sin variant API,
  sin context. Si en algún momento aparece `<Box>` con N props, será
  feature aparte con justificación.

---

## Estructura resultante

```
src/
├── app/
│   └── layout.tsx              (modificado: next/font + dark class)
├── components/
│   ├── Container.tsx           (nuevo)
│   └── Stack.tsx               (nuevo)
└── styles/
    ├── tokens.css              (nuevo)
    └── globals.css             (modificado)

tailwind.config.ts              (modificado)

tests/
├── container.test.tsx          (nuevo)
├── stack.test.tsx              (nuevo)
└── design-tokens.test.ts       (nuevo)
```

---

## Firmas / contratos clave

### `src/styles/tokens.css`

```css
:root {
  /* ── Color (dark-first) ────────────────────────────────────────── */
  --color-bg:               oklch(0.16 0.005 240);  /* near-black,    */
  --color-surface:          oklch(0.20 0.005 240);  /* card / panel   */
  --color-elevated:         oklch(0.24 0.006 240);  /* modal / dropd. */
  --color-border:           oklch(0.30 0.006 240);  /* hairline       */
  --color-text:             oklch(0.97 0.005 240);  /* primary text   */
  --color-text-muted:       oklch(0.72 0.006 240);  /* secondary text */
  --color-text-subtle:      oklch(0.55 0.006 240);  /* tertiary       */
  --color-accent:           oklch(0.78 0.14 65);    /* warm amber     */
  --color-accent-contrast:  oklch(0.16 0.005 240);  /* on accent text */
  --color-focus:            oklch(0.78 0.14 65);    /* same as accent */

  /* ── Spacing (4px base, T-shirt indexed) ───────────────────────── */
  --space-0:   0;
  --space-1:   0.25rem;     /* 4  */
  --space-2:   0.5rem;      /* 8  */
  --space-3:   0.75rem;     /* 12 */
  --space-4:   1rem;        /* 16 */
  --space-5:   1.25rem;     /* 20 */
  --space-6:   1.5rem;      /* 24 */
  --space-8:   2rem;        /* 32 */
  --space-10:  2.5rem;      /* 40 */
  --space-12:  3rem;        /* 48 */
  --space-16:  4rem;        /* 64 */
  --space-20:  5rem;        /* 80 */
  --space-24:  6rem;        /* 96 */

  /* ── Radius ────────────────────────────────────────────────────── */
  --radius-none: 0;
  --radius-sm:   0.25rem;   /* 4  — thumbnails */
  --radius-md:   0.5rem;    /* 8  — cards      */
  --radius-lg:   0.75rem;   /* 12 — panels     */
  --radius-xl:   1.25rem;   /* 20 — modals     */
  --radius-full: 9999px;

  /* ── Shadow (subtle, on dark) ──────────────────────────────────── */
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.20);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.24);
  --shadow-lg: 0 12px 32px rgb(0 0 0 / 0.32);

  /* ── Typography (Major Third 1.250) ────────────────────────────── */
  --font-display:
    var(--font-display-loaded, ui-sans-serif),
    system-ui, sans-serif;
  --font-body:
    var(--font-body-loaded, ui-sans-serif),
    system-ui, sans-serif;

  --font-size-xs:   0.75rem;    /* 12   */
  --font-size-sm:   0.875rem;   /* 14   */
  --font-size-base: 1rem;       /* 16   */
  --font-size-lg:   1.125rem;   /* 18   */
  --font-size-xl:   1.25rem;    /* 20   */
  --font-size-2xl:  1.5625rem;  /* 25   */
  --font-size-3xl:  1.953rem;   /* ~31  */
  --font-size-4xl:  2.441rem;   /* ~39  */
  --font-size-5xl:  3.052rem;   /* ~49  */
  --font-size-6xl:  3.815rem;   /* ~61  */

  --line-height-tight:   1.1;
  --line-height-snug:    1.25;
  --line-height-normal:  1.5;
  --line-height-relaxed: 1.7;

  --tracking-tight:  -0.02em;
  --tracking-normal: 0;
  --tracking-wide:   0.04em;

  /* ── Motion ─────────────────────────────────────────────────────── */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-slow: 320ms;

  --ease-out:         cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out:      cubic-bezier(0.65, 0, 0.35, 1);
  --ease-emphasized:  cubic-bezier(0.2, 0, 0, 1);
}
```

### `src/styles/globals.css`

```css
@import "./tokens.css";

@tailwind base;
@tailwind components;
@tailwind utilities;

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

html {
  background: var(--color-bg);
  color-scheme: dark;
}

body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: var(--font-size-base);
  line-height: var(--line-height-normal);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  line-height: var(--line-height-tight);
  letter-spacing: var(--tracking-tight);
  margin: 0;
}

a {
  color: inherit;
  text-decoration: none;
}

img,
video,
iframe {
  display: block;
  max-width: 100%;
}

:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

::selection {
  background: var(--color-accent);
  color: var(--color-accent-contrast);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### `src/app/layout.tsx` (forma resultante)

```tsx
import "@/styles/globals.css";
import type { ReactNode } from "react";
import { Geist, Inter } from "next/font/google";

const fontDisplay = Geist({
  subsets: ["latin"],
  variable: "--font-display-loaded",
  display: "swap",
  preload: true,
});

const fontBody = Inter({
  subsets: ["latin"],
  variable: "--font-body-loaded",
  display: "swap",
  preload: false,
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${fontDisplay.variable} ${fontBody.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
```

### `tailwind.config.ts` (forma resultante)

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg:              "var(--color-bg)",
        surface:         "var(--color-surface)",
        elevated:        "var(--color-elevated)",
        border:          "var(--color-border)",
        text:            "var(--color-text)",
        "text-muted":    "var(--color-text-muted)",
        "text-subtle":   "var(--color-text-subtle)",
        accent:          "var(--color-accent)",
        "accent-contrast": "var(--color-accent-contrast)",
        focus:           "var(--color-focus)",
      },
      spacing: {
        0:  "var(--space-0)",
        1:  "var(--space-1)",
        2:  "var(--space-2)",
        3:  "var(--space-3)",
        4:  "var(--space-4)",
        5:  "var(--space-5)",
        6:  "var(--space-6)",
        8:  "var(--space-8)",
        10: "var(--space-10)",
        12: "var(--space-12)",
        16: "var(--space-16)",
        20: "var(--space-20)",
        24: "var(--space-24)",
      },
      borderRadius: {
        none: "var(--radius-none)",
        sm:   "var(--radius-sm)",
        md:   "var(--radius-md)",
        lg:   "var(--radius-lg)",
        xl:   "var(--radius-xl)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
      },
      fontFamily: {
        display: "var(--font-display)",
        body:    "var(--font-body)",
        sans:    "var(--font-body)",
      },
      fontSize: {
        xs:   "var(--font-size-xs)",
        sm:   "var(--font-size-sm)",
        base: "var(--font-size-base)",
        lg:   "var(--font-size-lg)",
        xl:   "var(--font-size-xl)",
        "2xl": "var(--font-size-2xl)",
        "3xl": "var(--font-size-3xl)",
        "4xl": "var(--font-size-4xl)",
        "5xl": "var(--font-size-5xl)",
        "6xl": "var(--font-size-6xl)",
      },
      lineHeight: {
        tight:   "var(--line-height-tight)",
        snug:    "var(--line-height-snug)",
        normal:  "var(--line-height-normal)",
        relaxed: "var(--line-height-relaxed)",
      },
      letterSpacing: {
        tight:  "var(--tracking-tight)",
        normal: "var(--tracking-normal)",
        wide:   "var(--tracking-wide)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },
      transitionTimingFunction: {
        out:        "var(--ease-out)",
        "in-out":   "var(--ease-in-out)",
        emphasized: "var(--ease-emphasized)",
      },
    },
  },
  plugins: [],
};

export default config;
```

### `src/components/Container.tsx`

```tsx
import type { ElementType, ReactNode } from "react";

type ContainerSize = "narrow" | "default" | "wide";

type ContainerProps = {
  children: ReactNode;
  size?: ContainerSize;
  as?: ElementType;
  className?: string;
};

const SIZE_CLASS: Record<ContainerSize, string> = {
  narrow:  "max-w-[40rem]",
  default: "max-w-[70rem]",
  wide:    "max-w-[90rem]",
};

export function Container({
  children,
  size = "default",
  as: Tag = "div",
  className = "",
}: ContainerProps) {
  return (
    <Tag
      data-container-size={size}
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${SIZE_CLASS[size]} ${className}`}
    >
      {children}
    </Tag>
  );
}
```

Notas:
- `data-container-size` se incluye para que los tests puedan aserción
  determinista sin pelear con clases (R16, R20).
- El padding horizontal sale del token (Tailwind `px-4` → `--space-4`,
  consistente con R8).

Ejemplo de uso:

```tsx
<Container size="wide">
  <VideoEmbed provider="vimeo" videoId="123" />
</Container>

<Container size="narrow" as="article">
  <h1>About</h1>
  <p>…</p>
</Container>
```

### `src/components/Stack.tsx`

```tsx
import type { ElementType, ReactNode } from "react";

type StackDirection = "row" | "column";
type StackGap = "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16";
type StackAlign = "start" | "center" | "end" | "stretch";
type StackJustify = "start" | "center" | "end" | "between";

type StackProps = {
  children: ReactNode;
  direction?: StackDirection;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  as?: ElementType;
  className?: string;
};

const DIRECTION_CLASS: Record<StackDirection, string> = {
  row:    "flex-row",
  column: "flex-col",
};

const GAP_CLASS: Record<StackGap, string> = {
  "1":  "gap-1",
  "2":  "gap-2",
  "3":  "gap-3",
  "4":  "gap-4",
  "5":  "gap-5",
  "6":  "gap-6",
  "8":  "gap-8",
  "10": "gap-10",
  "12": "gap-12",
  "16": "gap-16",
};

const ALIGN_CLASS: Record<StackAlign, string> = {
  start:   "items-start",
  center:  "items-center",
  end:     "items-end",
  stretch: "items-stretch",
};

const JUSTIFY_CLASS: Record<StackJustify, string> = {
  start:   "justify-start",
  center:  "justify-center",
  end:     "justify-end",
  between: "justify-between",
};

export function Stack({
  children,
  direction = "column",
  gap = "4",
  align = "stretch",
  justify = "start",
  as: Tag = "div",
  className = "",
}: StackProps) {
  return (
    <Tag
      data-stack-direction={direction}
      data-stack-gap={gap}
      className={`flex ${DIRECTION_CLASS[direction]} ${GAP_CLASS[gap]} ${ALIGN_CLASS[align]} ${JUSTIFY_CLASS[justify]} ${className}`}
    >
      {children}
    </Tag>
  );
}
```

Notas:
- Igual que `Container`, expone `data-*` para que tests aserten sin
  acoplarse a clases.
- El mapeo `gap → Tailwind class → token` es 1:1; añadir un nuevo gap
  requiere tocar `tokens.css` Y este mapa, evitando valores ad-hoc.

Ejemplo de uso:

```tsx
<Stack gap="6">
  <h1 className="text-4xl">Selected Work</h1>
  <ProjectsGrid projects={featured} />
</Stack>

<Stack direction="row" gap="4" align="center" justify="between" as="header">
  <Logo />
  <Nav />
</Stack>
```

### `tests/container.test.tsx` (firmas de test)

- `it("renders children inside a div by default")`.
- `it("renders with size=default applying ~70rem max-width")` —
  asserta que el nodo raíz tiene `data-container-size="default"` y
  la clase `max-w-[70rem]`.
- `it("renders narrow, default, and wide with different max-width classes")` —
  asserta diferenciación entre las tres variantes (R16).
- `it("preserves consumer className alongside internal classes")` (R19).
- `it("respects the `as` prop to change the root tag")`.

### `tests/stack.test.tsx` (firmas de test)

- `it("renders flex-col by default with gap-4")` — R17.
- `it("renders flex-row when direction='row'")` — R18.
- `it("maps gap prop to the corresponding gap-N Tailwind class")` —
  R17 + asserta dos gaps distintos.
- `it("merges consumer className with internal classes")` — R19.

### `tests/design-tokens.test.ts` (firmas de test)

- `it("tailwind config references tokens via var(--token), not literal values")` —
  importa `tailwind.config.ts`, recorre `theme.extend.colors`,
  `spacing`, `borderRadius`, `boxShadow`, `fontFamily`, `fontSize`,
  `lineHeight`, `letterSpacing`, `transitionDuration`,
  `transitionTimingFunction`, y asserta que cada valor string empieza
  por `"var(--"` o es exactamente `"0"` / `"9999px"` (R8, R9).
- `it("layout sets html className to include 'dark' for default dark mode")` —
  importa `RootLayout` (Server Component), lo renderiza con un child
  mock, asserta que el `<html>` resultante incluye `dark` en su
  `className` (R12).
  - Nota implementación: dado que App Router Server Components son
    awaitable JSX, se renderiza con `renderToString` de
    `react-dom/server` y se busca la subcadena `class="dark`.

---

## Trazabilidad rápida (R → archivo / test)

| Req     | Archivo / Test                                              |
|---------|-------------------------------------------------------------|
| R1–R6   | `src/styles/tokens.css`                                     |
| R7      | `src/styles/tokens.css` (`--font-display`, `--font-body`)   |
| R8, R9  | `tailwind.config.ts`; `tests/design-tokens.test.ts`         |
| R10     | `src/app/layout.tsx`                                        |
| R11     | `src/styles/globals.css` (body family + h1-h6)              |
| R12     | `src/app/layout.tsx` (`className="dark"`); `tests/design-tokens.test.ts` |
| R13     | `src/styles/globals.css`                                    |
| R14     | `src/styles/globals.css` (media query)                      |
| R15, R16, R19 | `src/components/Container.tsx`; `tests/container.test.tsx` |
| R17, R18, R19 | `src/components/Stack.tsx`; `tests/stack.test.tsx`         |
| R20     | tres archivos en `tests/` ya nombrados                      |

---

## Excepciones añadidas

Ninguna nueva. Los errores de carga de `next/font` se gestionan por el
fallback declarado en `--font-display` / `--font-body` (`ui-sans-serif`,
`system-ui`, `sans-serif`).

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- Ambos componentes son Server Components (sin `"use client"`), respetan
  la regla "Server Components por defecto".
- `Container` y `Stack` no contienen lógica de IO ni de dominio (siguen
  la convención "sin lógica de fetch/IO dentro del componente").
- No se introduce `src/lib/` en esta feature — el contenido y el dominio
  pertenecen a la feature 3.
- No se introduce estado global ni context — los tokens viven en CSS y
  se consumen vía cascada.
- Convención de nombres respetada: componentes en `PascalCase.tsx`,
  custom properties en `--kebab-case`, archivo `tokens.css` en
  `kebab-case`.

---

## Riesgos conocidos

- **Carga de `Geist` desde `next/font/google`:** Geist está disponible
  en Google Fonts; si fallara la red durante `npm run build` en CI sin
  caché, Next devuelve error de fetch. Mitigación: el implementer
  verifica que `next/font` cachea correctamente entre builds locales y
  Vercel maneja el fetch en su edge build.
- **OKLCH en navegadores antiguos:** Soporte de `oklch()` en CSS es ≥
  Chrome 111 / Safari 15.4 / Firefox 113. Los acceptance del proyecto
  no fijan target legacy. Si en futuro se requiere IE11 / Safari 14,
  añadir feature de polyfill (postcss plugin) en feature separada.
- **Variabilidad del `next/font` CSS variable name:** la convención
  `--font-display-loaded` puede colisionar si una versión futura de
  Next genera nombres hashed. Se mitiga porque la variable la fijamos
  nosotros vía `variable: "--font-display-loaded"` (es estable mientras
  no cambiemos esa string).
