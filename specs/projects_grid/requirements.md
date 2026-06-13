# projects_grid — Requirements

> Página `/work` del portfolio: grid responsive con TODOS los proyectos
> devueltos por `getAllProjects()` (sin filtro `featured`), una
> `<ProjectCard>` por proyecto, estado vacío explícito cuando no hay
> contenido. Es la primera ruta del segmento `/work/*`; la feature #8
> (`project_detail_page`) consume después el slug que esta página
> enlaza.
>
> **Compone sobre piezas ya existentes (NO se rehacen):**
> - `<ProjectCard>` en `src/components/project-card/ProjectCard.tsx`
>   (definido por home_page #6, ya consumido en `/`).
> - `<Container>` y `<Stack>` en `src/components/` (design_system #2).
> - `getAllProjects()` en `src/lib/content.ts` (content_schema #3) que
>   devuelve los proyectos ordenados por `year` desc y `slug` asc en
>   empate.
> - Mapeo `CATEGORY_LABELS_ES` en `src/lib/content-schema.ts` para que
>   `<ProjectCard>` ya muestre la categoría en español.
> - Política activa del portfolio: **todo microcopy visible al usuario
>   va en español natural (voseo rioplatense)** — el encabezado de la
>   página y el estado vacío se escriben en español, las URLs (`/work`,
>   `/work/[slug]`) se mantienen en inglés como rutas estables.
>
> Esta feature NO modifica `<ProjectCard>`, NO modifica
> `src/lib/content.ts`, NO toca `next.config.ts`, NO toca tokens del
> design_system y NO introduce dependencias. Su entregable es: una
> ruta nueva (`src/app/work/page.tsx`), un componente nuevo de
> presentación (`<ProjectsGrid>`), opcionalmente un componente nuevo
> auxiliar de estado vacío, y tres tests.

## User Story

Como visitante del portfolio, después de ver la home y hacer click en
"Ver todos los trabajos →" (o en el link "Trabajo" del header), quiero
llegar a una página `/work` que me muestre **todo** el catálogo de
Luciano en una grid uniforme y escaneable —no solo los destacados—,
con cada pieza presentada con su thumbnail, título, año y categoría,
para poder decidir cuál abrir y ver en detalle. Si por alguna razón
no hay todavía proyectos publicados, quiero un mensaje claro que me
diga que el catálogo está vacío en lugar de una página en blanco que
me haga dudar si la página rompió.

---

## Requirements (EARS)

### R1
El sistema DEBE exponer una ruta estática `/work` cuyo archivo de
implementación viva en `src/app/work/page.tsx`.

### R2
`src/app/work/page.tsx` DEBE ser un Server Component (sin la directiva
`"use client"`) que consume `getAllProjects()` de `src/lib/content.ts`
en tiempo de render del server (sin `useEffect`, sin fetch de cliente).

### R3
CUANDO `getAllProjects()` devuelve uno o más proyectos, el sistema
DEBE renderizar una `<ProjectCard>` por cada proyecto, preservando el
orden que devuelve `getAllProjects()` (`year` desc, `slug` asc en
empate). NO DEBE filtrar por `featured`: la página `/work` lista TODOS
los proyectos, incluidos los `featured: false`.

### R4
El sistema DEBE renderizar las `<ProjectCard>` dentro de un grid
responsive con: **1 columna** por defecto (`< 768px`), **2 columnas**
desde `md:` (≥ 768px), **3 columnas** desde `lg:` (≥ 1024px). El grid
DEBE usar `display: grid` (no flex-wrap) y el gap entre cards DEBE ser
consistente con el patrón ya establecido en la home: `gap-6` por
defecto, `md:gap-8` en breakpoints mayores.

### R5
Cada `<ProjectCard>` renderizada DEBE ser un link a `/work/<slug>` (la
estructura de URL la garantiza el propio componente, ver R13 de
home_page; esta feature NO sobrescribe ese contrato). La página
`/work` NO DEBE introducir un wrapper de link adicional alrededor de
la card —la `<ProjectCard>` ya es un `<Link>`.

### R6
Cada `<ProjectCard>` renderizada DEBE mostrar (vía el contrato del
componente ya establecido en home_page #6): la thumbnail del proyecto
vía `next/image`, el título del proyecto, el año del proyecto y la
categoría del proyecto traducida al español por `CATEGORY_LABELS_ES`
(no el slug crudo). Esta feature NO redefine esa lista de campos: solo
verifica vía test que aparecen en el DOM final cuando la página
renderiza.

### R7
DONDE el viewport es `lg:` o superior (≥ 1024px), CUANDO el puntero
del usuario está sobre una `<ProjectCard>`, el sistema DEBE aplicar un
estado hover perceptible heredado del componente: la thumbnail DEBE
escalar levemente (la clase `group-hover:scale-[1.02]` ya presente en
`<ProjectCard>`), y el título DEBE cambiar de `text-text-muted` a
`text-text` (`group-hover:text-text` ya presente). Esta feature NO
DEBE introducir clases hover adicionales en la página: el feedback
visual lo provee el componente.

### R8
CUANDO el usuario navega por teclado y el foco entra en una
`<ProjectCard>` (el `<Link>` interno), el sistema DEBE mostrar un
focus ring visible. El ring DEBE ser el `:focus-visible` global del
design_system (definido en `src/styles/globals.css`); NO DEBE ser
sobrescrito por estilos locales de la página `/work`. La feature
verifica este invariante vía smoke test (no introduce nuevo estilo).

### R9
CUANDO `getAllProjects().length === 0` (catálogo vacío), el sistema
DEBE renderizar un estado vacío explícito en lugar de una grid sin
hijos. El estado vacío DEBE incluir, como mínimo:
- un encabezado de la página `<h1>` con el texto literal `"Trabajo"`
  (ver R10) — el `<h1>` es el mismo que se renderiza cuando hay
  proyectos, no se omite,
- un bloque visible con un texto explícito en español rioplatense
  comunicando que no hay proyectos publicados todavía. El texto
  literal DEBE ser `"Todavía no hay proyectos publicados. Volvé pronto."`.

### R10
El sistema DEBE renderizar, antes del grid, un encabezado `<h1>` con
el texto literal `"Trabajo"` (mismo string que `SITE_CONFIG.nav[0].label`
y mismo concepto léxico del header — coherencia con feature
`nav_microcopy_es` #14). El `<h1>` DEBE renderizarse SIEMPRE
(catálogo lleno o vacío), de modo que la página tenga siempre
exactamente un landmark de heading principal.

### R11
DONDE la página renderiza el grid (es decir, `projects.length >= 1`),
el sistema NO DEBE renderizar el bloque del estado vacío descrito en
R9, y viceversa: DONDE renderiza el estado vacío, NO DEBE renderizar
el `<div>` del grid (no se muestra una grid vacía junto a un mensaje
de vacío).

### R12
El sistema DEBE exponer el grid (encabezado + grid o encabezado +
estado vacío) como un componente reutilizable `<ProjectsGrid>` en
`src/components/projects-grid/ProjectsGrid.tsx`. El componente DEBE
ser un Server Component (sin `"use client"`), aceptar la prop
`projects: ReadonlyArray<Project>`, y encapsular el render del
encabezado, el grid y la rama de estado vacío. La página
`src/app/work/page.tsx` se limita a llamar `getAllProjects()` y pasar
el resultado a `<ProjectsGrid projects={...} />` dentro de un
`<Container>`.

### R13
`<ProjectsGrid>` DEBE vivir en una sub-carpeta `kebab-case` con el
componente en `PascalCase.tsx`
(`src/components/projects-grid/ProjectsGrid.tsx`), siguiendo la
convención establecida por `site-header/`, `site-footer/`,
`video-embed/` y `project-card/`. NO se permite un archivo suelto
`ProjectsGrid.tsx` directamente bajo `src/components/`.

### R14
`<ProjectsGrid>` DEBE consumir directamente `<ProjectCard>` de
`src/components/project-card/ProjectCard.tsx` por composición. NO DEBE
re-implementar el render de la card, NO DEBE duplicar las clases de la
card y NO DEBE leer del filesystem.

### R15
El sistema NO DEBE introducir ningún `<main>` adicional ni un nuevo
landmark `role="main"` dentro de `src/app/work/page.tsx` ni de
`<ProjectsGrid>`. El `<main id="main">` global vive en
`src/app/layout.tsx` y es único por documento (WCAG / HTML5).

### R16
SI en el render del server el `<Container>` que envuelve la página
necesita una proporción distinta a la home, el sistema DEBE usar
`<Container size="default">` (≈70rem). NO DEBE usar `size="wide"`
(reservado para el showreel del home, ver design_system Decisión 11) ni
`size="narrow"` (reservado para mensajes tipo 404). El espaciado
superior DEBE ser `mt-12 md:mt-16` (mismo ritmo vertical del hero del
home, para alinear cuando el usuario llega desde la home).

### R17
El sistema DEBE renderizar la página `/work` como ruta **estática**
(prerendered en build, NO `dynamic = "force-dynamic"`). El loader
`getAllProjects()` resuelve contenido en build, y `searchParams` NO se
consume en esta feature (la feature #9 `category_filter` los
introducirá más adelante).

### R18
El sistema DEBE incluir el archivo de test
`tests/projects-grid.test.tsx` con, al menos, los siguientes casos
deterministas:
- `it("renders one ProjectCard per project when three fixtures are provided")` —
  apunta `LUCIANO_CONTENT_DIR` a un fixture set con exactamente 3
  proyectos válidos (ver R21); renderiza `<WorkPage />` (default
  export de `@/app/work/page`); assertea
  `screen.queryAllByTestId(/^project-card-/).length === 3`. Cubre:
  **R1, R2, R3, R14**.
- `it("renders the title of each project in the grid")` — mismo
  fixture set; assertea que el `textContent` del container contiene
  los tres títulos de los fixtures. Cubre: **R6**.
- `it("renders each card as a link to /work/<slug>")` — mismo fixture
  set; assertea que para cada slug presente en el fixture set, existe
  un `<a>` con `href="/work/<slug>"` (`screen.getByRole("link", {
  name: ... })` o `container.querySelector('a[href="/work/<slug>"]')`).
  Esto modela el "click navega a `/work/[slug]`" del `acceptance`
  original sin invocar el router de Next (jsdom no monta navegación
  real). Cubre: **R5**.

### R19
El sistema DEBE incluir, en el mismo archivo
`tests/projects-grid.test.tsx`, un caso que cubre el estado vacío:
- `it("renders the empty state message when there are no projects")` —
  apunta `LUCIANO_CONTENT_DIR` a un fixture set **sin archivos `.mdx`**
  (directorio vacío `tests/fixtures/content/projects/work-empty/`,
  preservado en git con `.gitkeep`); renderiza `<WorkPage />`;
  assertea: `screen.queryAllByTestId(/^project-card-/).length === 0`,
  `screen.queryByText(/todavía no hay proyectos publicados\. volvé pronto\./i)`
  no es null, y el `<h1>` con texto `"Trabajo"` sigue presente.
  Cubre: **R9, R10, R11**.

### R20
El sistema DEBE incluir, en el mismo archivo
`tests/projects-grid.test.tsx`, un caso que cubre la responsividad
estructural del grid:
- `it("renders the grid wrapper with responsive column classes")` —
  fixture set con 3 proyectos; renderiza `<WorkPage />`; localiza el
  `<div>` que envuelve las cards (vía `data-testid="projects-grid"`,
  ver R22) y assertea que su `className` contiene **todas** las
  clases `"grid"`, `"grid-cols-1"`, `"md:grid-cols-2"`,
  `"lg:grid-cols-3"`. Esto reemplaza el smoke test de breakpoints
  (que jsdom no puede ejecutar) por una verificación estática del
  contrato CSS. Cubre: **R4**.

### R21
El sistema DEBE crear los siguientes fixture sets bajo
`tests/fixtures/content/projects/`:
- `work-three/` con exactamente **3 archivos `.mdx`** válidos según
  `ProjectFrontmatterSchema`, con slugs únicos, años distintos para
  forzar un orden determinista, categorías variadas para verificar
  que la etiqueta ES se renderiza, y `videoProvider: "youtube"` con
  `videoId` de 11 caracteres alfanuméricos (`abcdefghij1` …
  `abcdefghij3`). El bookkeeping concreto (qué slug, qué año, qué
  categoría) vive en `design.md` §"Fixtures de test".
- `work-empty/` con un único archivo `.gitkeep` (sin `.mdx`), para
  que git preserve el directorio vacío y `getAllProjects()` devuelva
  `[]` al apuntar `LUCIANO_CONTENT_DIR` allí.

### R22
`<ProjectsGrid>` DEBE etiquetar el wrapper `<div>` del grid con
`data-testid="projects-grid"` para que el test de R20 pueda
localizarlo de forma estable sin acoplarse a clases de Tailwind. NO se
introduce ningún otro `data-testid` en esta feature (las cards ya
exponen `data-testid="project-card-<slug>"` desde home_page #6).

### R23
SI `LUCIANO_CONTENT_DIR` apunta a un directorio cuyos `.mdx` violan
`ProjectFrontmatterSchema` ENTONCES los tests NO DEBEN cargar (Zod
aborta en `getAllProjects`). Por consiguiente, los fixtures creados
para esta feature (`work-three/`) DEBEN pasar
`ProjectFrontmatterSchema`. El fixture `work-empty/` está vacío de
`.mdx`, no de archivos: el loader procesa solo entradas que terminan
en `.mdx`, así que un `.gitkeep` no rompe la carga (verificado en
`src/lib/content.ts` línea 34: `entries.filter((name) =>
name.endsWith(".mdx"))`).

### R24
El microcopy literal de esta feature DEBE ser exactamente:
- Encabezado de la página: `"Trabajo"` (`<h1>`).
- Mensaje del estado vacío: `"Todavía no hay proyectos publicados. Volvé pronto."`
  (texto plano dentro de un `<p>` o `<div>` accesible, voseo
  rioplatense, con punto final).

NO DEBEN aparecer strings en inglés visibles al usuario en esta
página (la convención de URL `/work` no es microcopy, es un path
estable).

### R25
`./init.sh` DEBE PASAR tras la implementación: typecheck cero
errores, lint cero warnings, todos los tests verdes (incluido el
nuevo `tests/projects-grid.test.tsx`), `npm run build` sin errores ni
warnings y la ruta `/work` prerenderizándose como ruta **estática**
(en el output de `next build`, `/work` aparece marcada como `○`
static — no como `λ` dynamic).

### R26
El sistema NO DEBE exportar `metadata` ni `generateMetadata` desde
`src/app/work/page.tsx` en esta feature. La metadata SEO de `/work`
se cubre en la feature #12 `seo_metadata`. Si en el futuro se añade
`generateMetadata`, la decisión y los strings concretos quedan
documentados en el spec de #12.

### R27
El sistema NO DEBE introducir filtros, paginación, ordenamiento
client-side, ni componentes interactivos en esta feature. La
interactividad de filtro por categoría es exclusiva de la feature #9
`category_filter`. Cualquier `"use client"` agregado en esta feature
es una violación del contrato.

---

## Cobertura del `acceptance` original (feature_list.json id 7)

El `acceptance` original de la feature 7 contiene siete criterios.
Tres tocan estructura (ruta, listado completo, grid responsive), tres
tocan la card (campos, link, hover/focus) y uno toca el estado vacío
+ tests. La tabla mapea cada uno al(los) `R<n>` que lo cubre(n).

| Acceptance criterion (feature_list.json id 7)                                                                                          | Requirement(s)        |
|-----------------------------------------------------------------------------------------------------------------------------------------|-----------------------|
| Página `/work` lista todos los proyectos de `getAllProjects()` (no solo los `featured`)                                                 | R1, R2, R3, R17       |
| Grid responsive: 1 columna mobile, 2 tablet, 3 desktop                                                                                  | R4, R20               |
| Cada `<ProjectCard>` muestra: thumbnail (next/image), título, año, categoría                                                            | R6, R14               |
| Card es link a `/work/[slug]`                                                                                                           | R5, R18 (caso 3)      |
| Hover: leve scale + overlay con título (desktop). Focus visible con ring                                                                | R7, R8                |
| Si no hay proyectos, muestra estado vacío explícito                                                                                     | R9, R10, R11, R19, R24|
| Tests: render con 3 fixtures muestra 3 cards con sus títulos; click navega a /work/[slug]                                               | R18, R21, R23         |
| Política transversal: microcopy ES voseo rioplatense; `./init.sh` PASS; no `<main>` extra; sin filtros/paginación introducidos          | R10, R15, R24, R25, R27|
| Reutilización de `<ProjectCard>` (home_page) sin reimplementar                                                                          | R5, R6, R7, R14       |
| Encapsulamiento del grid en `<ProjectsGrid>` con `data-testid` para tests                                                               | R12, R13, R22         |

---

## Notas para implementer y reviewer

- **No tocar `<ProjectCard>`.** Esta feature establece *consumo*, no
  *contrato*. Si el reviewer detecta que `<ProjectCard>` fue
  modificado (cualquier diff en
  `src/components/project-card/ProjectCard.tsx`), rechaza la PR. Si
  el implementer descubre que falta algo en el contrato del componente
  para satisfacer un requirement, escala a `blocked` con razón en
  `progress/impl_projects_grid.md`; no hace el cambio dentro de esta
  feature.

- **"Overlay con título en desktop" del `acceptance`.** El criterio
  original menciona "overlay con título en desktop" como parte del
  hover. La interpretación oficial (R7) es: el feedback visual del
  hover —scale de thumbnail + cambio de color del título de muted a
  full— **ya cumple** ese requisito a nivel sistema (el título ya
  está visible debajo de la thumbnail y "se acentúa" en hover; no se
  superpone literalmente sobre la imagen). Un overlay tipo modal
  sobre la thumbnail introduciría un patrón distinto al ya
  establecido en la home y rompería la coherencia entre cards de
  `/` y cards de `/work`. Si el usuario en review pide un overlay
  literal, se abre una feature de retrofit del `<ProjectCard>` (no
  se hace dentro de #7).

- **"Click navega a /work/[slug]" del `acceptance`.** El test de R18
  caso 3 verifica el contrato estructural (`<a href="/work/<slug>">`),
  no la navegación efectiva. La navegación efectiva la garantiza
  Next.js / `<Link>` y NO se mockeará el router. La página real
  `/work/[slug]` no existe todavía (es la feature #8); el link
  resolverá a 404 hasta entonces, y eso NO bloquea esta feature.

- **`<ProjectsGrid>` se reutilizará** en la feature #9
  `category_filter`, que envolverá la grid en un Client Component
  con chips de categoría. Esta feature establece el contrato server-
  -only (`projects: ReadonlyArray<Project>`); la #9 añadirá una
  capa cliente alrededor sin modificar el componente server.

- **Fixtures de test, no de producción.** Esta feature NO toca
  `content/projects/` (los 4 fixtures reales ya existen desde
  home_page #6 con `videoProvider: "youtube"` y los IDs canónicos).
  Crea fixtures de test independientes en
  `tests/fixtures/content/projects/work-three/` y
  `tests/fixtures/content/projects/work-empty/`. El smoke test de
  T-final (ver `tasks.md`) sí usa los fixtures de producción al
  abrir `http://localhost:3000/work` en `npm start`.
