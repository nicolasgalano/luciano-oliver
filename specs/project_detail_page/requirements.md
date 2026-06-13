# project_detail_page — Requirements

> Ruta dinámica `/work/[slug]` del portfolio: una página estática por
> proyecto, generada en build vía `generateStaticParams`. Muestra el
> player embebido (sin autoplay), el bloque de metadata del proyecto
> (título, año, rol, cliente, categoría, tags), el cuerpo del proyecto
> renderizado desde el `body` MDX raw, navegación al pie con enlace al
> proyecto siguiente (cíclico) y exporta `generateMetadata` con title
> + description derivados del proyecto.
>
> **Compone sobre piezas ya existentes (NO se rehacen):**
> - `<VideoEmbed>` en `src/components/video-embed/VideoEmbed.tsx`
>   (Client Component, definido en home_page #6). Se usa con
>   `autoplay={false}` (sin loop, sin muted, con controls) — patrón de
>   detalle, no de hero/showreel.
> - `<Container>`, `<Stack>` (design_system #2).
> - `<SiteHeader>`, `<SiteFooter>`, `<main id="main">` del layout
>   global `src/app/layout.tsx` (site_navigation #4 + nav_microcopy_es
>   #14). La página se monta como `children` del layout: NO añade
>   `<main>` propio, NO añade header/footer propio.
> - `getAllProjects()` y `getProjectBySlug(slug)` en
>   `src/lib/content.ts` (content_schema #3). El loader devuelve
>   `Project` tipado, ordenado por `year` desc y `slug` asc en empate.
>   `getProjectBySlug` devuelve `null` cuando el slug no existe.
> - `CATEGORY_LABELS_ES` en `src/lib/content-schema.ts` (mapeo
>   `commercial`/`music-video`/`narrative`/`motion-graphics` → label
>   en español).
> - Política activa del portfolio: **todo microcopy visible al usuario
>   va en español natural (voseo rioplatense)** — los labels de
>   metadata ("Rol", "Cliente", "Año", "Categoría", "Etiquetas"), el
>   CTA de navegación al pie y el alt-text/aria-label se escriben en
>   español. Las rutas (`/work`, `/work/[slug]`) se mantienen en inglés
>   como paths estables.
> - Política activa de contenido (heredada de home_page #6):
>   **los 4 fixtures de producción tienen `role`, `client`, `summary`
>   y `tags` con valores placeholder `"TODO..."` / `[]` y el `body`
>   raw `"TODO — cuerpo del proyecto (proceso, herramientas, créditos)."`**.
>   La página DEBE renderizar sin romperse con esos placeholders. El
>   bloque de metadata aplica una política de "oculta la fila si el
>   valor empieza con `TODO`" (ver R12).
>
> Esta feature NO modifica `<VideoEmbed>`, NO modifica
> `src/lib/content.ts`, NO modifica el schema de contenido, NO toca
> `next.config.ts`, NO toca tokens del design_system y NO introduce
> dependencias nuevas en `package.json` (decisión documentada en
> `design.md` §"Decisión 1 — Render del body sin librería MDX").
> Su entregable es: una ruta dinámica nueva
> (`src/app/work/[slug]/page.tsx`), uno o dos componentes nuevos de
> presentación de detalle (`<ProjectDetail>` y opcionalmente helpers
> internos no exportados), fixtures de test bajo
> `tests/fixtures/content/projects/detail-*/` y un archivo de test
> `tests/project-detail-page.test.tsx`.

## User Story

Como visitante del portfolio, después de llegar al catálogo `/work` y
hacer click en una `<ProjectCard>`, quiero aterrizar en una página
dedicada al proyecto que abre con el video del proyecto a tamaño
generoso (sin autoplay, porque ya elegí venir aquí y quiero decidir
yo cuándo empieza), ver de inmediato los datos clave del proyecto
(rol, cliente, año, categoría, tags) y leer la descripción que
escribió el autor. Al pie de la página quiero un enlace claro al
siguiente proyecto del catálogo, para poder navegar como una galería
sin tener que volver al índice cada vez. Si por error pego en el
navegador una URL `/work/<slug-que-no-existe>`, quiero ver el 404
estándar del sitio, no una pantalla rota.

---

## Requirements (EARS)

### R1
El sistema DEBE exponer una ruta dinámica `/work/[slug]` cuyo archivo
de implementación viva en `src/app/work/[slug]/page.tsx`.

### R2
`src/app/work/[slug]/page.tsx` DEBE ser un Server Component (sin la
directiva `"use client"`) que consume `getProjectBySlug(slug)` de
`src/lib/content.ts` en tiempo de render del server (sin `useEffect`,
sin fetch de cliente).

### R3
El sistema DEBE exportar `generateStaticParams` desde
`src/app/work/[slug]/page.tsx`. La función DEBE devolver un array con
exactamente un objeto `{ slug: string }` por cada proyecto presente
en `getAllProjects()`. NO DEBE devolver entradas duplicadas y NO DEBE
devolver entradas para slugs inexistentes.

### R4
SI el `slug` recibido en `params` NO corresponde a ningún proyecto
de `getAllProjects()` (`getProjectBySlug(slug) === null`) ENTONCES el
sistema DEBE invocar `notFound()` de `next/navigation`, que dispara el
render de `src/app/not-found.tsx`. La página NO DEBE renderizar
contenido propio en ese caso.

### R5
CUANDO el `slug` recibido en `params` corresponde a un proyecto
existente, el sistema DEBE renderizar, dentro del layout global y en
este orden vertical:
1. Encabezado del proyecto con el título (`<h1>` con el `title` del
   proyecto).
2. Bloque de metadata (rol, cliente, año, categoría, tags) — sujeto
   al filtro de placeholders descrito en R12.
3. Player embebido (`<VideoEmbed>`) con el video del proyecto.
4. Cuerpo del proyecto renderizado desde `project.body` (ver R10).
5. Navegación al pie con el enlace al siguiente proyecto (ver R8).

### R6
El sistema DEBE renderizar el player vía el componente existente
`<VideoEmbed>` con los siguientes props derivados del proyecto:
- `provider={project.videoProvider}` (literal: `"youtube"` o
  `"vimeo"`),
- `videoId={project.videoId}`,
- `title={project.title}`,
- `thumbnail={project.thumbnail}`,
- `autoplay={false}`,
- `loop={false}`,
- `muted={false}`,
- `controls={true}` (default del componente).

El sistema NO DEBE pasar `autoplay={true}` en esta página: la página
de detalle nunca autoreproduce el video (decisión heredada del
acceptance `feature_list.json` id 8 → "no autoplay").

### R7
El sistema DEBE renderizar el `<h1>` con el `title` del proyecto
(`project.title`) tal como viene del frontmatter, sin transformación
(sin `toUpperCase`, sin truncado, sin sufijo). El `<h1>` DEBE ser
exactamente uno por documento (el layout global no incluye otro
`<h1>`, y la página NO añade un segundo).

### R8
El sistema DEBE renderizar al pie de la página un enlace de
navegación al **siguiente proyecto** del catálogo, según el orden
devuelto por `getAllProjects()` (year desc; slug asc en empate). La
navegación DEBE ser **cíclica**: el "siguiente" del último proyecto
en la lista DEBE ser el primer proyecto de la lista. El enlace DEBE
ser un `<Link>` de `next/link` con `href={"/work/<next-slug>"}` y
texto visible (microcopy en R9). El sistema NO DEBE renderizar enlace
"Anterior" / "Previous" en esta feature (el acceptance original solo
menciona Next; el alcance se mantiene mínimo).

### R9
El texto visible del enlace de R8 DEBE comunicar que se trata del
siguiente proyecto en español rioplatense. El microcopy literal del
enlace DEBE ser `"Próximo proyecto"` seguido del título del proyecto
destino en una segunda línea o renglón visualmente subordinado
(`<span>` adicional), de modo que el visitante vea ambos:
- la naturaleza del enlace ("Próximo proyecto"), y
- el nombre concreto al que apunta (`<next-project>.title`).

Adicionalmente, el enlace DEBE incluir el indicador visual `→`
(flecha unicode), siguiendo el mismo patrón de CTA-con-flecha ya
establecido por la home (`"Ver todos los trabajos →"`) y por la
página 404 (`"Volver al inicio →"`). La flecha DEBE ir marcada con
`aria-hidden="true"` para no contaminar el accessible name. El
accessible name del enlace (calculado por el navegador a partir del
texto) DEBE empezar con la cadena `"Próximo proyecto"` para que el
test pueda localizarlo por `getByRole("link", { name: /próximo
proyecto/i })`.

### R10
El sistema DEBE renderizar el cuerpo del proyecto a partir de
`project.body` (string raw del MDX, sin el frontmatter). El render
DEBE preservar la separación por párrafos: cada bloque separado por
una línea en blanco (`\n\n` o más) en `project.body` DEBE producir un
elemento `<p>` independiente en el DOM. Los espacios en blanco
extremos de cada bloque DEBEN colapsarse (trim). Los bloques cuyo
contenido tras el trim sea cadena vacía DEBEN omitirse (no se
renderiza `<p></p>`).

El render NO DEBE interpretar sintaxis MDX adicional (componentes
JSX, encabezados Markdown `#`, listas `-`, links `[..](..)`, imágenes,
code fences) en esta feature: el body se trata como texto plano
agrupado en párrafos. Cuando el usuario complete los bodies reales
con sintaxis MDX rica, se abrirá una feature de retrofit
(`mdx_rich_render` o equivalente) que introducirá una dependencia
runtime de MDX. Esta decisión y su justificación viven en `design.md`
§"Decisión 1 — Render del body sin librería MDX".

### R11
SI `project.body` (tras `trim`) está vacío (longitud cero) ENTONCES
el sistema NO DEBE renderizar el contenedor del cuerpo (el `<section>`
o `<div>` que envolvería los `<p>`). No se renderiza un bloque vacío
ni un mensaje de "sin descripción".

### R12 — Política de placeholders del bloque de metadata
El bloque de metadata del proyecto DEBE renderizar una fila (key →
value) por cada uno de los siguientes campos, EN ESTE ORDEN:

1. Rol — label visible `"Rol"`, valor `project.role`.
2. Cliente — label visible `"Cliente"`, valor `project.client`.
3. Año — label visible `"Año"`, valor `String(project.year)`.
4. Categoría — label visible `"Categoría"`, valor
   `CATEGORY_LABELS_ES[project.category]` (etiqueta ES, no el slug
   crudo).
5. Etiquetas — label visible `"Etiquetas"`, valor: las tags del
   proyecto unidas por `", "` (coma + espacio), respetando el orden
   del array.

POLÍTICA DE OCULTAMIENTO POR PLACEHOLDER:
- SI el campo string original (`project.role`, `project.client`) tras
  `trim` empieza (case-insensitive) con la cadena `"TODO"` ENTONCES
  la fila completa de ese campo NO DEBE renderizarse (ni label ni
  valor; el bloque colapsa esa entrada).
- La fila "Año" SIEMPRE se renderiza (el schema Zod garantiza que
  `year` es un número entero válido, no puede ser placeholder).
- La fila "Categoría" SIEMPRE se renderiza (el schema Zod garantiza
  que `category` es un enum válido).
- SI `project.tags.length === 0` ENTONCES la fila "Etiquetas" NO DEBE
  renderizarse.

Esta política existe para que los 4 fixtures de producción actuales
(`correccion-de-color`, `short-3d-horror-animation`,
`bismarck-sabaton-lyrics-video`, `transformers-fan-made-intro`) — que
hoy tienen `role: "TODO: confirmar"`, `client: "TODO"`, `tags: []` —
no muestren strings literales `"TODO"` al visitante. Cuando el usuario
complete los datos reales fuera de SDD, las filas reaparecerán
automáticamente sin requerir cambio de código.

### R13
El bloque de metadata DEBE marcarse semánticamente como una lista de
descripción (`<dl>` con pares `<dt>` / `<dd>`), no como una tabla ni
como párrafos sueltos. Cada `<dt>` lleva el label en español; cada
`<dd>` lleva el valor. Esto permite que lectores de pantalla
interpreten correctamente el bloque como "definiciones de metadata
del proyecto".

### R14
El sistema DEBE exportar `generateMetadata` desde
`src/app/work/[slug]/page.tsx`. La función DEBE:
- recibir el mismo `params` (`{ slug: string }`) que recibe `default
  export`,
- llamar `getProjectBySlug(params.slug)`,
- SI el proyecto NO existe (`null`), devolver un objeto `Metadata`
  vacío o `{}` (no llamar `notFound()` aquí: el default export ya lo
  hace en R4; `generateMetadata` para slug inexistente no debe
  romper el build de Next),
- SI el proyecto existe, devolver un objeto `Metadata` con:
  - `title: project.title`,
  - `description: project.summary`,
  - `openGraph: { title: project.title, description: project.summary }`
    (atributo simple, el detalle completo de OG lo cubre la feature
    #12 `seo_metadata`; en esta feature dejamos el mínimo coherente),
  - el sistema NO DEBE incluir aquí más campos (twitter, alternates,
    canonical, etc.); esos pertenecen a la feature #12.

### R15
DONDE `project.summary` empieza (case-insensitive) con la cadena
`"TODO"` (placeholder de los 4 fixtures de producción), el sistema
DEBE devolver una `description` sintética con la forma
`` `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de Luciano Oliver.` ``
en el objeto `Metadata` para que `<meta name="description">` y los
campos análogos de Open Graph / Twitter Card NUNCA queden vacíos.
Ejemplo: para `slug: "lima-2026"` con `title: "Lima 2026"` y
`category: "narrative"` →
`description: "Lima 2026 — Narrativa de Luciano Oliver."`. Cuando el
usuario complete los summaries reales, esa cadena reemplaza al
fallback sintético sin cambios de código. El `title` SIEMPRE se
setea (el `title` del frontmatter es el título real, no un
placeholder; Zod garantiza `min(1)` no vacío y todos los fixtures
actuales tienen títulos reales).

> **Actualizado en #13 (`deploy_and_lighthouse`) para cumplir
> Lighthouse SEO ≥ 95.** La versión original de R15 devolvía
> `description: undefined`, lo cual hacía que `<meta name="description">`
> estuviera ausente y Lighthouse penalizara `projectDetail.seo` con
> -8 puntos (score 92, por debajo del threshold). El fallback
> sintético garantiza que el meta-tag SIEMPRE tenga contenido sin
> exponer el literal `"TODO …"` al visitante ni a los crawlers.

### R16
El sistema DEBE envolver la página en `<Container size="default">`
(≈70rem máx) con espaciado vertical superior `mt-12 md:mt-16` (mismo
ritmo del hero del home y del `<h1>` de `/work`). Los bloques
internos (h1 + metadata + player + body + nav-pie) DEBEN usar
`<Stack direction="column">` o equivalente con gap generoso
(`gap-8` / `gap-10` / `gap-12`) para mantener el ritmo editorial del
sitio. El sistema NO DEBE usar `<Container size="wide">` (reservado
por design_system para el showreel del home) ni `<Container
size="narrow">` (reservado para mensajes tipo 404 / error).

### R17
El sistema NO DEBE introducir ningún `<main>` adicional ni un nuevo
landmark `role="main"` dentro de `src/app/work/[slug]/page.tsx` ni de
ningún componente que cree esta feature. El `<main id="main">` global
vive en `src/app/layout.tsx` y es único por documento (WCAG / HTML5).

### R18
El sistema DEBE renderizar la página `/work/[slug]` como ruta
**estática** prerenderizada (la combinación `generateStaticParams` +
`getProjectBySlug` resuelve todo en build; no se usa
`dynamic = "force-dynamic"` ni `searchParams`). En el output de
`next build`, las entradas `/work/[slug]` correspondientes a cada
fixture DEBEN aparecer marcadas como prerendered (`●` static por
parámetro, no `λ` dynamic).

### R19
El sistema DEBE incluir el archivo de test
`tests/project-detail-page.test.tsx` con, al menos, los siguientes
casos deterministas:

1. **`it("generateStaticParams returns one entry per project fixture")`**
   — apunta `LUCIANO_CONTENT_DIR` al fixture set `detail-three/`
   (ver R23); invoca `await generateStaticParams()` (importado desde
   `@/app/work/[slug]/page`); assertea que el array devuelto tiene
   longitud 3 y contiene exactamente los slugs esperados del fixture
   set (orden no importa para esta aserción; usar
   `expect.arrayContaining` o ordenar antes de comparar).
   Cubre: **R3**.

2. **`it("renders the title and the video embed when slug is valid")`**
   — apunta `LUCIANO_CONTENT_DIR` a `detail-three/`; renderiza
   `await ProjectDetailPage({ params: Promise.resolve({ slug:
   "delta-2025" }) })` (default export de la página, llamado como
   función async con los params que recibe en runtime); assertea:
   - el `<h1>` tiene `textContent === "Delta 2025"`,
   - existe un `<iframe>` en el documento con `src` que contiene el
     `videoId` del fixture (`abcdefghij1`),
   - existe un `<Link>` "Próximo proyecto" con `href` apuntando al
     siguiente slug en orden cíclico (`echo-2024`).
   Cubre: **R5, R6, R7, R8, R9**.

3. **`it("invokes notFound when the slug does not exist")`**
   — apunta `LUCIANO_CONTENT_DIR` a `detail-three/`; mockea
   `next/navigation` con `vi.mock("next/navigation", ...)` para
   capturar la llamada a `notFound` (ver `design.md` §"Mock de
   notFound"); invoca `ProjectDetailPage({ params: Promise.resolve({
   slug: "does-not-exist" }) })`; assertea que `notFound` fue
   llamado exactamente una vez.
   Cubre: **R4**.

Los tres casos anteriores son los pedidos textualmente por el
acceptance `feature_list.json` id 8. R19 los exige; R20 añade
aserciones adicionales obligatorias para cubrir R10, R12, R14, R15.

### R20
El sistema DEBE incluir, en el mismo archivo
`tests/project-detail-page.test.tsx`, los siguientes casos
deterministas adicionales:

4. **`it("renders metadata rows for fields that are not TODO placeholders")`**
   — fixture set `detail-three/` (cuyos fixtures tienen
   `role: "Editor"`, `client: "Test"`, `tags: ["test"]` — no
   placeholders); renderiza la página para `slug: "delta-2025"`;
   assertea:
   - el documento contiene los labels visibles `"Rol"`, `"Cliente"`,
     `"Año"`, `"Categoría"`, `"Etiquetas"`,
   - el documento contiene los valores `"Editor"`, `"Test"`,
     `"2025"`, `"Publicidad"` (mapeo ES de `commercial`), `"test"`.
   Cubre: **R12 rama "valores reales", R13**.

5. **`it("hides metadata rows whose value starts with TODO")`** —
   apunta a un fixture set `detail-todo/` (un único fixture con
   `role: "TODO: confirmar"`, `client: "TODO"`, `tags: []`); renderiza
   la página para ese slug; assertea:
   - el documento NO contiene el label `"Rol"`,
   - el documento NO contiene el label `"Cliente"`,
   - el documento NO contiene el label `"Etiquetas"`,
   - el documento SÍ contiene los labels `"Año"` y `"Categoría"`.
   Cubre: **R12 rama placeholders**.

6. **`it("renders the body as paragraphs split by blank lines")`** —
   fixture set `detail-three/`; renderiza la página para `slug:
   "delta-2025"` cuyo body contiene dos párrafos separados por
   `\n\n`; assertea que el container contiene exactamente dos
   `<p>` con los textos esperados y que el orden de los párrafos en
   el DOM corresponde al orden en el `body` original.
   Cubre: **R10**.

7. **`it("cyclically links the last project to the first")`** —
   fixture set `detail-three/`; renderiza la página para `slug:
   "foxtrot-2023"` (último en orden year desc); assertea que el
   `<Link>` "Próximo proyecto" tiene `href="/work/delta-2025"` (el
   primero del catálogo, ciclo).
   Cubre: **R8 invariante cíclico**.

8. **`it("generateMetadata returns title and description from the project")`**
   — fixture set `detail-three/`; invoca
   `await generateMetadata({ params: Promise.resolve({ slug:
   "delta-2025" }) })`; assertea:
   - `result.title === "Delta 2025"`,
   - `result.description === "Delta fixture for detail page."`
     (summary literal del fixture, ver R23).
   Cubre: **R14**.

9. **`it("generateMetadata returns synthetic description fallback when summary starts with TODO")`**
   — fixture set `detail-todo/`; invoca
   `await generateMetadata({ params: Promise.resolve({ slug:
   "lima-2026" }) })` (el único slug del fixture, ver R23); assertea:
   - `result.title === "Lima 2026"` (el title es real, no TODO),
   - `result.description === "Lima 2026 — Narrativa de Luciano Oliver."`
     (fallback sintético construido como `` `${title} — ${CATEGORY_LABELS_ES[category]} de Luciano Oliver.` ``).
   Cubre: **R15**. *Actualizado en #13 (`deploy_and_lighthouse`): la
   versión original esperaba `result.description === undefined`.*

10. **`it("generateMetadata returns empty metadata when slug does not exist")`**
    — fixture set `detail-three/`; invoca
    `await generateMetadata({ params: Promise.resolve({ slug:
    "does-not-exist" }) })`; assertea: `result.title === undefined`
    y `result.description === undefined` (o equivalentemente el
    objeto está vacío). El test NO DEBE invocar `notFound` desde
    `generateMetadata`.
    Cubre: **R14 rama "slug inexistente"**.

### R21
El sistema DEBE etiquetar:
- el `<h1>` del título con un `data-testid="project-detail-title"`
  para que los tests puedan localizarlo de forma estable,
- el wrapper del bloque metadata (el `<dl>`) con
  `data-testid="project-detail-metadata"`,
- el wrapper del cuerpo (el `<section>` o `<div>` que contiene los
  `<p>` del body) con `data-testid="project-detail-body"`,
- el `<Link>` del CTA de navegación al pie con
  `data-testid="project-detail-next-link"`.

NO se introduce ningún otro `data-testid` en esta feature.

### R22
El sistema DEBE exponer el bloque "encabezado + metadata + player +
body + nav-pie" como un componente reutilizable `<ProjectDetail>` en
`src/components/project-detail/ProjectDetail.tsx`. El componente
DEBE:
- ser un Server Component (sin `"use client"`),
- aceptar la prop `project: Project`,
- aceptar la prop `nextProject: Project` (el siguiente en el orden
  cíclico, ya resuelto por el caller),
- encapsular todo el render del detalle (h1 + dl + VideoEmbed + body +
  nav-pie),
- NO leer del filesystem ni invocar `getAllProjects()` /
  `getProjectBySlug()` por sí mismo (el resolver vive en `page.tsx`).

`src/app/work/[slug]/page.tsx` se limita a: leer `params.slug`,
invocar `getAllProjects()` una sola vez, encontrar el índice del
proyecto actual, calcular el siguiente cíclico, y pasar ambos como
props a `<ProjectDetail>`. Si el proyecto actual no existe, llamar
`notFound()` antes de renderizar.

### R23
El sistema DEBE crear los siguientes fixture sets bajo
`tests/fixtures/content/projects/`:

- **`detail-three/`** con exactamente **3 archivos `.mdx`** válidos
  según `ProjectFrontmatterSchema`, con metadata real (NO placeholders
  TODO), años distintos para forzar un orden determinista, y un body
  multi-párrafo en al menos un fixture para verificar R10:

  | Archivo               | slug           | year | category          | featured |
  |-----------------------|----------------|------|-------------------|----------|
  | `delta-2025.mdx`      | `delta-2025`   | 2025 | `commercial`      | true     |
  | `echo-2024.mdx`       | `echo-2024`    | 2024 | `music-video`     | false    |
  | `foxtrot-2023.mdx`    | `foxtrot-2023` | 2023 | `motion-graphics` | false    |

  Para los tres: `title: "<Slug Capitalizado>"` (`"Delta 2025"`,
  etc.), `role: "Editor"`, `client: "Test"`,
  `videoProvider: "youtube"`, `videoId: "abcdefghij<N>"` (mismo
  patrón usado en `work-three/`), `thumbnail: "/thumbnails/<slug>.jpg"`,
  `tags: ["test"]`, `summary: "<Slug> fixture for detail page."`.

  Body de `delta-2025.mdx` (multi-párrafo para R10):
  ```
  Primer párrafo del proyecto Delta.

  Segundo párrafo del proyecto Delta.
  ```

  Body de `echo-2024.mdx` y `foxtrot-2023.mdx`: una sola línea
  `"Body."`.

- **`detail-todo/`** con **un único archivo `.mdx`** que reproduce
  el patrón actual de los fixtures de producción (placeholders TODO):

  | Archivo         | slug        | year | category | featured |
  |-----------------|-------------|------|----------|----------|
  | `lima-2026.mdx` | `lima-2026` | 2026 | `narrative` | false   |

  Campos: `title: "Lima 2026"`, `role: "TODO: confirmar"`,
  `client: "TODO"`, `videoProvider: "youtube"`,
  `videoId: "abcdefghij9"`, `thumbnail: "/thumbnails/lima.jpg"`,
  `tags: []`, `summary: "TODO — resumen breve del proyecto."`, body
  `"TODO — cuerpo del proyecto (proceso, herramientas, créditos)."`.

  Este fixture set tiene un solo proyecto a propósito: ejercita el
  caso "el next cíclico apunta al mismo proyecto" (lista de
  longitud 1), que es un edge case válido pero NO es testeado
  explícitamente en R19/R20 (la regla cíclica para n=1 es trivial:
  el next es el mismo). Documentamos el comportamiento en
  `design.md`; el test 9 de R20 lo usa para `generateMetadata`
  solamente.

### R24
El microcopy literal visible al usuario en esta feature DEBE ser
exactamente:
- Labels del bloque metadata: `"Rol"`, `"Cliente"`, `"Año"`,
  `"Categoría"`, `"Etiquetas"` (con tilde, mayúscula inicial, sin
  dos puntos al final — los dos puntos los provee el estilo CSS o
  son parte del `<dt>` semántico, no del texto).
- CTA de navegación al pie: el texto principal `"Próximo proyecto"`
  (visible) seguido del título del proyecto destino y de la flecha
  `→` (la flecha con `aria-hidden="true"`).
- Cualquier `aria-label` adicional que añada el implementer DEBE
  estar en español rioplatense (ej.: `aria-label="Reproducir <título>"`
  ya provisto por `<VideoEmbed>` desde home_page).

NO DEBEN aparecer strings en inglés visibles al usuario en esta
página (excepción: la URL `/work/<slug>` no es microcopy, es un
path estable; los slugs internos como `correccion-de-color` tampoco
son microcopy).

### R25
`./init.sh` DEBE PASAR tras la implementación: typecheck cero
errores, lint cero warnings, todos los tests verdes (incluido el
nuevo `tests/project-detail-page.test.tsx` con los 10 `it(...)` de
R19+R20), `npm run build` sin errores ni warnings y las rutas
`/work/<slug>` prerenderizándose como rutas estáticas (una entrada
prerendered por cada fixture de producción presente en
`content/projects/`).

### R26
El sistema NO DEBE introducir filtros, paginación, ordenamiento
client-side, sharing buttons, comentarios, breadcrumbs adicionales,
ni componentes interactivos no estrictamente requeridos por esta
feature. Cualquier `"use client"` agregado en `src/app/work/[slug]/`
o en `src/components/project-detail/` es una violación del contrato.
El único Client Component que esta página monta es `<VideoEmbed>`
(que ya existe desde home_page #6).

### R27
SI `LUCIANO_CONTENT_DIR` apunta a un directorio cuyos `.mdx` violan
`ProjectFrontmatterSchema` ENTONCES los tests NO DEBEN cargar (Zod
aborta en `getAllProjects`). Por consiguiente, los fixtures creados
para esta feature (`detail-three/`, `detail-todo/`) DEBEN pasar
`ProjectFrontmatterSchema`.

### R28
El sistema NO DEBE modificar `content/projects/*.mdx` (los 4
fixtures de producción). Si la página rompe contra el contenido
actual (placeholders TODO), la corrección DEBE hacerse en el código
de la página (política R12 + R15), no en el contenido. Cualquier
cambio en `content/projects/` durante esta feature es una violación
del contrato.

### R29
El sistema NO DEBE introducir dependencias nuevas en `package.json`
en esta feature. En particular, NO DEBE instalar `next-mdx-remote`,
`@next/mdx`, `mdx-bundler`, `react-markdown`, `remark*`, `rehype*`
ni ningún paquete relacionado con render de MDX/Markdown. La
decisión y su alternativa descartada (instalar `next-mdx-remote/rsc`)
viven en `design.md` §"Decisión 1 — Render del body sin librería
MDX". El render del body se hace con `split(/\n{2,}/)` + map a
`<p>` (R10).

### R30
La página `/work/[slug]` DEBE preservar la navegabilidad por teclado
del sitio: el foco DEBE poder entrar y salir del `<VideoEmbed>`
(el iframe es focusable por default del browser), del bloque
metadata (el `<dl>` no es focusable por default — eso es esperado), y
del `<Link>` "Próximo proyecto" del pie (focusable como cualquier
`<a>`). El sistema NO DEBE introducir `tabindex` manual ni
`outline: none` en ningún elemento de la página. El focus-visible
ring global del design_system aplica automáticamente. Esta feature
verifica este invariante vía smoke test manual (T-final en
`tasks.md`); no introduce nuevo estilo.

---

## Cobertura del `acceptance` original (feature_list.json id 8)

El `acceptance` original de la feature 8 contiene seis criterios.
Dos tocan estructura de ruta (`generateStaticParams`, `notFound`),
uno toca el render visible (player + metadata + descripción), uno
toca la navegación cíclica, uno toca metadata SEO y uno toca tests.
La tabla mapea cada uno al(los) `R<n>` que lo cubre(n).

| Acceptance criterion (feature_list.json id 8)                                                                              | Requirement(s)                       |
|----------------------------------------------------------------------------------------------------------------------------|--------------------------------------|
| `generateStaticParams` genera una página estática por proyecto                                                             | R3, R18, R19 (caso 1)                |
| Muestra: `<VideoEmbed>` (no autoplay), título, rol, cliente, año, tags, descripción MDX renderizada                        | R5, R6, R7, R10, R12, R13            |
| Si slug no existe → `notFound()` de Next (renderiza 404)                                                                   | R4, R19 (caso 3)                     |
| Navegación al pie: enlace 'Next →' al siguiente proyecto por orden (cíclico)                                               | R8, R9, R20 (caso 7)                 |
| Metadata Next.js (`generateMetadata`) usa título y summary del proyecto                                                    | R14, R15, R20 (casos 8, 9, 10)       |
| Tests: getStaticParams devuelve un param por fixture; render con slug válido muestra título y embed; slug inexistente dispara notFound | R19 (casos 1, 2, 3)              |
| Política transversal: microcopy ES voseo rioplatense                                                                       | R9, R12, R24                         |
| Política transversal: no `<main>` extra                                                                                    | R17                                  |
| Política transversal: sin filtros / sin interactividad ad-hoc                                                              | R26                                  |
| Política transversal: render robusto contra fixtures con placeholders TODO (deuda de contenido documentada en current.md) | R12, R15, R28                        |
| Política transversal: no agregar dependencias                                                                              | R29                                  |
| Reutilización de componentes existentes (`<VideoEmbed>`, `<Container>`, `<Stack>`, `getAllProjects`, `getProjectBySlug`)   | R2, R6, R16, R22                     |
| Encapsulamiento del bloque detalle en `<ProjectDetail>`                                                                    | R22                                  |
| Fixtures de test con cobertura de ambos estados (real + placeholder TODO)                                                  | R23, R27                             |
| `./init.sh` PASS                                                                                                            | R25                                  |

---

## Notas para implementer y reviewer

- **No tocar `<VideoEmbed>`.** Esta feature establece *consumo* del
  componente con `autoplay={false}`. Si el implementer descubre que
  algún prop necesario para la página de detalle no existe en el
  contrato actual del componente (ej.: no acepta `thumbnail`, o no
  soporta `controls={true}`), escala a `blocked` con razón en
  `progress/impl_project_detail_page.md`; no hace el cambio dentro
  de esta feature. El contrato actual de `<VideoEmbed>` (revisado
  en design) ya soporta los props necesarios.

- **No tocar `content/projects/`.** Los 4 fixtures de producción
  tienen placeholders `"TODO..."` deliberadamente (deuda de contenido
  documentada en `progress/current.md`). La página DEBE renderizar
  esos placeholders aplicando la política R12+R15 (ocultar filas
  cuyos valores empiezan con `TODO`; omitir `description` cuando el
  summary empieza con `TODO`). Si el implementer "completa" los
  fixtures, el reviewer rechaza la PR.

- **"Next →" del acceptance original.** El criterio original está
  escrito en inglés ("Next →") porque proviene del feature_list.json
  inicial, redactado antes del retrofit #14 `nav_microcopy_es`. La
  interpretación oficial (R9) es: el microcopy visible va en español
  rioplatense (`"Próximo proyecto"`), con la flecha unicode `→`
  manteniendo el patrón de CTA-con-flecha ya establecido en
  `Ver todos los trabajos →` (home) y `Volver al inicio →` (404).
  La palabra "Next" en inglés NO aparece en la UI.

- **"Descripción MDX renderizada" del acceptance original.** El
  criterio original menciona "MDX renderizada" porque el contrato
  del schema (content_schema #3) define el body como MDX. La
  interpretación oficial (R10 + R29) es: en esta feature el body se
  renderiza como párrafos separados por línea en blanco, sin
  interpretación de sintaxis MDX rica (no `#` headings, no listas,
  no componentes JSX). Justificación completa en `design.md`
  §"Decisión 1". Cuando el usuario reemplace los bodies placeholder
  por MDX real con sintaxis rica, se abrirá una feature de retrofit
  que instala `next-mdx-remote/rsc` (o equivalente) — esa decisión
  pertenece a esa feature futura, no a esta. Si el reviewer rechaza
  esta decisión, el spec_author la replantea (no el implementer).

- **`<ProjectDetail>` se podría reutilizar** en una eventual
  feature de "previa" del proyecto (modal, embed en otra página),
  pero ese caso no existe hoy. La feature establece el contrato
  server-only (`project: Project`, `nextProject: Project`); no
  anticipa otros consumidores.

- **Fixtures de test, no de producción.** Esta feature NO toca
  `content/projects/` (R28). Crea fixtures de test independientes
  en `tests/fixtures/content/projects/detail-three/` y
  `tests/fixtures/content/projects/detail-todo/`. El smoke test
  manual de T-final sí usa los fixtures reales (al abrir
  `http://localhost:3000/work/correccion-de-color`, etc.) para
  verificar el comportamiento contra el contenido real con
  placeholders TODO.

- **Edge case: catálogo con un solo proyecto.** Si en algún
  momento `content/projects/` tiene un único `.mdx`, la
  navegación cíclica resuelve "next === self": el enlace
  "Próximo proyecto" apunta al mismo slug. No es un bug; es el
  comportamiento esperado de un ciclo de longitud 1. La feature
  no añade UI especial para este caso (no oculta el link, no
  muestra mensaje "no hay más proyectos") porque es transitorio y
  raro. Si se vuelve permanente, se abre una feature de UX para
  ocultar el link cuando `projects.length <= 1`. El fixture
  `detail-todo/` (un solo proyecto) ejercita esta condición sin
  testearla explícitamente.
