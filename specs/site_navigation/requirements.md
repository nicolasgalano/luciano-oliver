# site_navigation — Requirements

> Navegación global del portfolio: `<SiteHeader>` con logo + nav (Work,
> About, Contact), `<SiteFooter>` con redes sociales, email, año
> dinámico y crédito. Ambos integrados en `src/app/layout.tsx`
> envolviendo `children`. Es la primera feature 100% de UI y establece
> el patrón de composición (consumo de `<Container>`, `<Stack>` y
> tokens del design system) que repetirán las páginas posteriores.

## User Story

Como visitante del portfolio, necesito una navegación global
consistente en todas las páginas, con un header que me muestre dónde
estoy (active link), un menú móvil accesible cuando estoy en un
dispositivo angosto, y un footer con los canales de contacto del autor
(Instagram, Vimeo, LinkedIn, email) y el año actual, para poder
moverme con confianza entre `/`, `/work`, `/about` y `/contact` sin
perder el hilo visual del sitio.

---

## Requirements (EARS)

### R1
El sistema DEBE exponer un componente `<SiteHeader>` en
`src/components/site-header/SiteHeader.tsx` (named export, no default)
que se renderice como elemento HTML `<header>` y contenga:
- un enlace logo / nombre con `href="/"` y texto `"Luciano Oliver"`,
- un elemento `<nav>` con exactamente tres enlaces internos en este
  orden: `"Work"` → `/work`, `"About"` → `/about`,
  `"Contact"` → `/contact`.

### R2
El sistema DEBE exponer un componente `<SiteFooter>` en
`src/components/site-footer/SiteFooter.tsx` (named export, no default)
que se renderice como elemento HTML `<footer>` y contenga:
- enlaces a Instagram, Vimeo y LinkedIn (cada uno con `target="_blank"`
  y `rel="noopener noreferrer"`),
- un enlace `mailto:` al email del autor,
- el año actual obtenido con `new Date().getFullYear()` dentro de la
  línea de crédito,
- la cadena literal de crédito `"Luciano Oliver"` junto al año.

### R3
El sistema DEBE exponer en `src/lib/site-config.ts` una constante
exportada `SITE_CONFIG` (named export, no default) con la siguiente
forma TypeScript, tipada con `as const` o un `type SiteConfig`
explícito:

```ts
{
  name: string;          // "Luciano Oliver"
  role: string;          // "Multimedia Designer & Editor"
  email: string;         // p. ej. "hello@lucianoliver.com"
  social: {
    instagram: { handle: string; url: string };
    vimeo:     { handle: string; url: string };
    linkedin: { handle: string; url: string };
  };
  nav: ReadonlyArray<{ label: string; href: `/${string}` }>;
}
```

El array `nav` DEBE contener exactamente tres entradas en este orden:
`{ label: "Work", href: "/work" }`, `{ label: "About", href: "/about" }`,
`{ label: "Contact", href: "/contact" }`.

### R4
Tanto `<SiteHeader>` como `<SiteFooter>` DEBEN leer los datos de
identidad (nombre, email, handles, URLs de redes, items de
navegación) desde `SITE_CONFIG` en `src/lib/site-config.ts`. Ningún
componente DEBE hardcodear el email, los handles, ni las URLs de las
redes sociales como string literal.

### R5
El sistema DEBE integrar `<SiteHeader>` y `<SiteFooter>` en
`src/app/layout.tsx` envolviendo `{children}` dentro del `<body>`, en
el orden: `<SiteHeader>` → `<main id="main">{children}</main>` →
`<SiteFooter>`. El layout DEBE seguir siendo un Server Component (sin
`"use client"` a nivel de archivo).

### R6
El sistema DEBE incluir un skip link como primer elemento focusable
del `<body>` en `src/app/layout.tsx`, con `href="#main"`, texto
`"Skip to content"`. El skip link DEBE estar visualmente oculto por
defecto y DEBE volverse visible cuando recibe foco por teclado
(`:focus-visible`).

### R7
CUANDO el usuario navega a una ruta cuyo `pathname` coincide
exactamente con el `href` de uno de los items de `SITE_CONFIG.nav`, el
enlace correspondiente del `<SiteHeader>` DEBE renderizarse con el
atributo `aria-current="page"`. El resto de los enlaces de navegación
NO DEBEN tener ese atributo.

### R8
CUANDO el usuario navega a una sub-ruta de `/work` (por ejemplo
`/work/luminor-ad`), el enlace `"Work"` del `<SiteHeader>` DEBE
renderizarse con `aria-current="page"`. (Es decir, el active link se
calcula con coincidencia exacta para `/` y con coincidencia por
prefijo para los items cuyo `href` es distinto de `/`.)

### R9
El sistema DEBE resaltar visualmente el enlace activo (el que tiene
`aria-current="page"`) de forma distinta a los enlaces inactivos —
aplicando una clase CSS dedicada y consumiendo tokens del design
system (no colores hardcoded). El estilo activo DEBE ser perceptible
sin depender exclusivamente del color (cumple WCAG 1.4.1: usar peso de
fuente, subrayado o indicador adicional además del color).

### R10
MIENTRAS el viewport tenga ancho `>= 768px` (breakpoint `md` de
Tailwind), el `<SiteHeader>` DEBE mostrar la lista de navegación en
línea (los tres enlaces visibles a la vez) y NO DEBE renderizar el
botón hamburguesa de forma visible (puede estar en el DOM con
`md:hidden` o no estar en el DOM; la decisión la fija `design.md`).

### R11
MIENTRAS el viewport tenga ancho `< 768px`, el `<SiteHeader>` DEBE
ocultar visualmente la lista de navegación inline y DEBE mostrar un
botón hamburguesa (elemento `<button>`) con:
- `aria-label="Open navigation menu"`,
- `aria-expanded="false"` cuando el menú móvil está cerrado,
- `aria-controls` que apunta al `id` del panel de navegación móvil.

### R12
CUANDO el usuario hace click (o pulsa `Enter` / `Space`) sobre el
botón hamburguesa estando el menú cerrado, el sistema DEBE abrir el
panel de navegación móvil, cambiar el atributo `aria-expanded` del
botón a `"true"` y mover el foco del teclado a un elemento interactivo
dentro del panel (primer enlace o botón de cierre).

### R13
MIENTRAS el menú móvil está abierto, el sistema DEBE atrapar el foco
del teclado dentro del panel (focus trap): Tab desde el último
elemento del panel DEBE volver al primero, y Shift+Tab desde el
primero DEBE volver al último.

### R14
CUANDO el usuario pulsa la tecla `Escape` estando el menú móvil
abierto, el sistema DEBE cerrar el panel, cambiar el `aria-expanded`
del botón hamburguesa a `"false"` y devolver el foco del teclado al
botón hamburguesa que abrió el menú.

### R15
CUANDO el usuario hace click sobre el backdrop (área fuera del panel,
sobre el overlay semitransparente) estando el menú móvil abierto, el
sistema DEBE cerrar el panel y restaurar `aria-expanded="false"`.

### R16
CUANDO el usuario hace click sobre cualquier enlace de navegación del
panel móvil, el sistema DEBE cerrar el panel antes de (o mientras
ocurre) la transición de ruta, de forma que al cargar la nueva ruta el
botón hamburguesa muestre `aria-expanded="false"`.

### R17
El sistema DEBE incluir en el `<SiteHeader>` el elemento `<nav>` con
un atributo `aria-label="Primary"` para distinguirlo de cualquier otro
landmark de navegación que pudiera aparecer en páginas futuras.

### R18
El componente `<SiteFooter>` DEBE estructurar su contenido como un
único elemento HTML `<footer>` que actúe como landmark
`role="contentinfo"` implícito (es decir, NO DEBE estar anidado dentro
de otro landmark de tipo `<main>`, `<article>` o `<section>` en el
layout global).

### R19
CUANDO se renderiza `<SiteFooter>`, el bloque que contiene el año y el
crédito DEBE incluir el resultado de `new Date().getFullYear()`
calculado en el momento del render (no un literal hardcoded). La línea
DEBE contener tanto el año como la cadena `"Luciano Oliver"`.

### R20
El sistema DEBE marcar como Client Component (`"use client"`)
únicamente los archivos que necesitan estado o eventos del DOM
(detección de ruta vía `usePathname`, estado abierto/cerrado del menú
móvil, listeners de `keydown`/`click` para Escape y backdrop). El
resto de los componentes auxiliares (logo estático, contenedores
puramente presentacionales, `<SiteFooter>` si no requiere
interactividad) DEBEN permanecer como Server Components.

### R21
El sistema DEBE consumir el primitive `<Container>` del design system
(feature 2) para limitar el ancho del contenido tanto en
`<SiteHeader>` como en `<SiteFooter>`. La elección del `size`
(`"default"` o `"wide"`) se justifica en `design.md`. Ningún ancho
máximo DEBE declararse con `max-w-[...]` ad-hoc dentro de los
archivos de esta feature.

### R22
SI las variables de entorno o el `SITE_CONFIG` no proveen un email
válido (string no vacío) ENTONCES el `<SiteFooter>` DEBE seguir
renderizando sin lanzar, pero el bloque del email NO DEBE renderizarse
(no exponer un `mailto:` vacío). El comportamiento equivalente aplica
para handles de redes (skip silencioso si el `url` es vacío).

### R23
El sistema DEBE incluir tests en `tests/` que cubran al menos:
- **R23.a** Render del `<SiteHeader>` con `usePathname` mockeado a
  `"/work"` aplica `aria-current="page"` al enlace `"Work"` y NO a
  los demás (cubre R1, R7, R9).
- **R23.b** Render del `<SiteHeader>` con `usePathname` mockeado a
  `"/work/some-slug"` aplica `aria-current="page"` al enlace `"Work"`
  (cubre R8).
- **R23.c** Render del `<SiteFooter>` muestra el resultado de
  `new Date().getFullYear()` dentro del bloque de crédito (cubre R2,
  R19).
- **R23.d** En entorno con `matchMedia` simulando viewport `< 768px`
  (o sin estilos aplicados de tailwind, asertando sobre el DOM
  renderizado por el componente client): el `<SiteHeader>` renderiza
  un `<button>` con `aria-label="Open navigation menu"` y
  `aria-expanded="false"` por defecto (cubre R11).
- **R23.e** Click sobre el botón hamburguesa cambia su
  `aria-expanded` a `"true"` y al menos un enlace de navegación queda
  presente dentro del panel y accesible por teclado (cubre R12).
- **R23.f** Pulsar `Escape` con el menú abierto vuelve `aria-expanded`
  a `"false"` y restituye el foco al botón hamburguesa (cubre R14).
- **R23.g** El skip link aparece como primer hijo interactivo del
  `<body>` renderizado y tiene `href="#main"` y texto
  `"Skip to content"` (cubre R6).
- **R23.h** `SITE_CONFIG.nav` contiene exactamente las tres entradas
  esperadas en el orden documentado (cubre R3).

### R24
Los tests de esta feature NO DEBEN mockear `next/navigation` de forma
global (ningún `vi.mock("next/navigation", …)` con efectos colaterales
sobre otras suites). El mock de `usePathname` DEBE estar acotado al
archivo de test del componente que lo necesita y restaurarse al
finalizar.

---

## Cobertura del `acceptance` original

| Acceptance criterion (feature_list.json id 4)                                            | Requirement(s)                       |
|------------------------------------------------------------------------------------------|--------------------------------------|
| Componente `<SiteHeader>` con logo + nav (Work, About, Contact)                          | R1, R4, R21                          |
| Header colapsa a menú hamburguesa en mobile (< 768px)                                    | R10, R11, R12, R13, R14, R15, R16    |
| Active link se resalta según ruta actual                                                 | R7, R8, R9                           |
| Componente `<SiteFooter>` con: links a Instagram/Vimeo/LinkedIn, email, año dinámico, crédito | R2, R3, R4, R18, R19, R22           |
| Header y Footer integrados en `src/app/layout.tsx` (envuelven children)                  | R5, R6, R17                          |
| Tests: render con ruta '/work' resalta el link 'Work', footer muestra año actual         | R23, R24                             |
