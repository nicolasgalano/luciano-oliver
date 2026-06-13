# content_schema — Tasks

> Checklist ejecutable para el `implementer`. Cada task es un paso
> atómico con trazabilidad explícita a uno o más `R<n>` de
> `requirements.md`. Ejecutar en orden — los tests al final dependen
> del schema, el loader y los fixtures.

## Dependencias

- [x] T1 — Añadir dependencias a `package.json` (sección
  `dependencies`, no `devDependencies`, porque las usa el runtime
  Node de Next):
  - `zod` en `^3.23.0`.
  - `gray-matter` en `^4.0.3`.
  Instalar con `npm install zod@^3.23.0 gray-matter@^4.0.3` y verificar
  que `package-lock.json` se actualiza. No añadir parsers MDX (R16).
  Cubre: R3, R7.

## Schema Zod

- [x] T2 — Crear `src/lib/content-schema.ts` con:
  - Imports: `import { z } from "zod";`.
  - Constante `PROJECT_CATEGORIES` con los cuatro valores en el orden
    `["commercial", "music-video", "narrative", "motion-graphics"]
    as const`.
  - Constante `PROJECT_VIDEO_PROVIDERS` con
    `["youtube", "vimeo"] as const`.
  - Regex `SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/`.
  - Regex `THUMBNAIL_PATTERN = /^(\/[^\s]*|https?:\/\/[^\s]+)$/`.
  - Cálculo `CURRENT_YEAR_PLUS_ONE = new Date().getFullYear() + 1`.
  - `ProjectFrontmatterSchema` Zod object con los 12 campos del R3,
    cada uno con sus constraints (`min`, `max`, `regex`, `enum`,
    `int`).
  - Tipo exportado `ProjectFrontmatter = z.infer<typeof
    ProjectFrontmatterSchema>` (R4).
  - Tipos exportados `ProjectCategory = (typeof
    PROJECT_CATEGORIES)[number]` y `ProjectVideoProvider = (typeof
    PROJECT_VIDEO_PROVIDERS)[number]` (R5).
  Named exports. Sin `default export`. Sin `any`.
  Cubre: R3, R4, R5, R6.

## Loader

- [x] T3 — Crear `src/lib/content.ts` con la implementación exacta
  descrita en `design.md` (sección "Firmas / contratos clave"):
  - Imports: `fs` (`readFileSync`, `readdirSync`), `path`,
    `gray-matter`, y `ProjectFrontmatterSchema` + tipo
    `ProjectFrontmatter` desde `./content-schema`.
  - Tipo exportado `Project = ProjectFrontmatter & { body: string;
    readingTime: number; }` (R9).
  - Singleton de módulo `let cache: Project[] | null = null;` (R15).
  - Helper privado `resolveContentDir()` que devuelve
    `process.env.LUCIANO_CONTENT_DIR ?? path.join(process.cwd(),
    "content", "projects")` (R18).
  - Helper privado `computeReadingTime(body: string)` que devuelve
    `Math.max(1, Math.round(words / 200))` (R9).
  - Helper privado `loadProjects()` que:
    1. Lee el directorio con `readdirSync`, filtra `.mdx`.
    2. Para cada filename: lee el archivo síncrono, valida prefijo
       `---` o lanza con `missing frontmatter` (R13).
    3. Llama `gray-matter`, valida que `parsed.data` no sea
       vacío (R13).
    4. Llama `ProjectFrontmatterSchema.safeParse`; si falla, lanza
       `Error` con mensaje multilinea
       `Invalid project frontmatter in <relPath>\n  field: <path>\n
       message: <msg>\n\n…` (R12).
    5. Acumula slug → `seenSlugs` para detectar duplicados.
    6. Empuja `{ ...fm, body, readingTime }` al array.
    7. Tras el loop, recorre `seenSlugs`; si alguna entrada tiene
       más de un archivo, lanza
       `duplicate slug "<slug>" in files: <a>, <b>` (R11).
    8. Sort: `year` desc, desempate por `slug` asc con
       `localeCompare` (R10).
  - Función pública `getAllProjects(): Project[]` que poblará
    `cache` la primera vez y la devolverá en sucesivas (R7, R15).
  - Función pública `getProjectBySlug(slug: string): Project | null`
    que devuelve `null` para `""` o slug inexistente, sino el match
    (R8, R14).
  - Función exportada `__resetProjectsCache(): void` que pone
    `cache = null` (uso interno por tests, R18).
  - NO importar `@mdx-js/mdx`, `next-mdx-remote`, ni ningún renderer
    MDX (R16).
  Cubre: R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R18.

## Fixtures de producción

- [x] T4 — Crear `content/projects/luminor-ad.mdx` con frontmatter:
  - slug `"luminor-ad"`, title `"Luminor — Spring Campaign"`,
    year `2024`, role `"Editor & Colorist"`,
    client `"Luminor Watches"`, category `"commercial"`,
    videoProvider `"vimeo"`, videoId `"896423457"`,
    thumbnail `"/thumbnails/luminor-ad.jpg"`,
    tags `["editorial", "commercial", "luxury"]`,
    featured `true`,
    summary breve (≤ 280 chars).
  - Body MDX no vacío: 2-4 párrafos describiendo el proceso de
    edición y créditos.
  Cubre: R1, R2.

- [x] T5 — Crear `content/projects/nocturne-mv.mdx` con frontmatter:
  - slug `"nocturne-mv"`, year `2024`, category `"music-video"`,
    videoProvider `"youtube"`, featured `true`, resto coherente
    (role, client, videoId, thumbnail, tags, summary).
  - Body MDX no vacío.
  Cubre: R1, R2.

- [x] T6 — Crear `content/projects/silent-room.mdx` con frontmatter:
  - slug `"silent-room"`, year `2023`, category `"narrative"`,
    featured `false`, resto coherente.
  - Body MDX no vacío.
  Cubre: R1, R2.

- [x] T7 — Crear `content/projects/kinetic-glyphs.mdx` con
  frontmatter:
  - slug `"kinetic-glyphs"`, year `2022`, category
    `"motion-graphics"`, featured `true`, resto coherente.
  - Body MDX no vacío.
  Cubre: R1, R2.

## Fixtures de test

- [x] T8 — Crear fixtures **válidos** en
  `tests/fixtures/content/projects/`:
  - `alpha-2024.mdx` — slug `"alpha-2024"`, year `2024`, category
    `"motion-graphics"`, body con al menos 50 palabras (para
    `readingTime` ≥ 1).
  - `bravo-2024.mdx` — slug `"bravo-2024"`, year `2024`, category
    `"commercial"`, body con al menos 50 palabras.
  - `charlie-2022.mdx` — slug `"charlie-2022"`, year `2022`,
    category `"music-video"`, body con al menos 50 palabras.
  Cubre: R17 (fixtures para tests de orden, body, readingTime).

- [x] T9 — Crear fixtures **inválidos** en carpetas hermanas para
  que cada test de error apunte env var hacia una carpeta con
  exactamente el caso problemático:
  - `tests/fixtures/invalid-year/projects/bad.mdx` — frontmatter
    válido excepto `year: "2024"` (string).
  - `tests/fixtures/invalid-category/projects/bad.mdx` —
    frontmatter válido excepto `category: "documentary"` (fuera del
    enum).
  - `tests/fixtures/invalid-slug/projects/bad.mdx` — frontmatter
    válido excepto `slug: "NotKebab"`.
  - `tests/fixtures/no-frontmatter/projects/empty.mdx` — archivo
    sin separadores `---`, solo body.
  - `tests/fixtures/duplicates/projects/dup-a.mdx` y `dup-b.mdx`
    ambos con `slug: "dup"` y resto válido.
  Cubre: R11, R12, R13, R17.

## Tests

- [x] T10 — Crear `tests/content-schema.test.ts` (Vitest + sin
  filesystem) con los casos listados en `design.md` (sección "Tests
  — firmas"):
  - accepts valid frontmatter,
  - rejects non-kebab slug,
  - rejects non-integer year,
  - rejects year above current+1,
  - rejects category fuera del enum,
  - rejects videoProvider fuera del enum,
  - rejects thumbnail mal formada,
  - rejects summary > 280 chars,
  - PROJECT_CATEGORIES contiene los 4 valores en orden.
  Cubre: R3, R5, R6, R17.

- [x] T11 — Crear `tests/content-loader.test.ts` con setup
  `beforeEach` que llama `__resetProjectsCache()`. Cada bloque
  describe define `process.env.LUCIANO_CONTENT_DIR` con
  `vi.stubEnv` apuntando a la carpeta de fixtures relevante, y al
  final del describe `vi.unstubAllEnvs()`. Casos:
  - `returns one Project per valid .mdx fixture` (apunta a
    `tests/fixtures/content/projects/`).
  - `orders projects by year desc, slug asc on tie` (mismo dir;
    `alpha-2024` antes que `bravo-2024`; ambos antes que
    `charlie-2022`).
  - `includes body as non-empty string and readingTime >= 1`.
  - `getProjectBySlug returns the matching project`.
  - `getProjectBySlug returns null for an unknown slug`.
  - `getProjectBySlug returns null for an empty string`.
  - `memoizes results across calls within the same process` —
    `expect(getAllProjects()).toBe(getAllProjects())`.
  - `throws on invalid frontmatter mentioning file path and field`
    (apunta a `tests/fixtures/invalid-year/projects/`, asserta que
    el mensaje contiene `bad.mdx` y `field: year`).
  - `throws on invalid category mentioning the field` (apunta a
    `tests/fixtures/invalid-category/projects/`).
  - `throws on invalid slug mentioning the field` (apunta a
    `tests/fixtures/invalid-slug/projects/`).
  - `throws on missing frontmatter` (apunta a
    `tests/fixtures/no-frontmatter/projects/`; asserta `missing
    frontmatter` en el mensaje).
  - `throws on duplicate slugs listing both files` (apunta a
    `tests/fixtures/duplicates/projects/`; asserta `duplicate
    slug` y ambos filenames).
  Cubre: R7, R8, R9, R10, R11, R12, R13, R14, R15, R17, R18.

## Verificación final

- [x] T12 — Verificación de tipos / no MDX render leak: revisar que
  `src/lib/content.ts` NO importa `@mdx-js/*`, `next-mdx-remote`,
  ni invoca compilers MDX. Verificación manual + grep:
  `grep -rn "mdx-js\|next-mdx-remote\|compileMDX" src/lib/` debe
  devolver vacío. Cubre: R16.

- [x] T13 — Ejecutar en este orden y verificar exit code 0 en cada
  uno: `npm run lint`, `npm run typecheck`, `npm run build`,
  `npm run test`. Si alguno falla, NO marcar la feature como done:
  documentar el fallo textual en `progress/impl_content_schema.md`
  y detener el flujo. Cubre: verificación integral R1-R18.

- [x] T14 — Crear/actualizar `progress/impl_content_schema.md` con
  la tabla de trazabilidad `R<n> → test::name` (un test concreto
  por cada requirement con verificación automatizable; revisión
  manual señalada para R16). Cubre: requisito de trazabilidad de
  `docs/specs.md`.
