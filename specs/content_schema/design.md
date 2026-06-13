# content_schema — Design

> Capa de dominio del portfolio: filesystem → frontmatter parseado →
> validación Zod → objetos `Project` tipados → consumidores Server
> Components. Pensada como una API mínima (`getAllProjects`,
> `getProjectBySlug`) sobre la que se montan TODAS las features
> visuales que tocan proyectos (home, /work, detalle, filtro, sitemap,
> metadata). Por eso el contrato es deliberadamente pequeño y estable:
> un cambio aquí propaga a 6+ features posteriores.

## Alcance

Se crean / modifican exclusivamente estos archivos:

- `content/projects/luminor-ad.mdx` (nuevo) — fixture commercial.
- `content/projects/nocturne-mv.mdx` (nuevo) — fixture music-video.
- `content/projects/silent-room.mdx` (nuevo) — fixture narrative.
- `content/projects/kinetic-glyphs.mdx` (nuevo) — fixture motion-graphics.
- `src/lib/content-schema.ts` (nuevo) — schema Zod + tipos + constante
  `PROJECT_CATEGORIES`.
- `src/lib/content.ts` (nuevo) — loader: `getAllProjects`,
  `getProjectBySlug`, tipo `Project`.
- `tests/fixtures/content/projects/*.mdx` (nuevos) — fixtures de test
  (válidos, inválidos, sin frontmatter, duplicados).
- `tests/content-schema.test.ts` (nuevo) — tests del schema Zod en
  aislamiento.
- `tests/content-loader.test.ts` (nuevo) — tests del loader contra
  fixtures.
- `package.json` (modificado) — añadir dependencias `zod` y
  `gray-matter`.

No se introduce `src/lib/types.ts`: el tipo `Project` vive directamente
en `src/lib/content.ts` para que la unidad de acoplamiento sea evidente
(quien importa `Project` ya está leyendo el módulo que lo produce).

No se renderiza MDX en esta feature (R16). La feature 8
`project_detail_page` decidirá entre `next-mdx-remote`, MDX como ruta
nativa de App Router, o serialización a HTML.

---

## Filosofía (dominio → contrato)

El portfolio es estático: el contenido se resuelve **en build**, no en
runtime. Esto cambia varias decisiones que en una app con CMS serían
obvias:

1. **El build es el momento de validación.** Cualquier inconsistencia
   (slug repetido, year mal escrito, thumbnail apuntando a archivo
   inexistente) debe explotar en `next build`, no en producción. Zod
   es lanzador de excepciones, no devolver "validation result"
   silencioso.
2. **La API del loader es síncrona.** Read síncrono de filesystem
   está bien en Server Components que se ejecutan una vez por build.
   No hace falta `Promise`, no hace falta streaming, no hace falta
   cache HTTP. Memoización a nivel de módulo Node (R15) es
   suficiente.
3. **El frontmatter manda, el body es opaco.** Toda decisión de UI
   (orden, filtro, thumbnail, embed) se toma sobre el frontmatter
   validado. El `body` MDX es contenido para la página de detalle y
   no participa de ninguna lógica de dominio.
4. **Los enums son cerrados y vivibles.** Las cuatro categorías se
   fijan **en código** (no en frontmatter abierto). Si en el futuro
   se necesita una quinta, se añade en `content-schema.ts`,
   TypeScript marca usos y los chips del filtro se actualizan
   solos. El frontmatter abierto sería un foot-gun (typos de
   `motion graphics` vs `motion-graphics` invalidan filtros).

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Dependencias añadidas: `zod` + `gray-matter`
- **Elegido:**
  - `zod@^3.23.0` — validación de schemas, peso ~13kb gzip, API
    estable, sin deps transitivas pesadas.
  - `gray-matter@^4.0.3` — parser de frontmatter YAML, estándar de
    facto en Next/Astro/Eleventy, mantenido, peso negligible.
- **Descartado A:** Validación manual con type guards en TS puro.
- **Descartado B:** `valibot` (más pequeño que zod) o `arktype`.
- **Descartado C:** Parser MDX completo (`@mdx-js/mdx`, `next-mdx-remote`)
  en esta feature.
- **Por qué:**
  - Type guards manuales no producen mensajes accionables para
    builds rotos (R12 exige `field: <campo>` con razón); reimplementar
    eso es reimplementar Zod.
  - `valibot`/`arktype` son técnicamente válidos pero Zod es el
    estándar del ecosistema Next y dejará curva de aprendizaje cero
    para futuros agentes que extiendan el schema. El peso (13kb) se
    paga una vez en build y no llega al cliente (server-only).
  - Parsear MDX completo cae fuera del scope (R16). `gray-matter`
    separa frontmatter del body sin tocar la parte MDX, que se
    conserva como string. Eso permite a la feature 8 decidir más
    tarde sin que el contrato de `Project` cambie.

### Decisión 2 — Ubicación del contenido: `content/projects/` en la raíz, fuera de `src/`
- **Elegido:** `<repo>/content/projects/*.mdx` resuelto por
  `path.join(process.cwd(), "content", "projects")`.
- **Descartado A:** `src/content/projects/`.
- **Descartado B:** `app/(content)/projects/` (colocation con rutas).
- **Por qué:** `docs/architecture.md` ya documenta la capa
  `content/` como la **primera de tres** y la separa explícitamente
  de `src/`. El acceptance criterion #1 lo refuerza. Mantenerlo en
  raíz hace que el contenido sea "editable" (un editor no técnico
  puede navegar `content/projects/` sin entender el árbol `src/`).
  Colocar bajo `src/` rompería esa metáfora y obligaría a Next a
  resolver MDX dentro del module graph (lo que es problemático con
  el plan de `body` raw).

### Decisión 3 — Lectura de filesystem síncrona con `fs.readFileSync`
- **Elegido:** `fs.readdirSync` + `fs.readFileSync` síncronos.
- **Descartado:** Versiones async `fs.promises.readdir/readFile`.
- **Por qué:** El loader se llama en Server Components en build time.
  Síncrono mantiene `getAllProjects` como función no-async, lo que
  simplifica enormemente el código consumidor (página `/work`,
  `generateStaticParams`, etc. no necesitan `await`). El coste
  performance es nulo: 4-20 archivos pequeños, leídos una vez por
  build, cacheados en memoria tras la primera invocación (R15).
  El read async sólo añadiría complejidad sin beneficio.

### Decisión 4 — Memoización singleton a nivel de módulo (R15)
- **Elegido:** Variable a nivel de módulo `let cache: Project[] | null
  = null;` poblada en la primera invocación, devuelta en las siguientes.
- **Descartado A:** `React.cache()` (server-only).
- **Descartado B:** Sin memoización (releer cada vez).
- **Descartado C:** `unstable_cache` de Next.
- **Por qué:**
  - `React.cache` deduplica dentro del render de una request; aquí
    queremos dedup a nivel de **proceso**, porque el contenido es
    estático e idéntico entre requests. Singleton de módulo cubre
    eso sin acoplarse a APIs de React.
  - Sin memoización significa reabrir 4-20 archivos en cada call
    (`/work`, home, sitemap, generateStaticParams, generateMetadata
    por proyecto). Funciona, pero contamina los logs de build y
    encarece HMR en dev.
  - `unstable_cache` está pensado para datos remotos; añade
    serialización JSON innecesaria y depende de una API "unstable".
  - **Invalidación:** la memoización vive durante un proceso Node.
    `next dev` reinicia el proceso al hot-reload del watch tree (que
    incluye `content/` si lo añadimos a `next.config` — fuera de
    scope de esta feature). En build estático, el proceso es
    efímero, así que la cache es irrelevante. En dev quien edite un
    `.mdx` puede llegar a necesitar `Ctrl+C` y reiniciar — coste
    aceptable para esta versión; si molesta, se atacará en feature
    aparte.

### Decisión 5 — Validación con `safeParse` y formateo de errores propio
- **Elegido:** Para cada `.mdx`, llamar
  `ProjectFrontmatterSchema.safeParse(frontmatter)` y, si falla,
  iterar `result.error.issues` y construir un `Error` con mensaje
  multilinea:

  ```
  Invalid project frontmatter in content/projects/<file>.mdx
    field: <path.join(".")>
    expected: <expected>
    received: <received>
    message: <issue.message>
  ```

  Si hay múltiples issues en el mismo archivo, se concatenan separadas
  por línea en blanco. El `Error` se lanza inmediatamente, abortando
  `getAllProjects`.
- **Descartado A:** Acumular errores de varios archivos y lanzar uno
  agregado al final.
- **Descartado B:** Usar `parse` (que lanza ZodError) sin formato
  custom.
- **Por qué:**
  - Fail-fast con mensaje rico es lo que el acceptance pide ("el
    build falla con mensaje claro"). Ver tres errores arreglados en
    paralelo es deseable, pero la prioridad es el mensaje legible.
    Si en el futuro se necesita agregación, es trivial extender.
  - El `ZodError` por defecto vuelca un JSON difícil de leer en
    terminal Vercel. Formatear nosotros garantiza que el path del
    archivo aparezca primero, lo cual es la pieza de info que el
    editor necesita para abrir el archivo correcto.

### Decisión 6 — Orden: `year desc, slug asc` (R10)
- **Elegido:** Sort estable por `year desc`, desempate por `slug asc`
  (orden lexicográfico).
- **Descartado A:** Desempate por `title asc`.
- **Descartado B:** Desempate por orden de aparición en filesystem.
- **Por qué:** El slug es deliberadamente kebab-case y es la única
  garantía de unicidad. Ordenar por slug es 100% determinista entre
  máquinas (filesystem order no lo es entre macOS/Linux/Vercel CI).
  El title puede repetirse entre años (re-release, segunda parte) y
  además puede contener acentos que rompen la comparación
  lexicográfica simple. Slug nunca. Si en el futuro alguien quiere
  exponer un orden custom, se añade un campo `order` numérico al
  frontmatter sin romper el contrato actual.

### Decisión 7 — `readingTime` derivado en el loader, no en frontmatter
- **Elegido:** Calcular `readingTime = max(1, round(words / 200))`
  contando palabras del `body` MDX raw (split por whitespace tras
  strip de bloques de código).
- **Descartado A:** Campo `readingTime` en frontmatter (manual).
- **Descartado B:** No incluir `readingTime`.
- **Por qué:** Es un dato derivable sin ambigüedad; pedirlo en
  frontmatter introduciría drift entre body y metadata. Es opcional
  en uso pero estable en tipo (number, mínimo 1), lo que permite a
  la feature 8 mostrarlo sin condicionales. 200 palabras/minuto es
  la convención más común (Medium, Substack).

### Decisión 8 — Enum cerrado de categorías + constante exportada
- **Elegido:** `z.enum(["commercial", "music-video", "narrative",
  "motion-graphics"])` y constante
  `export const PROJECT_CATEGORIES = ["commercial", "music-video",
  "narrative", "motion-graphics"] as const;` tipada como
  `readonly ProjectCategory[]`.
- **Descartado A:** `z.string()` libre.
- **Descartado B:** Definir las categorías solo en el enum, sin
  exportar array.
- **Por qué:**
  - Enum cerrado evita typos en frontmatter (R12 captura
    `categori: musci-video`).
  - La constante exportada permite a la feature 9 (`category_filter`)
    iterar `PROJECT_CATEGORIES.map(...)` para generar los chips sin
    duplicar la lista. Y a la feature 12 (sitemap) generar rutas
    canónicas por categoría si se necesitan más adelante. Una sola
    fuente de verdad por todo el repo.

### Decisión 9 — `slug` viaja en frontmatter, no se infiere del filename
- **Elegido:** El campo `slug` es obligatorio en frontmatter y es la
  única identidad pública del proyecto. El nombre del archivo
  `.mdx` se sugiere que coincida con el slug pero NO se valida en
  esta feature (`luminor-ad.mdx` → slug `luminor-ad`); si difieren,
  el loader no se queja: el slug del frontmatter manda.
- **Descartado A:** Inferir slug del filename (sin campo en
  frontmatter).
- **Descartado B:** Validar que filename === slug.
- **Por qué:** Slug en frontmatter desacopla la URL pública de la
  organización del filesystem (un editor puede renombrar
  `luminor-ad.mdx` → `01_luminor.mdx` para reordenar visualmente
  sin romper URLs). El filename no debería ser fuente de verdad de
  identidad. Validar filename === slug es atractivo pero añade una
  regla más y endurece sin beneficio: el constraint real (slug
  único, kebab-case) ya está cubierto por R3 + R11.

### Decisión 10 — `thumbnail` admite ruta `/...` o URL absoluta, no se valida existencia
- **Elegido:** `thumbnail` es string que matcheia
  `^(\/[^\s]*|https?:\/\/[^\s]+)$`. No se verifica que el archivo
  exista en `public/`.
- **Descartado A:** Validar existencia de archivo con `fs.existsSync`.
- **Descartado B:** Permitir solo paths relativos.
- **Por qué:** Verificar existencia de archivo añade I/O adicional y
  acopla el schema al filesystem; un fallo de archivo se manifiesta
  como 404 de `next/image`, no como build broken — adecuado para esta
  feature (los thumbnails pueden ser placeholders durante desarrollo).
  URL absoluta es útil para thumbnails alojados en Vimeo/YouTube
  directamente sin descargar.

### Decisión 11 — Inyección del directorio de contenido para tests (R18)
- **Elegido:** El loader expone un override interno **no público**:
  una variable de entorno `LUCIANO_CONTENT_DIR` que, si está
  definida, reemplaza `path.join(process.cwd(), "content",
  "projects")` como directorio de búsqueda. La env var se setea por
  los tests (vía `vi.stubEnv` o `beforeAll`) apuntando a
  `tests/fixtures/content/projects/`. En producción NO se setea,
  por lo que el comportamiento default es leer `content/projects/`.
- **Descartado A:** Aceptar parámetro `dir?: string` en
  `getAllProjects(dir?)`.
- **Descartado B:** Mockear `fs` con `vi.mock("node:fs")`.
- **Por qué:**
  - Parámetro opcional contamina la API pública con un footgun
    (cualquier consumidor podría pasarlo y romper el ordering /
    caching).
  - Mockear `fs` viola explícitamente la convención del proyecto
    (`docs/conventions.md`: "No mocks de filesystem. Para el
    content loader, los tests apuntan a fixtures reales").
  - Env var es invisible para los consumidores normales (Next/
    Server Components), se setea solo en setup de Vitest y deja
    completamente intacto el comportamiento de producción. La cache
    singleton se invalida entre tests con un helper exportado
    `__resetProjectsCache()` (named export prefijado con `__` para
    señalar "uso interno"; los tests lo importan, los consumidores
    no deberían).

---

## Estructura resultante

```
.
├── content/
│   └── projects/
│       ├── luminor-ad.mdx
│       ├── nocturne-mv.mdx
│       ├── silent-room.mdx
│       └── kinetic-glyphs.mdx
├── src/
│   └── lib/
│       ├── content-schema.ts        (nuevo)
│       └── content.ts               (nuevo)
└── tests/
    ├── fixtures/
    │   └── content/
    │       └── projects/
    │           ├── alpha-2024.mdx          (válido, year 2024, motion-graphics)
    │           ├── bravo-2024.mdx          (válido, year 2024, commercial — desempate slug asc)
    │           ├── charlie-2022.mdx        (válido, year 2022, music-video)
    │           ├── invalid-year.mdx        (year string, debe fallar)
    │           ├── invalid-category.mdx    (category fuera del enum, debe fallar)
    │           ├── invalid-slug.mdx        (slug NotKebab, debe fallar)
    │           └── no-frontmatter.mdx      (sin separadores `---`)
    │       └── duplicates/
    │           ├── dup-a.mdx               (slug "dup", debe fallar agrupado con dup-b)
    │           └── dup-b.mdx               (slug "dup")
    ├── content-schema.test.ts
    └── content-loader.test.ts
```

Nota: los tests apuntan fixtures **válidos** a `tests/fixtures/content/projects/`
y fixtures **inválidos** a subcarpetas hermanas separadas, para que
los tests de error apunten env var hacia una carpeta que solo contiene
el caso problemático (evita ruido en assertions).

---

## Frontmatter — ejemplo completo

```mdx
---
slug: "luminor-ad"
title: "Luminor — Spring Campaign"
year: 2024
role: "Editor & Colorist"
client: "Luminor Watches"
category: "commercial"
videoProvider: "vimeo"
videoId: "896423457"
thumbnail: "/thumbnails/luminor-ad.jpg"
tags: ["editorial", "commercial", "luxury"]
featured: true
summary: "Spring/Summer campaign for Luminor, edited from 4K raw with custom color grade emphasizing brass and warm shadow tones."
---

# Luminor — Spring Campaign

A 60-second hero spot edited from over six hours of raw 4K material.
The grade leans into warm shadows and a brushed-brass mid-tone,
keeping skin natural across handheld and tripod sequences.

## Process

Selects were organized by location and lens before assembly. The
final cut was conformed against the agency storyboard and graded
in DaVinci Resolve.

## Credits

- Director: Aria Vega
- DP: Marcos Tellez
- Editor: Luciano Oliver
- Colorist: Luciano Oliver
```

---

## Fixtures de producción propuestos

Cuatro proyectos, uno por categoría, distribuidos en dos años para
ejercitar el orden:

| Filename                | slug               | year | category          | featured | summary (gist)                                                |
|-------------------------|--------------------|------|-------------------|----------|---------------------------------------------------------------|
| `luminor-ad.mdx`        | `luminor-ad`       | 2024 | `commercial`      | true     | Watch brand spring campaign, 60s hero spot                    |
| `nocturne-mv.mdx`       | `nocturne-mv`      | 2024 | `music-video`     | true     | Indie band single, single-take performance edit               |
| `silent-room.mdx`       | `silent-room`      | 2023 | `narrative`       | false    | Short film, 12min character piece in a single hotel room      |
| `kinetic-glyphs.mdx`    | `kinetic-glyphs`   | 2022 | `motion-graphics` | true     | Typographic title sequence built in After Effects             |

Distribución validada:
- Dos `featured: true` con mismo year → ejercita el showreel/selected
  work de la home (feature 6) y el desempate por slug.
- Cuatro categorías distintas → la feature 9 (filtro) puede probar
  todos los chips con datos reales.
- Tres years distintos (2024, 2023, 2022) → la grid ejercita orden
  descendente sin ambigüedad.

---

## Firmas / contratos clave

### `src/lib/content-schema.ts`

```ts
import { z } from "zod";

export const PROJECT_CATEGORIES = [
  "commercial",
  "music-video",
  "narrative",
  "motion-graphics",
] as const;

export const PROJECT_VIDEO_PROVIDERS = ["youtube", "vimeo"] as const;

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const THUMBNAIL_PATTERN = /^(\/[^\s]*|https?:\/\/[^\s]+)$/;

const CURRENT_YEAR_PLUS_ONE = new Date().getFullYear() + 1;

export const ProjectFrontmatterSchema = z.object({
  slug: z
    .string()
    .min(1, { message: "slug must not be empty" })
    .regex(SLUG_PATTERN, { message: "slug must be kebab-case" }),
  title: z.string().min(1),
  year: z
    .number()
    .int()
    .min(1900)
    .max(CURRENT_YEAR_PLUS_ONE),
  role: z.string().min(1),
  client: z.string().min(1),
  category: z.enum(PROJECT_CATEGORIES),
  videoProvider: z.enum(PROJECT_VIDEO_PROVIDERS),
  videoId: z.string().min(1),
  thumbnail: z
    .string()
    .min(1)
    .regex(THUMBNAIL_PATTERN, {
      message: "thumbnail must be an absolute URL or a /public path",
    }),
  tags: z.array(z.string()),
  featured: z.boolean(),
  summary: z.string().min(1).max(280),
});

export type ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type ProjectVideoProvider = (typeof PROJECT_VIDEO_PROVIDERS)[number];
```

### `src/lib/content.ts`

```ts
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import {
  ProjectFrontmatterSchema,
  type ProjectFrontmatter,
} from "./content-schema";

export type Project = ProjectFrontmatter & {
  body: string;
  readingTime: number;
};

let cache: Project[] | null = null;

function resolveContentDir(): string {
  return (
    process.env.LUCIANO_CONTENT_DIR ??
    path.join(process.cwd(), "content", "projects")
  );
}

function computeReadingTime(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, " ")
    .split(/\s+/u)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function loadProjects(): Project[] {
  const dir = resolveContentDir();
  const entries = readdirSync(dir).filter((name) => name.endsWith(".mdx"));

  const seenSlugs = new Map<string, string[]>();
  const projects: Project[] = [];

  for (const filename of entries) {
    const fullPath = path.join(dir, filename);
    const relPath = path.relative(process.cwd(), fullPath);
    const raw = readFileSync(fullPath, "utf8");

    if (!raw.trimStart().startsWith("---")) {
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n  missing frontmatter`,
      );
    }

    const parsed = matter(raw);

    if (!parsed.data || Object.keys(parsed.data).length === 0) {
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n  missing frontmatter`,
      );
    }

    const result = ProjectFrontmatterSchema.safeParse(parsed.data);
    if (!result.success) {
      const formatted = result.error.issues
        .map((issue) => {
          const fieldPath = issue.path.join(".") || "(root)";
          return [
            `  field: ${fieldPath}`,
            `  message: ${issue.message}`,
          ].join("\n");
        })
        .join("\n\n");
      throw new Error(
        `Invalid project frontmatter in ${relPath}\n${formatted}`,
      );
    }

    const fm = result.data;

    const filesForSlug = seenSlugs.get(fm.slug);
    if (filesForSlug) {
      filesForSlug.push(relPath);
    } else {
      seenSlugs.set(fm.slug, [relPath]);
    }

    projects.push({
      ...fm,
      body: parsed.content,
      readingTime: computeReadingTime(parsed.content),
    });
  }

  for (const [slug, files] of seenSlugs.entries()) {
    if (files.length > 1) {
      throw new Error(
        `duplicate slug "${slug}" in files: ${files.join(", ")}`,
      );
    }
  }

  projects.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return a.slug.localeCompare(b.slug);
  });

  return projects;
}

export function getAllProjects(): Project[] {
  if (cache === null) {
    cache = loadProjects();
  }
  return cache;
}

export function getProjectBySlug(slug: string): Project | null {
  if (slug === "") return null;
  return getAllProjects().find((p) => p.slug === slug) ?? null;
}

// Internal: reset memoization between tests. Not part of the public API.
export function __resetProjectsCache(): void {
  cache = null;
}
```

### Mensajes de error — forma exacta

- **Frontmatter inválido** (R12):
  ```
  Invalid project frontmatter in content/projects/<file>.mdx
    field: year
    message: Expected number, received string
  ```
- **Frontmatter ausente** (R13):
  ```
  Invalid project frontmatter in content/projects/<file>.mdx
    missing frontmatter
  ```
- **Slug duplicado** (R11):
  ```
  duplicate slug "luminor-ad" in files: content/projects/a.mdx, content/projects/b.mdx
  ```

Cada mensaje aparece **una vez** por `getAllProjects()` invocación
fallida; tras lanzar, la cache queda en `null` (no se asigna en
catch) y la siguiente llamada vuelve a intentarlo (útil en HMR).

---

## Tests — firmas

### `tests/content-schema.test.ts`

Ejercita el Zod schema en aislamiento, sin tocar filesystem:

- `it("accepts a valid frontmatter object")`.
- `it("rejects a slug that is not kebab-case")`.
- `it("rejects a year that is not an integer")`.
- `it("rejects a year above current year + 1")`.
- `it("rejects a category outside the enum")`.
- `it("rejects a videoProvider outside the enum")`.
- `it("rejects a thumbnail that is neither /path nor http(s) URL")`.
- `it("rejects a summary longer than 280 chars")`.
- `it("exports PROJECT_CATEGORIES with the four documented values in order")`.

### `tests/content-loader.test.ts`

Apunta `process.env.LUCIANO_CONTENT_DIR` a fixtures bajo
`tests/fixtures/content/projects/`. Cada test usa `beforeEach` para
setear la env var apropiada y llamar `__resetProjectsCache()`.

- `it("returns one Project per valid .mdx fixture")`.
- `it("orders projects by year desc, slug asc on tie")` — los dos
  fixtures de 2024 (`alpha-2024`, `bravo-2024`) salen `alpha` antes
  que `bravo`.
- `it("includes body as a non-empty string and readingTime >= 1 on each project")`.
- `it("getProjectBySlug returns the matching project")`.
- `it("getProjectBySlug returns null for an unknown slug")`.
- `it("getProjectBySlug returns null for an empty string")`.
- `it("memoizes results across calls within the same process")` —
  `expect(getAllProjects()).toBe(getAllProjects())` (referential
  equality).
- `it("throws on invalid frontmatter mentioning file path and field")`
  — apunta env a fixture `invalid-year/`, asserta que el mensaje
  contiene el filename y `field: year`.
- `it("throws on invalid category mentioning the field")` — fixture
  `invalid-category/`.
- `it("throws on invalid slug mentioning the field")` — fixture
  `invalid-slug/`.
- `it("throws on missing frontmatter mentioning the file and the phrase 'missing frontmatter'")`
  — fixture `no-frontmatter/`.
- `it("throws on duplicate slugs listing both files and 'duplicate slug'")`
  — fixture `duplicates/`.

---

## Trazabilidad rápida (R → archivo / test)

| Req         | Archivo / Test                                                                  |
|-------------|---------------------------------------------------------------------------------|
| R1, R2      | `content/projects/*.mdx` (4 fixtures de producción)                             |
| R3          | `src/lib/content-schema.ts`; `tests/content-schema.test.ts` (varios casos)      |
| R4, R5      | `src/lib/content-schema.ts` (tipos exportados); typecheck                       |
| R6          | `src/lib/content-schema.ts`; `tests/content-schema.test.ts` (PROJECT_CATEGORIES)|
| R7, R10     | `src/lib/content.ts::getAllProjects`; `tests/content-loader.test.ts` (orden)    |
| R8, R14     | `src/lib/content.ts::getProjectBySlug`; `tests/content-loader.test.ts`          |
| R9          | `src/lib/content.ts` (`Project` type); `tests/content-loader.test.ts` (body+readingTime) |
| R11         | `src/lib/content.ts` (loop seenSlugs); `tests/content-loader.test.ts` (duplicates) |
| R12         | `src/lib/content.ts` (safeParse + formatter); `tests/content-loader.test.ts` (invalid frontmatter) |
| R13         | `src/lib/content.ts` (missing frontmatter guard); `tests/content-loader.test.ts` |
| R15         | `src/lib/content.ts` (singleton `cache`); `tests/content-loader.test.ts` (memoizes) |
| R16         | `src/lib/content.ts` (sin imports MDX render); revisión manual del reviewer    |
| R17         | `tests/content-loader.test.ts` + `tests/content-schema.test.ts`                |
| R18         | Env var `LUCIANO_CONTENT_DIR`; fixtures reales en `tests/fixtures/content/`    |

---

## Excepciones añadidas

- `Error` plano con mensaje multilinea. NO se crea una clase
  `ContentValidationError` específica: el contrato del acceptance
  pide "el build falla con mensaje claro", no una jerarquía de
  errores. Si en el futuro otra capa quiere distinguir tipos, se
  introducirá entonces con justificación.

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- Pertenece a la capa `src/lib/` (dominio): sin React, sin JSX,
  testeable en aislamiento — coincide con la regla "tres capas y
  solo tres".
- `getAllProjects` se ejecuta solo en server: `fs` y
  `process.cwd()` confinados a este módulo. La regla "no importar
  de `content/` desde Client Components" se respeta porque ningún
  Client Component importa este archivo (lo enforcement el reviewer
  visualmente; no hay manera de garantizarlo en TS puro).
- Naming: módulos `kebab-case` (`content-schema.ts`, `content.ts`),
  función `camelCase` (`getAllProjects`), tipo `PascalCase`
  (`Project`, `ProjectFrontmatter`), constante `UPPER_SNAKE`
  (`PROJECT_CATEGORIES`).
- Sin estado global runtime: el `cache` es server-only y vive en el
  proceso Node de build.
- TypeScript estricto: `as` solo en `as const` en `PROJECT_CATEGORIES`;
  ningún cast en runtime tras la validación Zod.

---

## Riesgos conocidos

- **Hot-reload en dev al editar `.mdx`.** La memoización singleton
  no se invalida cuando un editor cambia un `.mdx`. En `next dev`
  esto se manifiesta como "edité el frontmatter pero no veo el
  cambio" hasta reiniciar el dev server. Mitigación: documentar el
  comportamiento en el reviewer notes y, si la fricción es alta,
  añadir watcher en feature aparte (no es scope de esta).
- **`gray-matter` y YAML edge cases.** Strings con dos puntos sin
  comillas pueden ser parseados como objeto YAML. Mitigación: los
  fixtures de producción usan comillas dobles en todos los strings
  del frontmatter; el reviewer enforce este patrón en los .mdx
  futuros vía PR review.
- **Build time read en Vercel.** Vercel respeta el filesystem del
  monorepo durante `next build`; `content/projects/*.mdx` se
  resuelve sin necesidad de configuración extra. Si en el futuro el
  contenido se moviera a un CMS, el contrato `Project` se mantiene
  y solo cambia la implementación del loader.
- **YAML quoting de números.** Si un editor escribe `year: "2024"`
  (string), Zod lo rechaza con "Expected number, received string"
  — el mensaje señala correctamente el campo. Si esto se vuelve un
  pie en mano frecuente, se puede añadir un preprocessor
  `z.coerce.number()` en feature aparte (decisión deliberada de no
  hacerlo aquí para mantener strict).
