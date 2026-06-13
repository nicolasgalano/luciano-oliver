# category_filter — Requirements

> Filtro por categoría sobre la grid de `/work`. La feature introduce
> chips de categoría (incluido "Todas") sobre el grid existente, con
> estado del filtro en URL como `?category=<slug>`. La página debe
> respetar el filtro en render inicial (SSR), reflejarlo al hacer click
> en un chip, y mostrar un estado vacío específico cuando la categoría
> activa no tiene proyectos. URLs inválidas hacen fallback silencioso
> a "Todas".
>
> **Compone sobre piezas ya existentes (NO se rehacen):**
> - `<ProjectsGrid>` en `src/components/projects-grid/ProjectsGrid.tsx`
>   (#7 projects_grid). Server Component, acepta
>   `projects: ReadonlyArray<Project>`. Renderiza `<h1>"Trabajo"` +
>   grid responsive o estado vacío genérico. Esta feature lo amplía
>   con una prop opcional adicional para el mensaje del estado vacío,
>   preservando backwards compatibility (default = mensaje actual).
> - `<ProjectCard>` en `src/components/project-card/ProjectCard.tsx`
>   (#6 home_page). NO se modifica.
> - `<Container>` en `src/components/Container.tsx` (#2 design_system).
> - `getAllProjects()` en `src/lib/content.ts` (#3 content_schema).
> - Enum `PROJECT_CATEGORIES` y mapeo `CATEGORY_LABELS_ES` en
>   `src/lib/content-schema.ts` (#3): `commercial`→"Publicidad",
>   `music-video`→"Videoclip", `narrative`→"Narrativa",
>   `motion-graphics`→"Motion graphics".
> - Política transversal: **todo microcopy visible al usuario en
>   español natural (voseo rioplatense)**. Las rutas (`/work`,
>   `?category=<slug>`) se mantienen en inglés como API estable.
>
> Esta feature **no** introduce dependencias, **no** modifica el
> schema de contenido, **no** modifica `<ProjectCard>`, **no** modifica
> `src/lib/content.ts`, **no** modifica `next.config.ts` ni
> `tailwind.config.ts`, **no** toca `content/projects/*.mdx` (los 4
> fixtures de producción). El único componente preexistente que se
> modifica es `<ProjectsGrid>`, y solo para añadir una prop opcional
> `emptyMessage?: string` con default al mensaje actual (cambio
> aditivo, ningún caller existente se rompe).
>
> Esta feature **acepta** que `/work` deje de ser ruta estática (`○`)
> y pase a dinámica (`λ`) según Next 15, porque la página consume
> `searchParams`. La decisión y trade-offs viven en `design.md`
> §"Decisión 1 — Server-side vs client-side filtering". La ruta
> `/work/[slug]` sigue estática (SSG) y no se ve afectada.

## User Story

Como visitante del portfolio, después de llegar a `/work` y ver la
grid completa de proyectos, quiero poder restringir la vista a una
única categoría (por ejemplo "Videoclip") haciendo click en un chip
sobre la grid. Quiero que la URL refleje el filtro elegido para
poder compartir un link a "los videoclips de Luciano" o "todos los
motion graphics" sin tener que explicarle al destinatario que tiene
que hacer click. Si entro directamente con `?category=music-video`
en la URL, quiero que la grid ya venga filtrada en el primer render
(no que parpadee con todos los proyectos y después se recorte). Si
una categoría no tiene proyectos todavía, quiero un mensaje claro
que me lo diga (diferente del "no hay nada publicado" genérico), no
una grid en blanco. Si llego con una URL rota (`?category=foo`)
quiero ver el catálogo completo sin que la página se "corrija
mágicamente" la URL —que se quede como está, pero que me muestre
todo. Y quiero poder volver a ver todo con el chip "Todas" sin tener
que editar la URL a mano.

---

## Requirements (EARS)

### R1
El sistema DEBE mantener la ruta `/work` con su archivo de
implementación en `src/app/work/page.tsx`. La ruta NO se renombra
ni se duplica: se modifica el archivo existente para aceptar
`searchParams` y delegar el filtrado a una capa nueva.

### R2
`src/app/work/page.tsx` DEBE seguir siendo un Server Component (sin
la directiva `"use client"`) y DEBE aceptar la prop
`searchParams: Promise<{ category?: string | string[] }>` siguiendo
el contrato de Next 15 (App Router) para `searchParams`. La página
DEBE hacer `await searchParams` antes de leer el campo `category`.

### R3
CUANDO el usuario solicita `/work` SIN el parámetro `category` (o
con `category` ausente / vacío), el sistema DEBE renderizar la grid
con TODOS los proyectos devueltos por `getAllProjects()`, preservando
el orden ya garantizado por el loader (`year` desc, `slug` asc en
empate).

### R4
CUANDO el usuario solicita `/work?category=<slug>` con `<slug>`
pertenenciente al enum `PROJECT_CATEGORIES` (`commercial`,
`music-video`, `narrative`, `motion-graphics`), el sistema DEBE
renderizar la grid únicamente con los proyectos cuyo campo
`category` es exactamente igual a `<slug>`. El orden DEBE preservar
el orden de `getAllProjects()`.

### R5
SI el usuario solicita `/work?category=<slug>` con `<slug>` que NO
pertenece a `PROJECT_CATEGORIES` (valor desconocido, vacío,
mayúsculas, o un array de strings de Next) ENTONCES el sistema DEBE
hacer fallback silencioso a "Todas": renderiza la grid con TODOS
los proyectos (idéntico a R3) y NO DEBE redirigir, NO DEBE responder
404, NO DEBE limpiar la URL, NO DEBE lanzar error. La URL queda
como está; el chip "Todas" queda en estado activo.

### R6
SI `searchParams.category` llega como `string[]` (Next 15 permite
repetir un mismo param: `?category=a&category=b`) ENTONCES el
sistema DEBE tratar el valor como inválido (mismo camino que R5,
fallback a "Todas"). NO DEBE intentar interpretarlo como múltiples
filtros simultáneos: la feature soporta exactamente UNA categoría
activa por vez.

### R7
El sistema DEBE renderizar, sobre la grid (entre el `<h1>"Trabajo"`
y el `<div>` de las cards), una barra de filtros que contiene
exactamente **cinco** chips, en este orden:
1. `Todas` (sin categoría activa).
2. `Publicidad` (categoría `commercial`).
3. `Videoclip` (categoría `music-video`).
4. `Narrativa` (categoría `narrative`).
5. `Motion graphics` (categoría `motion-graphics`).

Los chips 2 a 5 DEBEN derivarse de `PROJECT_CATEGORIES` y
`CATEGORY_LABELS_ES` (no se hardcodean labels en el componente). El
orden 2 a 5 DEBE ser el orden literal del array
`PROJECT_CATEGORIES` exportado por `src/lib/content-schema.ts`.

### R8
El sistema DEBE renderizar las 5 categorías como chips **siempre**,
incluso si una categoría no tiene proyectos en `getAllProjects()`
hoy. Esto significa: el conjunto de chips NO depende del contenido
actual; depende solo del enum del schema. Justificación: predecible
para el visitante (la oferta es estable), permite que el visitante
descubra que una categoría "está disponible pero todavía sin
proyectos publicados" haciendo click en ella.

### R9
Cada chip de categoría DEBE ser renderizado como un `<a>` server-
-rendered (vía `next/link`, componente `<Link>`) con `href` igual a:
- `"/work"` para el chip "Todas".
- `"/work?category=<slug>"` para los chips de categoría, donde
  `<slug>` es exactamente el valor del enum (`commercial`,
  `music-video`, `narrative`, `motion-graphics`).

NO DEBE usarse `<button>` con `onClick={() => router.push(...)}`
(eso requeriría `"use client"` innecesariamente). La navegación se
hace por el ciclo estándar de Next: click en `<Link>` → cambio de
URL → re-render del Server Component con nuevos `searchParams`.

### R10
El chip activo (el que coincide con el filtro actual) DEBE marcarse
con `aria-current="page"`. Los chips no activos NO DEBEN tener
`aria-current`. La lógica de "chip activo":
- "Todas" está activo cuando `searchParams.category` es ausente,
  vacío, no es un slug del enum, o es un `string[]` (es decir, en
  cualquiera de los caminos de R3, R5 y R6).
- Un chip de categoría está activo cuando `searchParams.category`
  es exactamente igual a su slug del enum (camino de R4).
- Es invariante que en cada render haya **exactamente un** chip
  activo (los estados son mutuamente excluyentes).

### R11
El chip activo DEBE diferenciarse visualmente de los inactivos vía
clases Tailwind que referencian tokens del design_system. Los
estilos:
- **Chip activo:** fondo `bg-text`, texto `text-bg`, borde
  `border-text`. Es decir, contraste invertido (oscuro sobre claro)
  contra el fondo `--color-bg` del sitio.
- **Chip inactivo:** fondo transparente, texto `text-text-muted`,
  borde `border-border`. En `hover` (puntero) y `focus-visible`
  (teclado): texto pasa a `text-text` y borde a `border-text-muted`.
- Comunes a todos los chips: padding horizontal `px-3 md:px-4`,
  padding vertical `py-1.5`, `rounded-full`, `text-sm`,
  `transition-colors duration-base ease-out`.

NO DEBEN introducirse tokens de color nuevos. NO DEBE usarse
`--color-accent` para el chip activo (el accent está reservado a
CTAs y al underline del nav activo; mezclarlo aquí rompería
jerarquía visual). El reviewer rechaza si aparece un color
hardcoded (`bg-[#...]`) o si se importa una librería de variantes
(`clsx` está bien si ya existe, no se agrega como dependencia
nueva).

### R12
El conjunto de chips DEBE estar envuelto en un `<nav>` con
`aria-label="Filtros de categoría"`. El `<nav>` DEBE renderizarse
**siempre** (catálogo lleno o vacío, filtro activo o no), de modo
que el visitante siempre pueda cambiar el filtro o volver a
"Todas". El `<nav>` DEBE estar antes del wrapper `<div
data-testid="projects-grid">` y después del `<h1>"Trabajo"`. La
estructura final del componente `<ProjectsGrid>` es:
1. `<section>` exterior.
2. `<h1>"Trabajo"</h1>`.
3. `<nav aria-label="Filtros de categoría">` con 5 `<Link>`.
4. Grid responsive o estado vacío (mensaje configurable, ver R14).

### R13
El sistema DEBE exponer un componente nuevo `<CategoryFilter>` en
`src/components/category-filter/CategoryFilter.tsx`. El componente
DEBE ser un Server Component (sin `"use client"`). Su firma DEBE
ser:
```ts
type CategoryFilterProps = {
  activeCategory: ProjectCategory | null;
};
export function CategoryFilter({ activeCategory }: CategoryFilterProps): JSX.Element;
```
donde `activeCategory: null` indica el estado "Todas". El componente
recibe la categoría activa **ya resuelta** por la página (no lee
`searchParams` internamente). Justificación: la resolución del
parámetro (validación contra el enum, manejo de `string[]`) vive en
un único lugar (`src/lib/category-filter.ts`, ver R17) y se reusa
entre la página y el componente sin duplicación.

### R14
`<ProjectsGrid>` DEBE aceptar una prop opcional adicional
`emptyMessage?: string`. Cuando `projects.length === 0`, el
componente DEBE renderizar `emptyMessage` si está definido; si NO
está definido, DEBE renderizar el mensaje genérico actual:
`"Todavía no hay proyectos publicados. Volvé pronto."`. El cambio
DEBE ser puramente aditivo: la firma anterior
`{ projects: ReadonlyArray<Project> }` sigue siendo válida; ningún
caller actual de `<ProjectsGrid>` (la página `/work` y los tests
existentes) DEBE romperse por este cambio. La firma final:
```ts
type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  emptyMessage?: string;
};
```

### R15
CUANDO el filtro activo es una categoría sin proyectos (ej:
`?category=narrative` y `getAllProjects()` no devuelve proyectos
con `category === "narrative"`), el sistema DEBE renderizar el
estado vacío con el mensaje específico literal:
`"No hay proyectos en esta categoría todavía."` (voseo
rioplatense, con punto final). Este mensaje DEBE pasarse a
`<ProjectsGrid>` vía la prop `emptyMessage` de R14.

### R16
CUANDO NO hay filtro activo ("Todas") y `getAllProjects()` devuelve
`[]` (catálogo completamente vacío), el sistema DEBE renderizar el
estado vacío con el mensaje genérico
`"Todavía no hay proyectos publicados. Volvé pronto."` (es decir,
NO se pasa `emptyMessage` a `<ProjectsGrid>` en este caso; el
default del componente se usa). El reviewer DEBE confirmar que en
este camino la página no llama a `<ProjectsGrid>` con
`emptyMessage` definido.

### R17
El sistema DEBE exponer un helper puro en
`src/lib/category-filter.ts` con la firma:
```ts
export function resolveActiveCategory(
  raw: string | string[] | undefined,
): ProjectCategory | null;
```
Reglas del helper:
- Si `raw` es `undefined` o `""` → devuelve `null` (Todas).
- Si `raw` es un `string` que coincide exactamente con un valor de
  `PROJECT_CATEGORIES` → devuelve ese valor tipado como
  `ProjectCategory`.
- Si `raw` es un `string` que NO coincide con ningún valor del enum
  (incluye mayúsculas, slug desconocido, espacios) → devuelve
  `null` (fallback a Todas, ver R5).
- Si `raw` es un `string[]` → devuelve `null` (fallback a Todas,
  ver R6). NO se intenta usar el primer elemento ni concatenar.

El helper DEBE ser puro (sin IO, sin lectura de filesystem, sin
imports de React o Next). Vive en `src/lib/` para que pueda
testearse de forma aislada y reusarse desde la página y desde
cualquier feature futura que necesite el mismo cómputo.

### R18
El sistema DEBE exponer un helper puro en
`src/lib/category-filter.ts` con la firma:
```ts
export function filterProjectsByCategory(
  projects: ReadonlyArray<Project>,
  category: ProjectCategory | null,
): ReadonlyArray<Project>;
```
Reglas:
- Si `category === null` → devuelve `projects` sin modificar
  (referencia preservada o nueva array — no relevante; el orden
  DEBE preservarse).
- Si `category !== null` → devuelve un nuevo array con solo los
  proyectos cuyo `project.category === category`, preservando el
  orden original.

El helper DEBE ser puro (sin IO).

### R19
La página `src/app/work/page.tsx` DEBE orquestar el filtro de
manera puramente declarativa:
1. `await searchParams` para extraer `category` (raw).
2. Llamar `resolveActiveCategory(raw)` → `activeCategory`.
3. Llamar `getAllProjects()` → `allProjects`.
4. Llamar `filterProjectsByCategory(allProjects, activeCategory)` →
   `visibleProjects`.
5. Calcular `emptyMessage`: si `activeCategory !== null` →
   `"No hay proyectos en esta categoría todavía."`. Si
   `activeCategory === null` → `undefined` (no se pasa la prop).
6. Renderizar `<ProjectsGrid projects={visibleProjects}
   emptyMessage={emptyMessage} />` y
   `<CategoryFilter activeCategory={activeCategory} />` dentro de
   `<ProjectsGrid>` (la barra de chips vive **dentro** del
   componente `<ProjectsGrid>`, ver R12 y R20).

NO DEBE haber otra lógica en la página: el filtrado y la
resolución del param viven en `src/lib/category-filter.ts`; la
presentación en los componentes.

### R20
`<ProjectsGrid>` DEBE aceptar también, en su firma final, una prop
opcional `filter?: ReactNode` (o equivalente: el spec lo deja
abierto en `design.md`, pero el contrato es que la barra de chips
se inyecta como hijo). Cuando se renderiza la barra de filtros,
`<ProjectsGrid>` DEBE colocarla entre el `<h1>` y el grid /
estado vacío. La firma final del componente:
```ts
type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  emptyMessage?: string;
  filter?: ReactNode;
};
```
Cuando `filter` es `undefined`, el componente NO renderiza el
`<nav>` (manteniendo backwards compatibility con los tests
existentes de `/work` que no pasan filter). La página `/work` SIEMPRE
pasa `filter={<CategoryFilter activeCategory={activeCategory} />}`
en esta feature (el filtro es siempre visible en `/work`).

### R21
`<CategoryFilter>` DEBE vivir en una sub-carpeta `kebab-case` con
el componente en `PascalCase.tsx`
(`src/components/category-filter/CategoryFilter.tsx`), siguiendo la
convención establecida por `projects-grid/`, `project-card/`,
`site-header/`, etc. NO se permite un archivo suelto
`CategoryFilter.tsx` directamente bajo `src/components/`.

### R22
El sistema DEBE poder cargarse con `/work?category=music-video` en
el primer render del server y entregar HTML con SOLO las cards de
proyectos con `category === "music-video"` (no se renderiza la
grid completa y se filtra después). Es decir: la respuesta del
server contiene **exactamente** las cards filtradas, no las cards
completas con estilo CSS de "hidden" o un hidratamiento posterior.
Verificable inspeccionando el HTML resultante (el test simula esto
renderizando `<WorkPage />` con `searchParams` mockeado).

### R23
El sistema NO DEBE introducir ningún `"use client"` en esta feature.
Ni en `src/app/work/page.tsx`, ni en `src/components/projects-grid/`,
ni en `src/components/category-filter/`. Si alguna decisión futura
requiriera interactividad cliente (animación de transición entre
filtros, etc.), se abre una feature de retrofit en
`feature_list.json` y NO se mezcla con esta.

### R24
El sistema NO DEBE introducir dependencias nuevas en `package.json`.
Tailwind + Server Components + `next/link` son suficientes. NO se
permite `clsx`/`classnames` si no estaba ya en el proyecto, ni
`radix-ui`, ni `headless-ui`, ni librerías de form state.

### R25
El sistema NO DEBE modificar `<ProjectCard>`, `<VideoEmbed>`,
`<ProjectDetail>`, `<Container>`, `<Stack>`, `<SiteHeader>`,
`<SiteFooter>`, `src/lib/content.ts`, `src/lib/content-schema.ts`,
`src/lib/site-config.ts`, `src/styles/tokens.css`,
`src/styles/globals.css`, `tailwind.config.ts`, `next.config.ts` ni
`content/projects/*.mdx`. El único componente preexistente que se
modifica es `<ProjectsGrid>` (cambio aditivo de props, ver R14 y
R20).

### R26
El sistema DEBE incluir un nuevo fixture set
`tests/fixtures/content/projects/category-mixed/` con exactamente
**4 archivos `.mdx`** válidos según `ProjectFrontmatterSchema`:
- 2 proyectos con `category: "music-video"` (slugs `mvi-2025-a` y
  `mvi-2024-b`, años distintos para orden determinista),
- 1 proyecto con `category: "commercial"` (slug `cmm-2023-c`),
- 1 proyecto con `category: "narrative"` (slug `nar-2022-d`),
- 0 proyectos con `category: "motion-graphics"` (esta categoría
  intencionalmente NO tiene fixtures, para ejercitar el estado
  vacío de R15).

El bookkeeping concreto (qué slug, qué año, qué `videoId` de 11
caracteres, qué thumbnail) vive en `design.md` §"Fixtures de test".

### R27
El sistema DEBE incluir el archivo de test
`tests/category-filter.test.ts` con casos para el helper
`resolveActiveCategory`:
- devuelve `null` cuando `raw` es `undefined`. Cubre: **R17**.
- devuelve `null` cuando `raw` es `""`. Cubre: **R17**.
- devuelve el slug tipado cuando `raw` es exactamente un valor del
  enum (`"music-video"` → `"music-video"`). Cubre: **R17**.
- devuelve `null` cuando `raw` es un slug desconocido (`"foo"`).
  Cubre: **R5, R17**.
- devuelve `null` cuando `raw` es un `string[]`
  (`["music-video", "commercial"]`). Cubre: **R6, R17**.
- devuelve `null` cuando `raw` es un string con mayúsculas
  (`"Music-Video"`). Cubre: **R5, R17**.

Y casos para `filterProjectsByCategory`:
- devuelve el array sin filtrar cuando `category === null`.
  Cubre: **R18**.
- devuelve solo los proyectos con la categoría dada cuando
  `category !== null`, preservando el orden. Cubre: **R18**.
- devuelve `[]` cuando ningún proyecto matchea (categoría
  conocida sin proyectos). Cubre: **R18**.

### R28
El sistema DEBE incluir el archivo de test
`tests/category-filter-ui.test.tsx` con casos de render de
`<CategoryFilter>` (renderiza el componente directamente, sin la
página):
- `it("renders five chips with Spanish labels in enum order")` —
  renderiza `<CategoryFilter activeCategory={null} />`. Assertea:
  - existe un `<nav aria-label="Filtros de categoría">`,
  - dentro del `<nav>` hay exactamente 5 `<a>` con textos
    `["Todas", "Publicidad", "Videoclip", "Narrativa", "Motion
    graphics"]` en ese orden.
  Cubre: **R7, R8, R12, R21**.
- `it("renders hrefs derived from the enum")` — mismo render.
  Assertea hrefs:
  - `"Todas"` → `href="/work"`,
  - `"Publicidad"` → `href="/work?category=commercial"`,
  - `"Videoclip"` → `href="/work?category=music-video"`,
  - `"Narrativa"` → `href="/work?category=narrative"`,
  - `"Motion graphics"` → `href="/work?category=motion-graphics"`.
  Cubre: **R9**.
- `it("marks 'Todas' as active when activeCategory is null")` —
  render con `activeCategory={null}`. Assertea: el `<a>` con texto
  `"Todas"` tiene `aria-current="page"`; los otros 4 no lo tienen.
  Cubre: **R10**.
- `it("marks the matching chip as active when activeCategory is set")` —
  render con `activeCategory="music-video"`. Assertea: el `<a>` con
  texto `"Videoclip"` tiene `aria-current="page"`; los otros 4 no
  lo tienen. Cubre: **R10**.

### R29
El sistema DEBE incluir el archivo de test
`tests/work-category-filter.test.tsx` (separado de
`tests/projects-grid.test.tsx` para no contaminar el archivo de
#7) con casos de integración de la página `/work` ante distintos
`searchParams`. El archivo DEBE apuntar `LUCIANO_CONTENT_DIR` al
fixture set `category-mixed/` (ver R26) vía `vi.stubEnv` antes de
cada caso, igual que `tests/projects-grid.test.tsx`. Casos
requeridos:
- `it("renders all four projects when no category param is provided")` —
  renderiza `<WorkPage />` con `searchParams: Promise.resolve({})`
  (o equivalente; el helper de invocación se documenta en
  `design.md`). Assertea: 4 cards visibles, todas las thumbnails
  de los fixtures presentes, `"Todas"` marcado `aria-current="page"`.
  Cubre: **R3, R10, R19**.
- `it("filters to music-video when ?category=music-video")` —
  renderiza `<WorkPage />` con
  `searchParams: Promise.resolve({ category: "music-video" })`.
  Assertea: exactamente 2 cards visibles (las de los slugs
  `mvi-2025-a` y `mvi-2024-b`), `"Videoclip"` marcado
  `aria-current="page"`, ninguna otra card presente. Cubre:
  **R4, R10, R19, R22**.
- `it("falls back to all when ?category=foo (unknown slug)")` —
  renderiza `<WorkPage />` con
  `searchParams: Promise.resolve({ category: "foo" })`. Assertea:
  4 cards visibles (idéntico a sin filtro), `"Todas"` marcado
  `aria-current="page"`, NO hay redirect ni 404, el `<nav>` de
  filtros renderiza normalmente. Cubre: **R5, R10, R19**.
- `it("falls back to all when ?category is provided multiple times (string[])")` —
  renderiza `<WorkPage />` con
  `searchParams: Promise.resolve({ category: ["music-video", "commercial"] })`.
  Assertea: 4 cards visibles, `"Todas"` marcado `aria-current="page"`.
  Cubre: **R6, R10, R19**.
- `it("renders the category-specific empty state when ?category=motion-graphics has no projects")` —
  renderiza `<WorkPage />` con
  `searchParams: Promise.resolve({ category: "motion-graphics" })`.
  Assertea: 0 cards (`screen.queryAllByTestId(/^project-card-/)
  .length === 0`), el texto literal
  `"No hay proyectos en esta categoría todavía."` está presente,
  el `<h1>"Trabajo"` sigue presente, el `<nav>` de filtros
  renderiza normalmente, `"Motion graphics"` marcado
  `aria-current="page"`. Cubre: **R10, R15, R19**.

### R30
El sistema DEBE seguir manteniendo verdes los tests existentes de
`tests/projects-grid.test.tsx` (#7), que asertan el comportamiento
de `<ProjectsGrid>` SIN la prop `filter` ni `emptyMessage`. El
cambio aditivo de props (R14, R20) NO DEBE introducir regresiones.
El reviewer corre `./init.sh` y confirma 0 fallos en
`tests/projects-grid.test.tsx`.

### R31
El microcopy literal de esta feature DEBE ser exactamente:
- Label del chip "Todas las categorías": `"Todas"`.
- Labels de los chips de categoría: vienen de `CATEGORY_LABELS_ES`
  (no se redefinen). Es decir: `"Publicidad"`, `"Videoclip"`,
  `"Narrativa"`, `"Motion graphics"`.
- `aria-label` del `<nav>` de chips: `"Filtros de categoría"`.
- Mensaje del estado vacío específico (categoría sin proyectos):
  `"No hay proyectos en esta categoría todavía."`.
- Mensaje del estado vacío genérico (catálogo vacío) ya existente
  en `<ProjectsGrid>`: `"Todavía no hay proyectos publicados. Volvé
  pronto."` (NO se cambia).

NO DEBEN aparecer strings en inglés visibles al usuario en esta
feature (las rutas y los slugs en el query string `?category=...`
no son microcopy, son API estable).

### R32
`./init.sh` DEBE PASAR tras la implementación: `npm run typecheck`
sin errores, `npm run lint` sin warnings, `npm run test` con
**~108 tests verdes en total** (baseline 98 post-#8 + ~10 nuevos:
~6 del helper en `tests/category-filter.test.ts`, ~4 de la UI en
`tests/category-filter-ui.test.tsx`, ~5 de integración en
`tests/work-category-filter.test.tsx`; cuenta exacta queda fijada
en `tasks.md` cuando se implemente, debe quedar entre 105 y 110),
y `npm run build` exit code 0. En el output de `next build`, la
ruta `/work` aparecerá marcada como **dinámica `λ`** (no `○`),
porque consume `searchParams`. La ruta `/work/[slug]` DEBE seguir
apareciendo como SSG (`●`, con prerender). Las demás rutas
(`/`, `/about`, `/contact` —cuando existan—) NO DEBEN cambiar de
status.

### R33
El sistema NO DEBE exportar `metadata` ni `generateMetadata` desde
`src/app/work/page.tsx` en esta feature (ya era el contrato de #7,
R26). La metadata SEO de `/work` se sigue cubriendo en la feature
#12 `seo_metadata`. Si en el futuro se añade `generateMetadata`,
la decisión queda documentada en el spec de #12.

### R34
El sistema NO DEBE introducir paginación, ordenamiento por columna
seleccionable por el usuario, búsqueda por texto, ni filtros
combinables (`?category=a&tag=b`) en esta feature. El alcance es
exclusivamente: filtro por **una** categoría a la vez via URL. Si
en el futuro se necesita filtrar por `tag`, `year` o combinar
filtros, se abre una feature nueva.

---

## Cobertura del `acceptance` original (feature_list.json id 9)

El `acceptance` original de la feature 9 contiene seis criterios. La
tabla mapea cada uno al(los) `R<n>` que lo cubre(n).

| Acceptance criterion (feature_list.json id 9)                                                                | Requirement(s)            |
|--------------------------------------------------------------------------------------------------------------|---------------------------|
| Sobre la grid aparecen chips de categoría (incluido 'All')                                                   | R7, R8, R12, R20, R21     |
| Click en chip actualiza `?category=<slug>` en la URL y filtra la grid                                        | R4, R9, R19, R22          |
| Cargar la página con `?category=music-video` aplica el filtro al render inicial                              | R2, R4, R19, R22, R29     |
| 'All' (sin param) muestra todos los proyectos                                                                | R3, R10, R19, R29         |
| Si la categoría no tiene proyectos, muestra estado vacío                                                     | R14, R15, R19, R26, R29   |
| Tests: filtro 'music-video' con 2 fixtures de esa categoría muestra solo esas 2; URL inválida fallback a 'All' | R5, R26, R27, R28, R29   |
| Política transversal: microcopy ES voseo rioplatense; `./init.sh` PASS; sin dependencias nuevas              | R23, R24, R25, R31, R32   |
| Reutilización de `<ProjectsGrid>` sin reimplementar; `<ProjectCard>` intacto                                 | R14, R20, R25, R30        |
| Cobertura del enum como fuente de verdad para las categorías mostradas                                       | R7, R8, R17               |

---

## Notas para implementer y reviewer

- **No tocar `<ProjectCard>`.** Esta feature establece *consumo*, no
  *contrato*. Si el reviewer detecta diff en
  `src/components/project-card/ProjectCard.tsx`, rechaza la PR.

- **El único componente preexistente que se modifica es `<ProjectsGrid>`,
  y solo aditivamente.** Las props `emptyMessage?: string` y
  `filter?: ReactNode` son opcionales, con defaults a no-render del
  filtro y mensaje genérico. Los tests existentes
  (`tests/projects-grid.test.tsx`) NO DEBEN modificarse; si alguno
  rompe tras la implementación, hubo un error de diseño y se
  escala.

- **La ruta `/work` pasa de estática a dinámica.** Esto es esperado
  por el uso de `searchParams`. Verificable en el output de
  `next build`: `/work` aparece marcada como `λ` (en Next 15 puede
  aparecer como "Dynamic" en la tabla, según versión). Las rutas
  `/work/[slug]` siguen siendo estáticas (SSG, `●` con un slug
  prerendered por proyecto). Si el reviewer ve que `/work/[slug]`
  pasó a dinámica, hubo un error y se escala.

- **Validación del slug en el helper, no en el componente.** La
  página resuelve `category` a `ProjectCategory | null` con
  `resolveActiveCategory(raw)` y le pasa al componente
  `<CategoryFilter>` el tipo ya estrechado. Esto significa que el
  componente NO necesita conocer el enum ni hacer validación: solo
  enciende el chip activo. La fuente de verdad del enum vive en
  `src/lib/content-schema.ts`.

- **Por qué el fixture set `category-mixed/` tiene `motion-graphics`
  sin proyectos.** Para ejercitar el caso "categoría conocida pero
  sin proyectos" (R15) sin tener que crear un fixture set adicional.
  Con 4 proyectos en 3 categorías + 1 categoría vacía cubrimos:
  filtro positivo con 2 matches (`music-video`), filtro positivo con
  1 match (`commercial` y `narrative`), filtro positivo con 0
  matches (`motion-graphics`), sin filtro (4 cards), URL inválida
  (4 cards), URL como `string[]` (4 cards). Eso es suficiente para
  cobertura completa.

- **`searchParams` en Next 15 es Promise.** Desde Next 15, la prop
  `searchParams` que recibe una Server Component page es un
  `Promise<...>`. El test debe pasar exactamente `Promise.resolve({})`
  o `Promise.resolve({ category: "..." })` para simular esto, no un
  objeto plano. Si el implementer ve errores tipo "cannot read
  properties of undefined (reading 'category')" en jsdom, es por
  haber pasado un objeto plano en vez de una `Promise`.

- **Fixtures de test, no de producción.** Esta feature NO toca
  `content/projects/` (los 4 fixtures reales). Crea fixtures
  independientes en `tests/fixtures/content/projects/category-mixed/`.
  Como el grid en el sitio real ya tiene 4 proyectos productivos
  (categorías mixtas), el smoke manual del implementer al final
  (abrir `http://localhost:3000/work?category=music-video` con
  `npm start`) confirma que el comportamiento es coherente con la
  data de producción.

- **`<ProjectsGrid>` no recibe el filtro como prop "abstracta"
  fuerte (`activeCategory`), sino como `filter: ReactNode`.** La
  decisión es deliberada: mantiene a `<ProjectsGrid>` agnóstico de
  la feature #9 (es decir, mañana #10 podría pasarle otro tipo de
  filtro —por tag, por año— sin que `<ProjectsGrid>` cambie). El
  componente solo sabe "renderizá esto entre el h1 y el grid". La
  resolución del estado activo vive en `<CategoryFilter>` y la
  lógica de filtrado en `src/lib/category-filter.ts`. Ver
  `design.md` §"Decisión 4 — Inyección del filtro como ReactNode".
