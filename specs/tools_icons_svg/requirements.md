# Requirements — `tools_icons_svg`

> Crear 6 archivos SVG monograma (`Ae`, `Pr`, `Re`, `C4D`, `Mo`, `Au`) en
> `public/about/icons/` para las 6 herramientas listadas en
> `content/about.mdx`. Completar el frontmatter del MDX agregando `icon:`
> a Moho y Audition (actualmente sin declarar). Cada icono comparte la
> misma lengua visual que el favicon `"OV"` (#16): cuadrado de
> `viewBox="0 0 64 64"`, fondo `#0B0B0F`, texto `#FAFAFA`, tipografía
> `system-ui, sans-serif`. Construido a mano, sin dependencias nuevas,
> sin tocar `<ToolsGrid>` (ya soporta `tool.icon` vía `<img>`). Disciplina
> de IP estricta: **NO replicar** colores ni tipografía oficiales de
> Adobe (After Effects, Premiere Pro, Audition), Blackmagic Design
> (DaVinci Resolve), Maxon (Cinema 4D) ni Lost Marble (Moho).

## Convenciones léxicas (aplican a todos los requirements)

- **Tool icon** = un archivo `.svg` servido desde `public/about/icons/`,
  consumido por `<ToolsGrid>` vía `<img src={tool.icon} alt=""
  aria-hidden="true" />`. Como `public/` se sirve estático, las CSS
  custom properties del `:root` NO se resuelven dentro del SVG; los
  colores DEBEN ir como hex literal.
- **Monograma** = la abreviatura tipográfica de cada herramienta,
  pintada como `<text>` dentro de un cuadrado con esquinas redondeadas.
  Las seis abreviaturas canónicas son: `Ae` (After Effects), `Pr`
  (Premiere Pro), `Re` (DaVinci Resolve), `C4D` (Cinema 4D), `Mo`
  (Moho), `Au` (Audition). Justificación de cada elección en
  `design.md`.
- **Lengua visual del sitio** = el conjunto de decisiones tipográficas
  y cromáticas heredadas del favicon `"OV"` (`src/app/icon.svg`,
  feature #16): `viewBox="0 0 64 64"`, `<rect rx="12" fill="#0B0B0F">`
  de fondo, `<text fill="#FAFAFA" font-family="system-ui, sans-serif"
  font-weight="700">`, `<title>` como primer hijo del `<svg>`.
- **Logo oficial** = la composición visual registrada por el dueño de
  la marca correspondiente (Adobe, Blackmagic Design, Maxon, Lost
  Marble). Incluye: paleta de marca (los púrpuras de Ae/Pr, el azul-
  verde de Au, el gris de DaVinci, el magenta-rojo de Cinema 4D, el
  marrón/ocre de Moho), tipografía custom, y formas/contornos
  distintivos. Esta feature NO DEBE reproducir ninguno de estos
  elementos.

---

## Bloque A — Archivos SVG de los iconos

## R1
El sistema DEBE crear exactamente seis archivos en `public/about/icons/`,
con estos nombres y rutas exactos:
(a) `public/about/icons/after-effects.svg`,
(b) `public/about/icons/premiere.svg`,
(c) `public/about/icons/davinci.svg`,
(d) `public/about/icons/cinema4d.svg`,
(e) `public/about/icons/moho.svg`,
(f) `public/about/icons/audition.svg`.
Los nombres y rutas DEBEN coincidir con las URLs declaradas en
`content/about.mdx` (`/about/icons/<nombre>.svg`).

## R2
CADA uno de los seis archivos DEBE contener un elemento `<svg>` raíz
con el atributo `xmlns="http://www.w3.org/2000/svg"`.

## R3
CADA uno de los seis archivos DEBE declarar `viewBox="0 0 64 64"` en
el `<svg>` raíz (cuadrado, mismo módulo que el favicon `"OV"` de #16).

## R4
CADA uno de los seis archivos DEBE incluir un elemento `<title>` como
**primer hijo** del `<svg>`, con uno de estos textos exactos según el
archivo:
(a) `after-effects.svg` → `<title>After Effects</title>`,
(b) `premiere.svg` → `<title>Premiere Pro</title>`,
(c) `davinci.svg` → `<title>DaVinci Resolve</title>`,
(d) `cinema4d.svg` → `<title>Cinema 4D</title>`,
(e) `moho.svg` → `<title>Moho</title>`,
(f) `audition.svg` → `<title>Audition</title>`.

## R5
CADA uno de los seis archivos DEBE incluir un fondo cuadrado con
esquinas redondeadas equivalente a `<rect width="64" height="64"
rx="12" fill="#0B0B0F"/>`. El valor de `rx` DEBE ser `12` (mismo que el
favicon `"OV"` de #16) para preservar la paridad visual.

## R6
CADA uno de los seis archivos DEBE renderizar su monograma como un
elemento `<text>` con `fill="#FAFAFA"`, `font-family="system-ui,
sans-serif"`, y `font-weight="700"`. Los tres atributos son
obligatorios y DEBEN aparecer literalmente en el archivo (para que el
test los pueda asertar sin parsear el SVG).

## R7
El contenido literal del elemento `<text>` de cada archivo DEBE ser
exactamente uno de los siguientes según el archivo:
(a) `after-effects.svg` → `Ae`,
(b) `premiere.svg` → `Pr`,
(c) `davinci.svg` → `Re`,
(d) `cinema4d.svg` → `C4D`,
(e) `moho.svg` → `Mo`,
(f) `audition.svg` → `Au`.
NO DEBE incluirse ningún otro texto visible en el SVG (ni el nombre
largo de la herramienta, ni etiquetas adicionales).

## R8
CADA uno de los seis archivos DEBE usar **exclusivamente** los dos
hex literales `#0B0B0F` (fondo) y `#FAFAFA` (texto). NO DEBE aparecer
ningún otro valor cromático en el archivo: ni hex adicionales, ni
`rgb(...)`, ni `hsl(...)`, ni referencias `var(--*)` (las CSS custom
properties del `:root` NO se resuelven en SVG servido como asset
estático), ni gradientes, ni filtros. Esta restricción enforcea la
disciplina de IP (R20) en la dimensión cromática.

## R9
SI cualquiera de los seis archivos excede los `1024` bytes en disco
ENTONCES el sistema DEBE rechazar el cambio. El presupuesto duro de
tamaño es **≤ 1 KB** por archivo (el favicon `"OV"` pesa 338 bytes;
estos archivos deberían quedar en el mismo orden de magnitud).

---

## Bloque B — Frontmatter de `content/about.mdx`

## R10
El sistema DEBE actualizar el frontmatter de `content/about.mdx` para
que la herramienta `Moho` incluya el campo `icon:
"/about/icons/moho.svg"`. La posición del item dentro del array
`tools` DEBE preservarse (Moho continúa siendo el quinto item).

## R11
El sistema DEBE actualizar el frontmatter de `content/about.mdx` para
que la herramienta `Audition` incluya el campo `icon:
"/about/icons/audition.svg"`. La posición del item dentro del array
`tools` DEBE preservarse (Audition continúa siendo el sexto item).

## R12
El sistema NO DEBE modificar el campo `icon:` de las cuatro
herramientas que ya lo tienen declarado (`After Effects`,
`Premiere Pro`, `DaVinci Resolve`, `Cinema 4D`). Las cuatro rutas
existentes (`/about/icons/after-effects.svg`,
`/about/icons/premiere.svg`, `/about/icons/davinci.svg`,
`/about/icons/cinema4d.svg`) DEBEN permanecer exactamente como están.

## R13
El sistema NO DEBE alterar ningún otro campo del frontmatter de
`content/about.mdx` (`name`, `role`, `photo`, `photoAlt`, `summary`,
`clients`) ni el body MDX. El alcance es estrictamente el array
`tools`.

---

## Bloque C — Tests (trazabilidad)

## R14
El sistema DEBE crear un nuevo archivo `tests/tool-icons.test.ts`
(Vitest) que cargue los seis archivos SVG desde
`public/about/icons/` usando `node:fs` y `node:path` (sin mocks). El
archivo de test NO DEBE depender de `@testing-library/react` (es una
verificación de assets, no de componentes).

## R15
El sistema DEBE añadir a `tests/tool-icons.test.ts` aserciones que
verifiquen que **cada uno** de los seis archivos existe en disco
(`fs.existsSync(path) === true`). Esto enforcea R1.

## R16
El sistema DEBE añadir a `tests/tool-icons.test.ts` aserciones que
verifiquen que **cada uno** de los seis archivos contiene la
subcadena literal `<svg` y la subcadena literal
`xmlns="http://www.w3.org/2000/svg"`. Esto enforcea R2.

## R17
El sistema DEBE añadir a `tests/tool-icons.test.ts` aserciones que
verifiquen que **cada uno** de los seis archivos contiene la
subcadena literal `viewBox="0 0 64 64"`. Esto enforcea R3.

## R18
El sistema DEBE añadir a `tests/tool-icons.test.ts` aserciones que
verifiquen que **cada uno** de los seis archivos contiene un
`<title>` con el texto canónico correspondiente (`After Effects`,
`Premiere Pro`, `DaVinci Resolve`, `Cinema 4D`, `Moho`, `Audition`,
en correspondencia 1-a-1 con cada archivo). Esto enforcea R4.

## R19
El sistema DEBE añadir a `tests/tool-icons.test.ts` aserciones que
verifiquen que **cada uno** de los seis archivos contiene el
monograma literal exacto que le corresponde (`Ae`, `Pr`, `Re`, `C4D`,
`Mo`, `Au`, en correspondencia 1-a-1 con cada archivo). Esto enforcea
R7.

## R20
El sistema DEBE añadir a `tests/tool-icons.test.ts` una aserción
que verifique que **cada uno** de los seis archivos contiene el hex
literal `#0B0B0F` Y el hex literal `#FAFAFA`, y NO contiene ningún
otro patrón de color (regex prohibidos: cualquier otro `#[0-9a-fA-F]{3,6}`,
`rgb(`, `rgba(`, `hsl(`, `hsla(`, `var(--`). Esto enforcea R8 y es la
red de seguridad principal contra la replicación cromática de logos
oficiales.

## R21
El sistema DEBE añadir a `tests/tool-icons.test.ts` una aserción
que verifique que **cada uno** de los seis archivos pesa ≤ `1024`
bytes (`fs.statSync(path).size <= 1024`). Esto enforcea R9.

## R22
El sistema DEBE preservar el archivo `tests/about-content.test.ts`
sin modificaciones que rompan su semántica. Si añadir `icon:` a los
items Moho y Audition del fixture `tests/fixtures/content/about.mdx`
es necesario para mantener paridad con `content/about.mdx`, el
sistema DEBE actualizar el fixture, NO el test. El conteo de tests de
ese archivo DEBE permanecer estable.

## R23
El sistema DEBE preservar el archivo `tests/about-page.test.tsx` sin
modificar las aserciones existentes. Si el fixture
`tests/fixtures/content/about.mdx` se actualiza para incluir `icon:`
en Moho y Audition (R22), el test existente DEBE seguir pasando sin
cambios.

---

## Bloque D — Reglas duras (no-modificación / disciplina de IP)

## R24
El sistema NO DEBE modificar `src/components/about/ToolsGrid.tsx` ni
ningún otro componente bajo `src/components/`. `<ToolsGrid>` ya
renderiza `<img src={tool.icon} alt="" aria-hidden="true">` cuando el
item tiene `icon:` declarado; esa lógica es suficiente para esta
feature.

## R25
El sistema NO DEBE modificar `src/app/icon.svg` ni
`src/components/site-header/OliverVisualsLogo.tsx` (ambos consolidados
en #16). NO DEBE modificar tampoco
`src/components/site-header/SiteHeader.tsx`.

## R26
El sistema NO DEBE modificar ningún archivo en `src/lib/`
(`content.ts`, `content-schema.ts`, `site-config.ts`, `seo.ts`,
`category-filter.ts`, etc.). El esquema Zod de `tools`
(`ToolItemSchema` con `icon: z.string().optional()`) ya soporta el
campo opcional.

## R27
El sistema NO DEBE introducir ninguna dependencia nueva en
`package.json`. Los seis SVG se construyen a mano como texto literal.
En particular: NO `react-icons`, NO `@svgr/webpack`, NO librerías de
SVG dinámico.

## R28
El sistema NO DEBE modificar `next.config.ts`, `tailwind.config.ts`,
`postcss.config.mjs`, `vitest.config.ts`, ni `tsconfig.json`. Cero
configuración nueva.

## R29
El sistema NO DEBE modificar ningún archivo bajo `content/projects/`
ni ningún binario bajo `public/` (ni `og-default.png`, ni
thumbnails, ni la foto de Luciano). El único cambio en `content/` es
el frontmatter de `content/about.mdx` (R10/R11), y el único cambio
en `public/` es la creación de los seis archivos nuevos bajo
`public/about/icons/` (R1).

## R30
El sistema NO DEBE replicar el **color de marca oficial** de
ninguna de las herramientas. Específicamente, NO DEBE aparecer en
ninguno de los seis archivos: el púrpura/violeta de Adobe After
Effects o Premiere Pro, el azul-verde de Adobe Audition, el gris
oscuro corporativo de DaVinci Resolve, el magenta-rojo de Maxon
Cinema 4D, ni el marrón/ocre de Lost Marble Moho. La paleta DEBE
ceñirse estrictamente a los dos hex declarados en R8 (`#0B0B0F` y
`#FAFAFA`). Esta restricción es la dimensión cromática de la
disciplina de IP.

## R31
El sistema NO DEBE replicar la **tipografía de marca oficial** de
ninguna de las herramientas. Específicamente, NO DEBE usar fuentes
custom de Adobe (familias tipo "Adobe Clean" o derivadas), ni fuentes
custom de Blackmagic / Maxon / Lost Marble. La `font-family` DEBE ser
exactamente `system-ui, sans-serif` (R6), que es la tipografía neutra
del sistema operativo del visitante (Geist no está disponible dentro
de un SVG servido como asset estático, igual que en el favicon `"OV"`).
Esta restricción es la dimensión tipográfica de la disciplina de IP.

## R32
El sistema NO DEBE replicar las **formas, contornos o elementos
gráficos distintivos** de los logos oficiales. NO DEBE haber paths
arbitrarios (`<path d="...">`), polígonos (`<polygon>`), círculos
(`<circle>`), líneas (`<line>`), ni grupos (`<g>`) decorativos en
ninguno de los seis archivos. La estructura permitida del SVG es
exclusivamente: un `<svg>` raíz con `<title>` + `<rect>` (fondo) +
`<text>` (monograma). Cualquier elemento adicional viola la
disciplina de IP en la dimensión formal.

## R33
Los seis monogramas elegidos (`Ae`, `Pr`, `Re`, `C4D`, `Mo`, `Au`)
son abreviaturas tipográficas de uso común en la industria del
diseño multimedia. Renderizadas en tipografía sistémica neutra
(R31) sobre los colores del design system del sitio (R8), NO
constituyen reproducción de marca registrada. La justificación
caso-por-caso de cada abreviatura (especialmente `Re` para DaVinci
Resolve y `C4D` para Cinema 4D, que son los dos casos no triviales)
vive en `design.md`.

---

## Bloque E — Cierre

## R34
CUANDO termina la implementación, `./init.sh` DEBE pasar (typecheck,
lint, build, todos los tests verdes) sin warnings nuevos. El conteo
total de tests DEBE crecer respecto al baseline `225` post-#16 en un
delta esperado entre `+7` y `+10` (un único archivo nuevo
`tests/tool-icons.test.ts`, con agrupamiento vía `it.each` o
`describe.each` que produzca entre 7 y 10 `it()` o casos asertados —
la decisión exacta de agrupamiento vive en `design.md`).
