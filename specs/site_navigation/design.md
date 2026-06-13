# site_navigation — Design

> Decisiones visuales y técnicas para `<SiteHeader>`, `<SiteFooter>`,
> el módulo `src/lib/site-config.ts` y su integración en
> `src/app/layout.tsx`. Esta feature es la primera 100% de UI y
> **compone sobre** los tokens y primitives del design_system
> (feature 2): no introduce nuevos tokens, no duplica colores, no
> redefine ritmos. Su trabajo es traducir las restricciones del
> dominio (portfolio de video, dark-first, chrome discreta) a un
> header y un footer que **desaparezcan visualmente** y dejen el
> protagonismo al video.

---

## Filosofía de diseño (dominio → decisiones visuales)

El dominio es portfolio de video de un editor / diseñador multimedia.
Tres reglas guía heredadas del design_system, particularizadas para
nav y footer:

1. **El chrome no compite.** El header de un portfolio de video no es
   el de una app SaaS: cuanto menos pese, mejor. Densidad alta, fondo
   coincidente con `--color-bg` (no `--color-surface`), borde inferior
   imperceptible, peso tipográfico medio. La intención es que al
   scrollear sobre un showreel embebido, el ojo no detecte una
   "barra" — detecte una pista contextual.
2. **El acento se reserva.** El token `--color-accent` (warm amber) se
   usa **una vez** por viewport: en el active link. No en hover, no
   en el botón hamburguesa por defecto, no en el footer. El acento
   marca contexto, no decora.
3. **Motion sutil, nunca decorativo.** Las transiciones del menú
   móvil usan `--duration-slow` (320ms) — Decisión 9 del
   design_system. Sin slides parallax, sin stagger, sin rebotes.

---

## Alcance — archivos creados / modificados

```
src/
├── app/
│   └── layout.tsx                              (modificado: header + footer + skip link)
├── lib/
│   └── site-config.ts                          (nuevo)
└── components/
    ├── site-header/
    │   ├── SiteHeader.tsx                      (nuevo — Server Component)
    │   ├── SiteNav.tsx                         (nuevo — "use client", active link + mobile menu)
    │   └── HamburgerIcon.tsx                   (nuevo — Server Component, inline SVG)
    └── site-footer/
        └── SiteFooter.tsx                      (nuevo — Server Component)

tests/
├── site-config.test.ts                         (nuevo)
├── site-header.test.tsx                        (nuevo)
├── site-footer.test.tsx                        (nuevo)
└── layout-skip-link.test.tsx                   (nuevo)
```

No se crean archivos en `content/`. No se introducen dependencias
nuevas (sin `framer-motion`, sin `headlessui`, sin `radix`). El menú
móvil es DOM + estado React puro.

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Sub-carpetas `site-header/` y `site-footer/`, no archivos sueltos
- **Elegido:** `src/components/site-header/SiteHeader.tsx` y
  `src/components/site-footer/SiteFooter.tsx`, en sub-carpetas.
- **Descartado:** archivos sueltos `SiteHeader.tsx` y
  `SiteFooter.tsx` directamente bajo `src/components/`.
- **Por qué:** El header necesita varios sub-componentes
  (`SiteNav` cliente, `HamburgerIcon` SVG). El footer se mantiene
  como un único archivo de momento, pero la simetría de carpetas
  (`site-header/`, `site-footer/`) hace el repo predecible para
  features futuras (ej. añadir `FooterNewsletter.tsx` no rompe la
  convención). Las carpetas son `kebab-case` (convención de
  `docs/conventions.md` para módulos), los componentes dentro son
  `PascalCase.tsx`.

### Decisión 2 — `src/lib/site-config.ts` como fuente única de identidad
- **Elegido:** Un módulo en `src/lib/` con una constante `SITE_CONFIG`
  congelada (`as const`) que centraliza nombre, rol, email, handles
  de redes, URLs y los items de navegación principal.
- **Descartado A:** Hardcodear strings en `SiteHeader.tsx` y
  `SiteFooter.tsx`.
- **Descartado B:** Mover identidad a `content/site.mdx` con
  frontmatter Zod.
- **Por qué:** `docs/architecture.md` §2 (regla "El contenido es la
  fuente de verdad") fija explícitamente que datos del sitio (email,
  redes) viven en `src/lib/site-config.ts`. La feature `contact_section`
  (id 11) acceptance pide "Email y handles centralizados en
  `src/lib/site-config.ts`". Establecerlo aquí evita refactor doble
  en feature 11. Un `content/site.mdx` sería sobre-ingeniería: la
  identidad cambia 0–1 veces al año y necesita tipado estricto en
  vez de validación runtime.

### Decisión 3 — Header denso, fondo del documento, borde imperceptible
- **Elegido:**
  - Altura `h-16` (64px = `--space-16`) en todos los breakpoints. Es
    la altura mínima cómoda para target táctil (44px) más respiro
    arriba/abajo, sin invadir el viewport.
  - Background del header: el mismo `bg-bg` del documento (sin
    elevación, sin `--color-surface`). El header se diferencia del
    body por un único `border-b border-border` (≈ `--color-border`,
    `oklch(0.30 0.006 240)`) — una hairline casi invisible que se
    activa visualmente solo al scrollear.
  - Posicionamiento `sticky top-0 z-40` para que el header acompañe
    la página sin tomar protagonismo. Z-index moderado (40) deja
    espacio para overlays futuros (modal de copy email del feature
    11, etc.).
- **Descartado A:** Header con `bg-surface` (un escalón más claro
  que el bg) o `bg-elevated`.
- **Descartado B:** Header con `backdrop-blur` y `bg-bg/80`.
- **Por qué:** En dark-first con thumbnails muy variadas, cualquier
  elevación crea una "ceja" sobre el contenido. Mantener el header
  en el mismo plano de color que el body lo disuelve. El blur queda
  reservado para una iteración futura si añadimos hero con video
  detrás del header — fuera del scope actual.

### Decisión 4 — Tipografía del header: body family + 14px medium, NO display
- **Elegido:** Logo / nombre y links de nav usan `font-body` (Inter)
  a `text-sm` (14px) con `font-medium` (500). Tracking `tracking-wide`
  (`0.04em`) **solo** en el logo para diferenciarlo levemente.
- **Descartado:** Logo en `font-display` (Geist) tamaño `text-lg` o
  `text-xl`.
- **Por qué:** Display de Geist a `text-lg` en el header se siente
  "marca de tech startup" — el portfolio es editorial, no producto.
  Inter 14 medium con `tracking-wide` en el logo logra que el
  nombre lea como una **firma**, no como un wordmark gritón. El
  display tipográfico se reserva para los titulares de página
  (`<h1>` del hero, títulos de sección).

### Decisión 5 — Patrón de active link: subrayado offset + peso, no fill ni pill
- **Elegido:** El active link se renderiza con:
  - `text-text` (en vez de `text-text-muted` que tienen los
    inactivos),
  - `font-semibold` (600) en vez de `font-medium` (500),
  - una **decoración inferior** sutil: `underline underline-offset-8
    decoration-1 decoration-accent` (línea hairline color amber a 8px
    de la baseline, espesor 1px).
- **Descartado A:** Pill activo con `bg-accent text-accent-contrast`.
- **Descartado B:** Solo cambio de color (`text-accent`) sin
  diferencia tipográfica.
- **Por qué:** Pill compite con el chrome discreto que queremos.
  Solo-color falla WCAG 1.4.1 (información codificada solo en color).
  La combinación peso + offset underline cumple a11y, mantiene el
  flow del texto inline y reserva el acento al **único** uso por
  viewport (Decisión 2 de filosofía). El offset `8` (32px de
  espaciado token) hace que la línea no toque la descendente de la
  `g` del label.

### Decisión 6 — Estados hover / focus / active del link
- **Elegido:**
  - **Inactive:** `text-text-muted`.
  - **Hover** (en cualquier link, activo o no):
    `hover:text-text transition-colors duration-base ease-out`. Sin
    underline en hover (solo el active tiene underline, evita ruido).
  - **Focus visible** (heredado): outline 2px `var(--color-focus)`
    con offset 2px, ya declarado globalmente en `globals.css`
    `:focus-visible` — no se sobreescribe.
  - **Active** (mientras se mantiene presionado el click): sin
    estilo dedicado, hereda hover.
- **Descartado:** Animación de scale o color saturado en hover.
- **Por qué:** En dark-first, la transición `text-muted` →
  `text-text` (de gris ~72% L a blanco ~97% L) ya da una sensación
  perceptible de "respuesta" sin recurrir a color. El focus ring del
  design system es suficiente para teclado.

### Decisión 7 — Mobile: fullscreen overlay drop-down, NO drawer lateral
- **Elegido:** Cuando el botón hamburguesa se activa en
  `< 768px`, el panel de navegación se renderiza como **overlay
  fullscreen** con:
  - posición `fixed inset-0`,
  - `bg-bg/95` (95% opaco, leve transparencia para sugerir que hay
    contenido debajo),
  - un único `<nav aria-label="Mobile primary">` centrado
    verticalmente con los tres links apilados en `<Stack
    direction="column" gap="6" align="center">`,
  - tipografía `text-3xl` (≈31px) — escala alta porque hay espacio,
    target táctil grande, y le da peso editorial al gesto de abrir
    menú,
  - un botón **close** dentro del panel arriba a la derecha con
    `aria-label="Close navigation menu"` (símbolo `×` inline SVG),
  - transición de opacidad y `translateY(-8px)→0` con
    `--duration-slow` (320ms) `--ease-emphasized`,
  - bloqueo de scroll del `<body>` mientras está abierto
    (`document.body.style.overflow = "hidden"` en un `useEffect`
    con cleanup).
- **Descartado A:** Drawer lateral (slide from right) tipo iOS app.
- **Descartado B:** Dropdown dentro del header (acordeón inline).
- **Por qué:** Un drawer lateral es el patrón de apps con muchas
  secciones — el portfolio tiene tres. Mostrar tres links en un
  drawer angosto es desperdiciar espacio y forzar tipografía
  pequeña. El acordeón inline empuja contenido y rompe el "sticky
  top-0" (el header crecería). El fullscreen overlay es un gesto
  **editorial**: tres links grandes centrados se sienten como un
  intermedio de revista, coherente con el tono del sitio.

### Decisión 8 — Focus trap implementado a mano, sin librería
- **Elegido:** En el componente client que controla el menú móvil,
  un `useEffect` que cuando `isOpen === true`:
  1. captura `previouslyFocused = document.activeElement` al abrir,
  2. enfoca el primer `<a>` del panel (o el botón close si no hay
     links visibles),
  3. instala un listener `keydown` global que:
     - intercepta `Escape` → llama `close()`,
     - intercepta `Tab` / `Shift+Tab` y wrappea entre primer y
       último focusable del panel,
  4. al cerrar, restaura foco a `previouslyFocused` (que es el
     botón hamburguesa).
- **Descartado A:** Instalar `focus-trap-react` o `@radix-ui/react-dialog`.
- **Descartado B:** No implementar focus trap (delegar a Escape
  como única vía de salida por teclado).
- **Por qué:** El acceptance pide foco trap explícito (R13). Tres
  enlaces más un botón close son cuatro elementos focusables: el
  trap es 30 líneas de TS, no merece dependencia. Radix Dialog
  obligaría a marcar todo el árbol como `"use client"` y trae 12kb
  gzip que no aprovechamos. Mantenemos `"use client"` localizado en
  `SiteNav.tsx` (Decisión 11).

### Decisión 9 — Hamburguesa: inline SVG, 24px, sin librería de iconos
- **Elegido:** `HamburgerIcon.tsx` exporta un `<svg width="24"
  height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  strokeWidth="1.5" aria-hidden="true">` con dos líneas horizontales
  (no tres — el icono "equals sign" tipo Vercel es más editorial que
  el "burger" clásico de tres líneas). Lo mismo para el close
  (`<X>`).
- **Descartado A:** Usar `lucide-react` o `heroicons`.
- **Descartado B:** Tres líneas clásicas.
- **Por qué:** Inline SVG = cero JS, cero dependencias, cero CLS.
  `currentColor` hace que el icono herede del texto y respete
  `text-muted`/`text-text` por defecto. Dos líneas se siente
  contemporáneo (Vercel, Linear) y consistente con el espíritu
  geométrico de Geist (display family del design_system).

### Decisión 10 — Footer: tres bloques horizontales en desktop, apilados en mobile
- **Elegido:** `<SiteFooter>` consume `<Container size="default">` y
  dentro usa `<Stack direction="column" gap="8">` que contiene:
  1. **Bloque principal** — `<Stack direction="row" gap="8"
     justify="between" align="start">` (en `md:flex-row`, apilado a
     `flex-col` en mobile):
     - Columna izquierda: email destacado (`text-2xl` `font-medium`
       con `mailto:`), texto `"Get in touch"` arriba en
       `text-text-muted text-xs uppercase tracking-wide`.
     - Columna derecha: tres enlaces a redes en `<Stack
       direction="row" gap="6">` (Instagram, Vimeo, LinkedIn) con
       texto + label visible (no solo icono), `text-sm
       text-text-muted hover:text-text`.
  2. **Hairline divisora** — un `<hr className="border-border">` (la
     misma `--color-border` del header).
  3. **Bloque pie** — `<Stack direction="row" gap="4"
     justify="between" align="center">` con:
     - izquierda: `© {year} Luciano Oliver`,
     - derecha: `"Multimedia Designer & Editor"` (rol, en
       `text-text-subtle text-xs`).
- **Descartado A:** Footer con grid de 4 columnas (links + nav
  repetido + redes + crédito).
- **Descartado B:** Footer mínimo de una sola línea.
- **Por qué:** Repetir nav en el footer no aporta — son tres links a
  un click de distancia desde header sticky. El email merece su
  propia sección porque es el CTA principal de un portfolio (la
  feature 11 reforzará esto con "Copy email"). La hairline divisora
  es la única decoración estructural; coincide con la del header,
  refuerza el rigor del sistema.

### Decisión 11 — Granularidad cliente: SOLO `SiteNav.tsx` es client
- **Elegido:** `"use client"` aparece exactamente en una ubicación:
  `src/components/site-header/SiteNav.tsx`. Razones que justifican
  cliente: `usePathname` para active link, `useState` para
  open/closed del menú móvil, `useEffect` para focus trap + Escape
  + scroll lock, `useRef` para botón hamburguesa y panel.
  - `SiteHeader.tsx` es Server Component que importa `SiteNav` y le
    pasa los items de nav como prop serializable.
  - `SiteFooter.tsx` es Server Component: el año
    (`new Date().getFullYear()`) se evalúa en build time / por
    render server (acceptable — los snapshots se invalidan en el
    próximo deploy del sitio en el año siguiente; en práctica
    desplegamos múltiples veces al año).
  - `HamburgerIcon.tsx` y el SVG close: Server Components.
  - `layout.tsx`: Server Component (no se contagia desde
    `SiteNav` porque importa `SiteHeader`, no `SiteNav`
    directamente).
- **Descartado A:** Marcar `SiteHeader.tsx` entero como
  `"use client"`.
- **Descartado B:** Marcar `SiteFooter.tsx` como `"use client"`
  para que el año se actualice al cambiar de año sin redeploy.
- **Por qué:** Mantener `"use client"` aislado en `SiteNav` reduce
  el bundle del header al mínimo: el logo, el contenedor y los
  estilos viven en server. El año del footer en server es
  aceptable porque el portfolio se redeploya con frecuencia y la
  fecha del SSR se actualiza por cada request (Next 15 con Server
  Components no cachea por defecto los Server Components que no
  declaran cache — `new Date()` produce un nuevo valor cada SSR).

### Decisión 12 — `<Container size="default">` en header y footer
- **Elegido:** Tanto `<SiteHeader>` como `<SiteFooter>` envuelven su
  contenido en `<Container size="default">` (≈70rem máx).
- **Descartado:** `size="wide"` (90rem) para alinear con futuros
  hero/showreel del home.
- **Por qué:** El chrome debe ser más estrecho que el contenido
  visual. Si el header midiera 90rem, los links a la derecha
  quedarían demasiado lejos del nombre a la izquierda en monitores
  ultrawide — el ojo perdería el grupo. `default` (~1120px) tiene
  proporciones cómodas de revista y deja respirar el contenido
  ancho (showreel `wide`) por contraste cuando aparezca.

### Decisión 13 — Skip link: bloque inline al inicio del `<body>`, no header
- **Elegido:** El skip link se renderiza en `src/app/layout.tsx`
  como primer hijo del `<body>`, **antes** del `<SiteHeader>`, con
  clases Tailwind:
  ```
  sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2
  focus:z-50 focus:rounded-md focus:bg-accent
  focus:px-4 focus:py-2 focus:text-accent-contrast
  focus:font-medium
  ```
  El elemento es un `<a href="#main">Skip to content</a>` y el
  `<main>` del layout tiene `id="main"`.
- **Descartado A:** Colocar el skip link dentro del `<SiteHeader>`.
- **Descartado B:** No incluir skip link (esperar a feature de a11y
  específica).
- **Por qué:** El skip link debe ser **el primer focusable absoluto
  del documento** para cumplir WCAG 2.4.1. Si vive dentro del header
  cliente, el server-side HTML inicial podría reordenarlo. El
  acceptance original no menciona skip link explícitamente, pero es
  trivial de añadir aquí y caro de retrofittear después (toca a las
  13 páginas). `bg-accent` aquí es el único uso del acento en el
  layout además del active link — y el skip link solo es visible
  para usuarios de teclado, así que no compite visualmente con el
  active link en condiciones normales.

---

## Estructura resultante

```
src/
├── app/
│   └── layout.tsx                              (modificado)
├── lib/
│   └── site-config.ts                          (nuevo)
└── components/
    ├── site-header/
    │   ├── SiteHeader.tsx                      (nuevo, server)
    │   ├── SiteNav.tsx                         (nuevo, client)
    │   └── HamburgerIcon.tsx                   (nuevo, server)
    └── site-footer/
        └── SiteFooter.tsx                      (nuevo, server)

tests/
├── site-config.test.ts                         (nuevo)
├── site-header.test.tsx                        (nuevo)
├── site-footer.test.tsx                        (nuevo)
└── layout-skip-link.test.tsx                   (nuevo)
```

---

## Firmas / contratos clave

### `src/lib/site-config.ts`

```ts
export type SiteNavItem = {
  readonly label: string;
  readonly href: `/${string}`;
};

export type SiteSocial = {
  readonly handle: string;
  readonly url: string;
};

export type SiteConfig = {
  readonly name: string;
  readonly role: string;
  readonly email: string;
  readonly social: {
    readonly instagram: SiteSocial;
    readonly vimeo: SiteSocial;
    readonly linkedin: SiteSocial;
  };
  readonly nav: ReadonlyArray<SiteNavItem>;
};

export const SITE_CONFIG: SiteConfig = {
  name: "Luciano Oliver",
  role: "Multimedia Designer & Editor",
  email: "hello@lucianoliver.com",
  social: {
    instagram: {
      handle: "@lucianoliver",
      url: "https://instagram.com/lucianoliver",
    },
    vimeo: {
      handle: "lucianoliver",
      url: "https://vimeo.com/lucianoliver",
    },
    linkedin: {
      handle: "lucianoliver",
      url: "https://linkedin.com/in/lucianoliver",
    },
  },
  nav: [
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;
```

Notas:
- Los handles concretos (`@lucianoliver`, etc.) son placeholders que
  el implementer puede dejar como están; cualquier corrección
  posterior toca **un solo archivo**.
- Tipos exportados para que `<SiteNav>`, `<SiteFooter>` y la
  feature 11 (`contact_section`) los reutilicen sin redeclarar.

### `src/app/layout.tsx` (forma resultante)

```tsx
import "@/styles/globals.css";
import type { ReactNode } from "react";
import { Geist, Inter } from "next/font/google";
import { SiteHeader } from "@/components/site-header/SiteHeader";
import { SiteFooter } from "@/components/site-footer/SiteFooter";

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
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-contrast focus:font-medium"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
```

### `src/components/site-header/SiteHeader.tsx` (Server Component)

```tsx
import { Container } from "@/components/Container";
import { SITE_CONFIG } from "@/lib/site-config";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <Container size="default">
        <div className="flex h-16 items-center justify-between">
          <a
            href="/"
            className="font-body text-sm font-medium tracking-wide text-text"
            aria-label={`${SITE_CONFIG.name} — Home`}
          >
            {SITE_CONFIG.name}
          </a>
          <SiteNav items={SITE_CONFIG.nav} />
        </div>
      </Container>
    </header>
  );
}
```

### `src/components/site-header/SiteNav.tsx` (Client Component)

```tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { SiteNavItem } from "@/lib/site-config";
import { HamburgerIcon, CloseIcon } from "./HamburgerIcon";

type SiteNavProps = {
  items: ReadonlyArray<SiteNavItem>;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav({ items }: SiteNavProps) {
  const pathname = usePathname() ?? "/";
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // 1. capture previously focused element
    const previouslyFocused = document.activeElement as HTMLElement | null;
    // 2. focus first link in panel
    const firstLink = panelRef.current?.querySelector<HTMLAnchorElement>("a");
    firstLink?.focus();
    // 3. install keydown listener (Escape + Tab trap)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        "a, button, [tabindex]:not([tabindex='-1'])"
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    // 4. lock body scroll
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  return (
    <>
      {/* Desktop inline nav (>= 768px) */}
      <nav
        aria-label="Primary"
        className="hidden md:flex md:items-center md:gap-8"
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <a
              key={item.href}
              href={item.href}
              {...(active ? { "aria-current": "page" } : {})}
              data-active={active ? "true" : "false"}
              className={[
                "text-sm transition-colors duration-base ease-out",
                active
                  ? "text-text font-semibold underline underline-offset-8 decoration-1 decoration-accent"
                  : "text-text-muted hover:text-text font-medium",
              ].join(" ")}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Mobile hamburger button (< 768px) */}
      <button
        ref={buttonRef}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={isOpen ? "true" : "false"}
        aria-controls={panelId}
        onClick={() => setIsOpen(true)}
        className="md:hidden text-text-muted hover:text-text"
      >
        <HamburgerIcon />
      </button>

      {/* Mobile fullscreen overlay panel */}
      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile primary navigation"
          className="fixed inset-0 z-50 bg-bg/95 md:hidden"
          onClick={(event) => {
            // backdrop click: only when target is the container itself
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-end px-4">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsOpen(false)}
                className="text-text-muted hover:text-text"
              >
                <CloseIcon />
              </button>
            </div>
            <nav
              aria-label="Mobile primary"
              className="flex flex-1 flex-col items-center justify-center gap-6"
            >
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    {...(active ? { "aria-current": "page" } : {})}
                    onClick={() => setIsOpen(false)}
                    className={[
                      "text-3xl transition-colors duration-base ease-out",
                      active
                        ? "text-text font-semibold underline underline-offset-8 decoration-1 decoration-accent"
                        : "text-text-muted hover:text-text font-medium",
                    ].join(" ")}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
```

### `src/components/site-header/HamburgerIcon.tsx` (Server Component)

```tsx
export function HamburgerIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
  );
}
```

### `src/components/site-footer/SiteFooter.tsx` (Server Component)

```tsx
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const { email, name, role, social } = SITE_CONFIG;
  const socials = [
    { key: "instagram" as const, label: "Instagram", ...social.instagram },
    { key: "vimeo" as const, label: "Vimeo", ...social.vimeo },
    { key: "linkedin" as const, label: "LinkedIn", ...social.linkedin },
  ].filter((s) => s.url.length > 0);

  return (
    <footer className="border-t border-border mt-24">
      <Container size="default">
        <Stack direction="column" gap="8" as="div" className="py-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wide text-text-muted">
                Get in touch
              </span>
              {email.length > 0 && (
                <a
                  href={`mailto:${email}`}
                  className="text-2xl font-medium text-text hover:text-accent transition-colors duration-base ease-out"
                >
                  {email}
                </a>
              )}
            </div>
            <Stack direction="row" gap="6" align="center" justify="end" as="ul" className="list-none p-0">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-text-muted hover:text-text transition-colors duration-base ease-out"
                    aria-label={`${s.label} — ${s.handle}`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </Stack>
          </div>
          <hr className="border-border" />
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <span className="text-xs text-text-subtle">
              © <span data-testid="footer-year">{year}</span> {name}
            </span>
            <span className="text-xs text-text-subtle">{role}</span>
          </div>
        </Stack>
      </Container>
    </footer>
  );
}
```

Notas de implementación:
- `data-testid="footer-year"` permite a los tests asertar el año
  exacto sin depender de la estructura del texto envolvente
  (cumple R23.c sin mockear `Date`).
- El filtro `socials.filter((s) => s.url.length > 0)` cubre R22 para
  redes; el `email.length > 0` cubre R22 para email.

---

## Ejemplo de uso (no se renderiza directamente)

```tsx
// src/app/work/page.tsx (consumidor implícito)
export default async function WorkPage() {
  return (
    <Container size="default" as="section">
      <h1>Work</h1>
      {/* … */}
    </Container>
  );
}
// El SiteHeader marca "Work" con aria-current="page" automáticamente
// gracias a usePathname() === "/work".
```

---

## Estrategia de tests (sin firmas exactas, las define el implementer)

### `tests/site-config.test.ts`
- `it("exports SITE_CONFIG.nav with exactly three items in order Work, About, Contact")` — R3, R23.h.
- `it("exports a non-empty email")` — R3, R22.

### `tests/site-header.test.tsx`
- Mock acotado de `next/navigation` (`vi.mock("next/navigation", () => ({ usePathname: vi.fn() }))`) y reset entre tests.
- `it("renders header landmark and three nav links")` — R1, R17.
- `it("applies aria-current='page' to Work link when pathname is /work")` — R7, R23.a.
- `it("applies aria-current='page' to Work link when pathname is /work/some-slug")` — R8, R23.b.
- `it("does not apply aria-current to inactive links")` — R7, R23.a.
- `it("renders hamburger button with aria-expanded='false' initially")` — R11, R23.d.
- `it("opens panel and updates aria-expanded to 'true' on hamburger click")` — R12, R23.e.
- `it("closes panel and restores focus to hamburger on Escape")` — R14, R23.f.
- `it("closes panel when clicking a nav link inside it")` — R16.
- `it("does not hardcode social URLs or email (reads from SITE_CONFIG)")` — R4 (test estructural: import del módulo + assert que el render contiene strings de `SITE_CONFIG`).

### `tests/site-footer.test.tsx`
- `it("renders footer landmark with current year and credit")` — R2, R18, R19, R23.c (asserta `screen.getByTestId("footer-year").textContent === String(new Date().getFullYear())`).
- `it("renders mailto link to SITE_CONFIG.email")` — R2, R4.
- `it("renders three external social links with rel='noopener noreferrer' and target='_blank'")` — R2, R4.
- `it("hides email block when SITE_CONFIG.email is empty (mock module)")` — R22.

### `tests/layout-skip-link.test.tsx`
- Render del `<RootLayout>` con un child mock; asertar que el primer hijo del `<body>` es un `<a href="#main">Skip to content</a>` (R6, R23.g).
- Render: el `<main>` tiene `id="main"` (R5, R6).

Reglas de mocking respetadas (R24):
- `vi.mock("next/navigation", …)` se llama **localmente** en cada
  archivo de test que lo necesita, y al final del archivo no se
  hace `vi.unmock(...)` pero el test runner aísla los módulos por
  archivo. Para garantizar aislamiento, `vitest.config.ts` ya tiene
  `pool: "forks"` o `isolate: true` por default — el implementer
  verifica esto al ejecutar.

---

## Excepciones añadidas

Ninguna excepción/error nuevo. El `SITE_CONFIG` es estático tipado,
no necesita validación runtime (Zod). Los errores de carga de
`next/navigation` no existen (es API estable del runtime de Next 15).

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- **Capas:** `SITE_CONFIG` vive en `src/lib/`, los componentes en
  `src/components/`. No se accede a filesystem ni a `content/`. ✅
- **Server Components por defecto:** sólo `SiteNav.tsx` lleva
  `"use client"`, justificado por `usePathname`, `useState`,
  `useEffect`. ✅
- **Sin estado global:** el `isOpen` del menú es estado local en
  `SiteNav`. Sin contexto, sin store. ✅
- **A11y obligatoria:** skip link, `aria-current="page"`,
  `aria-expanded`, `aria-controls`, focus trap, focus restore,
  Escape close, scroll lock, labels en botones, `aria-label` en
  `<nav>`, `:focus-visible` heredado del design_system. ✅
- **Convenciones de nombres:** carpetas `kebab-case`
  (`site-header/`, `site-footer/`), componentes `PascalCase.tsx`,
  módulo `site-config.ts` en kebab-case. ✅
- **Tailwind primero:** todos los estilos son utilities Tailwind
  consumiendo tokens del design_system. Cero `style={{}}` excepto
  donde el JS necesita escribir dinámicamente
  (`document.body.style.overflow` para el scroll lock — justificado
  porque es un side-effect del estado, no un estilo declarativo). ✅
- **Sin dependencias nuevas:** ningún `framer-motion`, ningún
  `headlessui`, ningún `radix`, ningún `lucide`. ✅

---

## Riesgos conocidos

- **`usePathname` puede devolver `null`** durante el primer render
  en algunos casos (loading states). El componente se protege con
  `?? "/"` para que el comportamiento por defecto sea "ningún active
  link" en vez de crash. ✅
- **Focus restore al cerrar:** si el usuario navega a otra ruta
  haciendo click en un link del panel móvil, el restore de foco al
  botón hamburguesa ocurre **antes** de que la transición de ruta
  monte el nuevo header. En la práctica el browser maneja esto
  correctamente porque el botón sigue en el DOM hasta el unmount.
  Si en QA se observa flicker de foco, considerar `requestAnimationFrame`
  alrededor del restore — pero no se preempta aquí.
- **Año del footer en build estático:** si en algún momento el sitio
  se sirve como SSG puro sin redeploys frecuentes, el año puede
  quedar desfasado al cambiar de año. Mitigación: la feature 13
  (`deploy_and_lighthouse`) documenta deploys ≥ 1 vez al año. Si
  emerge como problema, mover el render del año a un Client
  Component pequeño en una iteración futura — fuera de scope ahora.
- **`bg-bg/95` con opacidad** depende de que Tailwind v3.4 acepte la
  sintaxis `bg-<color>/<alpha>` para colores definidos como
  `var(--token)`. En Tailwind 3.4 esto requiere que el color esté
  declarado en formato compatible o usar `bg-[color:var(--color-bg)]/95`.
  Si en implementación falla, el implementer usa
  `bg-[color-mix(in_oklch,_var(--color-bg)_95%,_transparent)]` o un
  `style={{ backgroundColor: "color-mix(in oklch, var(--color-bg) 95%, transparent)" }}`
  — registrado como tarea T8 en `tasks.md`.
