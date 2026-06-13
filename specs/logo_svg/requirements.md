# Requirements — `logo_svg`

> Reemplazar el favicon actual (`src/app/icon.svg` con monograma `"LO"`
> heredado de #13) por un nuevo monograma `"OV"` para la marca
> "Oliver Visuals" (definida en #15). Agregar el mismo monograma al
> `<SiteHeader>` como mark a la izquierda del wordmark `"Oliver Visuals"`,
> dentro del mismo `<Link>` a `/`. Diseño minimalista, original (no replica
> logos de terceros), construido a mano sin dependencias nuevas. **NO** se
> reemplaza la OG image (`public/og-default.png`) — eso queda fuera de
> scope.

## Convenciones léxicas (aplican a todos los requirements)

- **Monograma** = la composición visual de las dos letras `O` y `V`
  yuxtapuestas, en ese orden de lectura, dentro de un cuadrado con esquinas
  redondeadas. Es lo que se renderiza tanto en el favicon servido
  (`src/app/icon.svg`) como en el componente JSX inline
  (`<OliverVisualsLogo>`) del header.
- **Favicon servido** = `src/app/icon.svg`. Next 15 lo expone en `/icon.svg`
  como asset estándalone. Como CSS custom properties del root NO se
  resuelven en un SVG servido como asset, este archivo DEBE usar hex
  literal en lugar de `var(--color-*)` (ver R6).
- **Componente JSX inline** = `<OliverVisualsLogo>` en
  `src/components/site-header/OliverVisualsLogo.tsx`. Devuelve un `<svg>`
  React. También usa hex literal (no `var(--color-*)`) para mantener
  paridad visual con el favicon (ver R12).
- **Wordmark** = el texto visible `"Oliver Visuals"` que ya existe en el
  header desde #15 (R21 de `rebrand_oliver_visuals`).
- **Colores** = los dos hex literales `#0B0B0F` (fondo) y `#FAFAFA`
  (trazo/letras). Son los mismos que usa el favicon `"LO"` actual y
  representan los tokens `--color-bg` y `--color-text` del design system en
  su forma compilada para uso fuera de CSS.

---

## Bloque A — Archivo SVG del favicon (`src/app/icon.svg`)

## R1
El sistema DEBE mantener el archivo en la ruta exacta
`src/app/icon.svg` (Next 15 lo sirve automáticamente como `/icon.svg`).
La ruta NO DEBE cambiar.

## R2
El sistema DEBE escribir un `<svg>` con el atributo
`xmlns="http://www.w3.org/2000/svg"` en `src/app/icon.svg`.

## R3
El sistema DEBE declarar el atributo `viewBox="0 0 64 64"` en el `<svg>`
de `src/app/icon.svg` (cuadrado, múltiplo de 16 para encajar limpio en
los tamaños típicos de favicon: 16, 32, 48, 64).

## R4
El sistema DEBE incluir un elemento `<title>Oliver Visuals</title>` como
primer hijo del `<svg>` en `src/app/icon.svg` (accesible name para
lectores de pantalla cuando el SVG se embebe en HTML).

## R5
El sistema DEBE renderizar el monograma `"OV"` dentro del `<svg>` de
`src/app/icon.svg` de forma que el texto literal `OV` esté presente en
el cuerpo del archivo (sea como contenido de un elemento `<text>` o como
atributo accesible). Esto garantiza que el test pueda asertarlo sin
depender de heurísticas de path.

## R6
El sistema DEBE usar exclusivamente los dos hex literales `#0B0B0F`
(fondo) y `#FAFAFA` (letras) en `src/app/icon.svg`. El archivo NO DEBE
contener ninguna referencia `var(--*)` (las CSS custom properties del
`:root` NO se resuelven en un SVG servido como asset estándalone).

## R7
El sistema DEBE renderizar un fondo cuadrado con esquinas redondeadas en
`src/app/icon.svg`, equivalente a `<rect width="64" height="64" rx="12"
fill="#0B0B0F"/>` (`rx` puede variar entre 10 y 14 si la decisión de
diseño lo justifica, pero DEBE estar entre esos valores para preservar
la estética del favicon `"LO"` actual).

## R8
SI el archivo `src/app/icon.svg` excede los `2048` bytes en disco
ENTONCES el sistema DEBE rechazar el cambio. El presupuesto duro de
tamaño es **< 2 KB** (2048 bytes). El `"LO"` previo pesaba 306 bytes;
la nueva versión DEBE quedar en el mismo orden de magnitud.

---

## Bloque B — Componente JSX inline (`<OliverVisualsLogo>`)

## R9
El sistema DEBE crear un nuevo componente Server (sin `"use client"`) en
`src/components/site-header/OliverVisualsLogo.tsx`. El export DEBE ser
nombrado (`export function OliverVisualsLogo`), sin `default`.

## R10
El componente `<OliverVisualsLogo>` DEBE aceptar props opcionales
tipadas como
`type OliverVisualsLogoProps = { className?: string; size?: number }`
declaradas encima del componente. NO DEBE aceptar otras props.

## R11
CUANDO `<OliverVisualsLogo>` se renderiza sin `size`, el `<svg>`
devuelto DEBE tener `width="32"` y `height="32"`. CUANDO se renderiza
con `size={n}`, el `<svg>` DEBE tener `width={n}` y `height={n}`.

## R12
El componente `<OliverVisualsLogo>` DEBE renderizar exactamente el mismo
monograma visual que `src/app/icon.svg`: mismo `viewBox="0 0 64 64"`,
mismas dos letras `OV`, mismos hex literales `#0B0B0F` y `#FAFAFA`, y
mismo `rx` en el rect de fondo. La paridad visual entre favicon servido
y JSX inline es una invariante de la feature.

## R13
El `<svg>` devuelto por `<OliverVisualsLogo>` DEBE incluir
`aria-hidden="true"`. El accesible name del logo en el header lo provee
el `aria-label` del `<Link>` padre (preservado de #15 R22) más el
wordmark visible `"Oliver Visuals"` adyacente. El logo dentro del header
es por tanto decorativo desde la perspectiva de accesibilidad.

## R14
El `<svg>` devuelto por `<OliverVisualsLogo>` DEBE incluir un
`<title>Oliver Visuals</title>` como primer hijo (mismo patrón que R4
del favicon). Esto mantiene paridad estructural y provee fallback de
nombre accesible si en el futuro el componente se usa fuera de un
contexto con `aria-label` externo.

---

## Bloque C — Integración en `<SiteHeader>`

## R15
CUANDO se renderiza `<SiteHeader>`, el sistema DEBE incluir un único
`<Link>` hacia `/` que contenga, en este orden de lectura: el componente
`<OliverVisualsLogo>` y a su derecha el texto visible
`"Oliver Visuals"` (derivado de `SITE_CONFIG.name`). El conjunto DEBE
seguir siendo un único `<Link>` (no dos links adyacentes).

## R16
El `<Link>` hacia `/` del `<SiteHeader>` DEBE preservar el `aria-label`
heredado de #15 R22 (debe contener la subcadena `"Oliver Visuals"`). El
texto visible `"Oliver Visuals"` del wordmark DEBE seguir presente
(`R21` de #15 sigue vigente; este rebrand NO reemplaza el wordmark por
el logo, lo añade al lado).

## R17
El componente `<OliverVisualsLogo>` invocado dentro de `<SiteHeader>`
DEBE renderizarse a un tamaño visible aproximado de 32×32 px en
desktop. La implementación DEBE usar `size={32}` o equivalente
(`width`/`height` en el `<svg>`); NO DEBE usar `style={{ width: ... }}`
inline.

## R18
El `<Link>` del header que envuelve logo + wordmark DEBE usar clases
Tailwind que produzcan una caja flex horizontal con un gap horizontal no
nulo entre logo y wordmark (`flex items-center gap-2` o
`gap-3`/`gap-4`; la elección concreta vive en `design.md`). NO DEBE
introducirse spacing vía `style={{}}` inline.

## R19
El sistema NO DEBE introducir ninguna dependencia nueva en
`package.json` como parte de esta feature. El SVG se construye a mano
(JSX y archivo `.svg` literal). En particular: NO `react-icons`, NO
`@svgr/webpack`, NO librerías de iconos.

## R20
El sistema NO DEBE usar `<Image>` de `next/image` ni `<img>` HTML para
renderizar el logo dentro del header. El render DEBE ser SVG inline
(componente JSX `<OliverVisualsLogo>`). Justificación en `design.md`.

---

## Bloque D — Tests (trazabilidad)

## R21
El sistema DEBE preservar el archivo `tests/favicon.test.ts` con
aserciones equivalentes (o más estrictas) a las actuales: el archivo
existe, contiene `<svg`, contiene `xmlns="http://www.w3.org/2000/svg"`,
pesa ≤ 4096 bytes en disco (el test heredado de #13 usa este threshold
laxo; lo dejamos como red de seguridad). El presupuesto duro de R8
(< 2048 bytes) se enforcea con una aserción adicional según R22.

## R22
El sistema DEBE añadir a `tests/favicon.test.ts` una aserción de tamaño
duro: `statSync(FAVICON_PATH).size` DEBE ser ≤ `2048`. Esta aserción
es independiente del test laxo heredado de R21 y enforcea R8.

## R23
El sistema DEBE añadir a `tests/favicon.test.ts` una aserción que el
contenido del archivo incluye el atributo `viewBox="0 0 64 64"` (enforcea
R3).

## R24
El sistema DEBE añadir a `tests/favicon.test.ts` una aserción que el
contenido del archivo incluye la subcadena literal
`<title>Oliver Visuals</title>` (enforcea R4).

## R25
El sistema DEBE añadir a `tests/favicon.test.ts` una aserción que el
contenido del archivo incluye la subcadena literal `OV` (enforcea R5).

## R26
El sistema DEBE añadir a `tests/site-header.test.tsx` una aserción que
verifique que el header renderiza un elemento con `role="img"` o un
`<svg>` cuyo `aria-hidden="true"` (R13) Y que ese elemento es descendiente
del `<Link>` hacia `/` (R15). El selector permitido es
`screen.getByRole("banner").querySelector('a[href="/"] svg')` o
equivalente. La aserción NO DEBE acoplarse a un `data-testid` arbitrario
si puede expresarse vía roles/atributos accesibles.

## R27
El sistema DEBE añadir a `tests/site-header.test.tsx` una aserción que
el `<Link>` hacia `/` del header sigue mostrando el wordmark
`"Oliver Visuals"` (el texto visible NO se elimina al introducir el
logo). Esta aserción enforcea R16 y preserva la invariante de #15 R21.

## R28
El sistema DEBE crear un nuevo archivo
`tests/oliver-visuals-logo.test.tsx` con al menos tres aserciones
independientes sobre `<OliverVisualsLogo>`:
(a) renderiza un `<svg>` con `viewBox="0 0 64 64"` (R12).
(b) el `<svg>` contiene un descendiente `<title>` con texto
    `"Oliver Visuals"` (R14).
(c) renderiza el contenido `OV` en algún hijo del `<svg>` (R5/R12).

## R29
El sistema DEBE añadir a `tests/oliver-visuals-logo.test.tsx` una
aserción que con `<OliverVisualsLogo />` (sin prop `size`) el `<svg>`
tiene `width="32"` y `height="32"`, y con `<OliverVisualsLogo size={48}
/>` tiene `width="48"` y `height="48"` (enforcea R11).

## R30
El sistema DEBE añadir a `tests/oliver-visuals-logo.test.tsx` una
aserción que el `<svg>` tiene `aria-hidden="true"` (enforcea R13).

---

## Bloque E — Reglas duras (negativos / no-modificación)

## R31
El sistema NO DEBE modificar ningún archivo en `content/` (todo el
contenido editable del sitio queda intacto).

## R32
El sistema NO DEBE modificar ningún archivo en `public/about/icons/`
(scope de #17 `tools_icons_svg`).

## R33
El sistema NO DEBE modificar el binario `public/og-default.png` ni
ningún PNG/JPG de `public/`. El rebrand de la OG image está fuera de
scope; queda como deuda explícita para una feature opcional futura.

## R34
El sistema NO DEBE modificar `src/lib/site-config.ts`, `src/lib/seo.ts`,
ni ningún módulo en `src/lib/content*`. Los valores semánticos de
identidad (`name`, `founderName`, `role`, `email`, etc.) ya están
consolidados desde #15 y son la fuente de verdad. El aria-label del
`<Link>` del header se preserva tal como quedó en #15 R22.

## R35
El sistema NO DEBE modificar `next.config.ts`, `tailwind.config.ts`,
`postcss.config.mjs`, ni `package.json` / `package-lock.json`. Cero
dependencias nuevas, cero configuración nueva (refuerza R19).

## R36
El sistema NO DEBE replicar logos ni elementos visuales distintivos de
marcas existentes (incluyendo, pero no limitado a, logos de otras
agencias o estudios homónimos). El monograma `"OV"` es una construcción
geométrica original derivada exclusivamente de:
(a) las dos letras del nombre comercial `Oliver Visuals`,
(b) tipografía propia del sitio (Geist / sans-serif del sistema como
    fallback, o paths derivados manualmente),
(c) los dos colores ya en uso en el favicon `"LO"` previo.
NO DEBE incorporarse ninguna marca de terceros.

## R37
CUANDO termina la implementación, `./init.sh` DEBE pasar (typecheck,
lint, build, todos los tests verdes) sin warnings nuevos. El conteo
total de tests DEBE crecer respecto al baseline `214` post-#15 en un
delta esperado entre `+3` y `+6` (favicon ampliado: +4 aserciones
nuevas pueden ir como `it()` separados o agruparse; header ampliado: +2
aserciones; nuevo `oliver-visuals-logo.test.tsx`: +3 a +5 `it()`). El
`design.md` documenta la decisión exacta de agrupamiento.
