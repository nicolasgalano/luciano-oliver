# content_schema — Requirements

> Capa de contenido del portfolio. Define la fuente de verdad de los
> proyectos en `content/projects/*.mdx`, su validación con Zod en
> `src/lib/content-schema.ts` y el loader en `src/lib/content.ts` que
> expone `getAllProjects()` y `getProjectBySlug(slug)`. Esta feature
> NO renderiza MDX a JSX (eso es responsabilidad de la feature 8,
> `project_detail_page`); aquí solo se valida, ordena y expone el
> contenido raw a los consumidores Server-side.

## User Story

Como desarrollador del portfolio, necesito una capa de contenido tipada
y validada para que cada feature visual posterior (home, /work, detalle
de proyecto, filtro por categoría) consuma proyectos a través de una
API estable (`getAllProjects()`, `getProjectBySlug()`) sin volver a
parsear filesystem, sin reinventar tipos y con la garantía de que un
frontmatter inválido falla el build de Next con un mensaje accionable
(archivo, campo, problema), no en runtime.

---

## Requirements (EARS)

### R1
El sistema DEBE incluir un directorio `content/projects/` en la raíz
del repositorio (fuera de `src/`) que contenga, como mínimo, cuatro
archivos `.mdx` fixture con frontmatter válido y un bloque de cuerpo
MDX no vacío.

### R2
El sistema DEBE incluir al menos un fixture por cada uno de los cuatro
valores del enum `category` (`commercial`, `music-video`, `narrative`,
`motion-graphics`), de forma que las features de filtrado tengan
material para verificar todos los valores.

### R3
El sistema DEBE exponer en `src/lib/content-schema.ts` un schema Zod
exportado como `ProjectFrontmatterSchema` que valide los siguientes
campos:
- `slug`: string no vacío, kebab-case (regex `^[a-z0-9]+(-[a-z0-9]+)*$`).
- `title`: string no vacío.
- `year`: number entero de 4 dígitos entre `1900` y el año actual + 1
  (inclusive).
- `role`: string no vacío.
- `client`: string no vacío.
- `category`: enum cerrado con valores
  `"commercial" | "music-video" | "narrative" | "motion-graphics"`.
- `videoProvider`: enum cerrado con valores `"youtube" | "vimeo"`.
- `videoId`: string no vacío.
- `thumbnail`: string no vacío (ruta relativa que empieza con `/` y
  apunta dentro de `public/`, o URL absoluta `http(s)://…`).
- `tags`: array de strings (admite vacío `[]`).
- `featured`: boolean.
- `summary`: string no vacío de máximo 280 caracteres.

### R4
El sistema DEBE exportar desde `src/lib/content-schema.ts` el tipo
TypeScript `ProjectFrontmatter` derivado del schema con
`z.infer<typeof ProjectFrontmatterSchema>`. Ningún otro módulo DEBE
redeclarar manualmente esa forma.

### R5
El sistema DEBE exportar desde `src/lib/content-schema.ts` los tipos
literales `ProjectCategory` y `ProjectVideoProvider` derivados de los
respectivos enums Zod, para que los consumidores puedan reutilizarlos
sin volver a tipear las uniones.

### R6
El sistema DEBE exportar desde `src/lib/content-schema.ts` una
constante array `PROJECT_CATEGORIES` con los cuatro valores del enum
`category` en el orden declarado, tipada como
`readonly ProjectCategory[]`, para que features futuras (filtro,
sitemap) iteren sobre la misma fuente.

### R7
El sistema DEBE exponer en `src/lib/content.ts` una función
`getAllProjects(): Project[]` que:
- lee de forma síncrona todos los archivos `.mdx` bajo
  `content/projects/` desde el filesystem,
- parsea el frontmatter de cada uno con `gray-matter`,
- valida cada frontmatter contra `ProjectFrontmatterSchema`,
- devuelve un array de objetos `Project`.

### R8
El sistema DEBE exponer en `src/lib/content.ts` una función
`getProjectBySlug(slug: string): Project | null` que devuelva el
proyecto cuyo campo `slug` del frontmatter coincide exactamente con el
argumento, o `null` si no existe ningún proyecto con ese slug.

### R9
El tipo `Project` DEBE estar declarado en `src/lib/content.ts` (o en
`src/lib/types.ts` reexportado desde `content.ts`) y combinar todos los
campos del frontmatter validado con los siguientes campos derivados:
- `body: string` — contenido MDX raw (todo lo que sigue al frontmatter,
  sin parsear a JSX),
- `readingTime: number` — minutos de lectura estimados sobre `body`
  (palabras / 200, redondeado al entero más cercano, mínimo 1).

### R10
CUANDO `getAllProjects()` se invoca, el array resultante DEBE estar
ordenado por `year` descendente; ante igualdad de `year`, el desempate
DEBE ser alfabético ascendente por `slug` (orden lexicográfico estable).

### R11
SI dos o más archivos en `content/projects/` declaran el mismo valor de
`slug` en su frontmatter ENTONCES `getAllProjects()` DEBE lanzar un
`Error` cuyo mensaje incluye la cadena `duplicate slug`, el valor del
slug repetido y la lista de archivos `.mdx` involucrados.

### R12
SI el frontmatter de un archivo `.mdx` bajo `content/projects/` es
inválido contra `ProjectFrontmatterSchema` ENTONCES la primera llamada
a `getAllProjects()` (que sucede en build time desde Server Components)
DEBE lanzar un `Error` cuyo mensaje incluye:
- la ruta relativa del archivo `.mdx` (por ejemplo
  `content/projects/<slug>.mdx`),
- el nombre del campo inválido (`field: <campo>`),
- la razón del fallo de validación devuelta por Zod
  (`expected`/`received` o mensaje custom).

### R13
SI un archivo `.mdx` en `content/projects/` NO contiene bloque
frontmatter (separadores `---`), o el frontmatter está vacío,
ENTONCES `getAllProjects()` DEBE lanzar un `Error` cuyo mensaje
incluye la ruta del archivo y la cadena `missing frontmatter`.

### R14
SI el slug pasado a `getProjectBySlug` es la cadena vacía `""`
ENTONCES la función DEBE devolver `null` (no DEBE lanzar).

### R15
El sistema DEBE memoizar el resultado de `getAllProjects()` dentro del
proceso Node de Next.js: la segunda y posteriores invocaciones dentro
del mismo proceso DEBEN reutilizar el array calculado en la primera
invocación, sin volver a leer el filesystem ni revalidar Zod. La
memoización DEBE ser un singleton a nivel de módulo (no `React.cache`).

### R16
El sistema NO DEBE renderizar MDX a JSX en esta feature. El campo
`body` del tipo `Project` DEBE permanecer como string MDX raw para que
la feature `project_detail_page` (id 8) decida la estrategia de
render. `src/lib/content.ts` NO DEBE importar `@mdx-js/mdx`,
`next-mdx-remote`, ni equivalentes.

### R17
El sistema DEBE incluir tests en `tests/` que cubran:
- `getAllProjects()` devuelve un array con un elemento por cada fixture
  válido bajo `tests/fixtures/content/projects/` y respeta el orden
  `year desc` con desempate por `slug` asc (R7, R10).
- `getProjectBySlug("<slug-existente>")` devuelve el `Project`
  correspondiente, y `getProjectBySlug("no-existe")` devuelve `null`
  (R8, R14).
- Cargar un fixture con frontmatter inválido (`year` no numérico,
  `category` fuera del enum, `slug` no kebab-case) lanza un `Error`
  cuyo mensaje contiene el nombre del archivo y el campo inválido
  (R12).
- Cargar un fixture sin frontmatter lanza un `Error` cuyo mensaje
  contiene `missing frontmatter` (R13).
- Dos fixtures con el mismo `slug` lanzan un `Error` cuyo mensaje
  contiene `duplicate slug` (R11).
- Cada `Project` devuelto incluye `body` como string no vacío y
  `readingTime` como entero ≥ 1 (R9).
- Llamar `getAllProjects()` dos veces dentro del mismo proceso devuelve
  el mismo array (referential equality) — verifica memoización (R15).
- `PROJECT_CATEGORIES` contiene exactamente los cuatro valores en el
  orden documentado (R6).

### R18
Los tests de la capa de contenido NO DEBEN mockear el filesystem ni
los módulos de Node (`fs`, `path`). DEBEN usar fixtures reales bajo
`tests/fixtures/content/projects/` y configurar el loader (vía
variable de entorno o parámetro de inyección documentado en
`design.md`) para que apunte a ese directorio durante los tests. La
ruta de contenido por defecto (`content/projects/`) DEBE mantenerse
inalterada para el build de producción.

---

## Cobertura del `acceptance` original

| Acceptance criterion (feature_list.json id 3)                                                                                                                  | Requirement(s)            |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------|
| Directorio `content/projects/` con al menos 2 fixtures de ejemplo (.mdx)                                                                                       | R1, R2                    |
| Frontmatter incluye: slug, title, year, role, client, category, videoProvider (youtube\|vimeo), videoId, thumbnail, tags[], featured, summary                  | R3, R4, R5, R6            |
| Schema Zod en `src/lib/content-schema.ts` valida frontmatter al cargar                                                                                         | R3, R4, R5, R6            |
| `src/lib/content.ts` expone `getAllProjects()` (ordenado por year desc) y `getProjectBySlug(slug)`                                                             | R7, R8, R9, R10, R14, R15, R16 |
| Si un .mdx tiene frontmatter inválido, el build falla con mensaje claro                                                                                        | R11, R12, R13             |
| Tests: loader devuelve fixtures, getProjectBySlug devuelve null para slug inexistente, frontmatter inválido lanza error con campo señalado                     | R17, R18                  |
