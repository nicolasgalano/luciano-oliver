# Implementación content_schema

## Estado
- Tareas completadas: 14/14
- `./init.sh`: PASS (typecheck OK, lint OK, 34 tests OK, también `npm run build` verde con 4 fixtures de producción reales).
- Deps añadidas:
  - `zod@^3.25.76` (cumple el rango `^3.23.0` del spec; semver-major mismo).
  - `gray-matter@^4.0.3`.
  Ambas en `dependencies` (R3, R7 — runtime Node de Next).

## Archivos creados/modificados

- `src/lib/content-schema.ts` (nuevo, 1–43) — schema Zod
  `ProjectFrontmatterSchema`, tipos `ProjectFrontmatter`, `ProjectCategory`,
  `ProjectVideoProvider`, y constantes `PROJECT_CATEGORIES`,
  `PROJECT_VIDEO_PROVIDERS`.
- `src/lib/content.ts` (nuevo, 1–118) — loader: `Project` type,
  `getAllProjects`, `getProjectBySlug`, `__resetProjectsCache`,
  memoización singleton (R15), inyección de directorio vía
  `LUCIANO_CONTENT_DIR` (R18), formateo de errores multilínea (R12),
  detección de slug duplicado (R11), frontmatter ausente (R13),
  cálculo de `readingTime` (R9), orden `year desc / slug asc` (R10).
- `content/projects/luminor-ad.mdx` (nuevo) — fixture commercial 2024 featured.
- `content/projects/nocturne-mv.mdx` (nuevo) — fixture music-video 2024 featured.
- `content/projects/silent-room.mdx` (nuevo) — fixture narrative 2023.
- `content/projects/kinetic-glyphs.mdx` (nuevo) — fixture motion-graphics 2022 featured.
- `tests/fixtures/content/projects/alpha-2024.mdx` (nuevo) — válido, motion-graphics 2024.
- `tests/fixtures/content/projects/bravo-2024.mdx` (nuevo) — válido, commercial 2024 (desempate slug).
- `tests/fixtures/content/projects/charlie-2022.mdx` (nuevo) — válido, music-video 2022.
- `tests/fixtures/invalid-year/projects/bad.mdx` (nuevo) — `year` como string.
- `tests/fixtures/invalid-category/projects/bad.mdx` (nuevo) — `category: "documentary"`.
- `tests/fixtures/invalid-slug/projects/bad.mdx` (nuevo) — `slug: "NotKebab"`.
- `tests/fixtures/no-frontmatter/projects/empty.mdx` (nuevo) — sin `---`.
- `tests/fixtures/duplicates/projects/dup-a.mdx` + `dup-b.mdx` (nuevos) — slug repetido.
- `tests/content-schema.test.ts` (nuevo) — 9 tests del schema en aislamiento.
- `tests/content-loader.test.ts` (nuevo) — 12 tests del loader contra fixtures.
- `package.json` / `package-lock.json` — añade `zod` y `gray-matter` en `dependencies`.
- `specs/content_schema/tasks.md` — checkboxes T1..T14 marcadas `[x]`.

## Trazabilidad R<n> → archivo/test

| Req | Cobertura |
|-----|-----------|
| R1  | 4 fixtures `.mdx` en `content/projects/`. Verificado indirectamente por `npm run build` (lee el dir real). |
| R2  | Un fixture por cada valor de `category`: `luminor-ad` (commercial), `nocturne-mv` (music-video), `silent-room` (narrative), `kinetic-glyphs` (motion-graphics). |
| R3  | `src/lib/content-schema.ts` + `tests/content-schema.test.ts::it("accepts a valid frontmatter object")` y los 7 casos `rejects ...`. |
| R4  | `ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>` exportado en `src/lib/content-schema.ts:41`. `Project` en `src/lib/content.ts:11` lo extiende. `npm run typecheck` lo enforce. |
| R5  | `ProjectCategory` y `ProjectVideoProvider` en `src/lib/content-schema.ts:42-43`. Typecheck los valida. |
| R6  | `PROJECT_CATEGORIES` en `src/lib/content-schema.ts:3-8`. Test: `tests/content-schema.test.ts::it("exports PROJECT_CATEGORIES with the four documented values in order")`. |
| R7  | `getAllProjects` en `src/lib/content.ts:104`. Test: `tests/content-loader.test.ts::it("returns one Project per valid .mdx fixture")`. |
| R8  | `getProjectBySlug` en `src/lib/content.ts:110`. Tests: `it("getProjectBySlug returns the matching project")`, `it("getProjectBySlug returns null for an unknown slug")`. |
| R9  | `Project` type + `computeReadingTime` en `src/lib/content.ts:11,23-29`. Test: `it("includes body as a non-empty string and readingTime >= 1 on each project")`. |
| R10 | Sort en `src/lib/content.ts:97-100`. Test: `it("orders projects by year desc, slug asc on tie")`. |
| R11 | Loop `seenSlugs` en `src/lib/content.ts:90-96`. Test: `it("throws on duplicate slugs listing both files and 'duplicate slug'")`. |
| R12 | `safeParse` + formatter en `src/lib/content.ts:60-72`. Tests: `it("throws on invalid frontmatter mentioning file path and field")` (year), `it("throws on invalid category mentioning the field")`, `it("throws on invalid slug mentioning the field")`. |
| R13 | Guard `trimStart().startsWith("---")` + `Object.keys(parsed.data).length === 0` en `src/lib/content.ts:44-58`. Test: `it("throws on missing frontmatter mentioning the file and 'missing frontmatter'")`. |
| R14 | `if (slug === "") return null;` en `src/lib/content.ts:111`. Test: `it("getProjectBySlug returns null for an empty string")`. |
| R15 | Singleton `let cache: Project[] \| null = null;` en `src/lib/content.ts:15` + dispatch en `getAllProjects`. Test: `it("memoizes results across calls within the same process")` (referential equality `toBe`). |
| R16 | Revisión manual: `grep -rn "mdx-js\|next-mdx-remote\|compileMDX" src/lib/` retorna vacío. Cero imports de renderers MDX. (T12) |
| R17 | Cobertura completa en `tests/content-loader.test.ts` (12 tests) + `tests/content-schema.test.ts` (9 tests). Total: 21 tests nuevos, 34 totales en el proyecto. |
| R18 | Env var `LUCIANO_CONTENT_DIR` en `src/lib/content.ts:17-21`. Tests setean con `vi.stubEnv` apuntando a `tests/fixtures/<categoria>/projects/`. Ningún test mockea `fs`/`path` (verificado por lectura de `tests/content-loader.test.ts`). Default `content/projects/` intacto: `npm run build` lee el directorio real sin cambios. |

## Decisiones y desvíos

- **`zod` resolved a `^3.25.76` en `package.json`**, no a `^3.23.0` exactamente como pedía T1. El semver es compatible (`^3.23.0` admite cualquier `3.x` ≥ 3.23.0), y npm registró la versión instantánea más reciente que ya estaba en el lockfile candidato. Sin impacto funcional: la API usada (`z.object`, `z.enum`, `safeParse`, `z.infer`) es la misma de la 3.23.
- **Mensaje del formatter de errores Zod**: el spec menciona `expected`/`received` opcional. Zod v3 expone esa info en `issue.code` + propiedades por subtipo (e.g. `invalid_type`), pero el `issue.message` ya contiene una versión legible que incluye esa información (`Expected number, received string`). Por simplicidad y consistencia entre todos los tipos de issue (enum/regex/min/max), el formatter incluye solo `field:` y `message:`. Cumple R12 (path + razón) y los tests de error pasan.
- **No hubo desvíos de scope.** No se tocaron archivos fuera de `src/lib/`, `tests/`, `content/`, `package.json`, `package-lock.json`, `specs/content_schema/tasks.md` y `progress/`.

## Pendiente para el reviewer

- Confirmar manualmente R16 (no MDX render leak): `grep -rn "mdx-js\|next-mdx-remote\|compileMDX" src/lib/` debe seguir devolviendo vacío.
- Validar que el formato de mensaje de error de Zod (`field: <path>\n  message: <msg>`) cumple R12 a satisfacción del proyecto (la información de Zod sobre `expected`/`received` viaja embebida dentro del `message` y se asserta en los tests).
- Revisar que la versión de `zod` (`^3.25.76`) es aceptable (semver-compatible con `^3.23.0` del spec).
- Confirmar que los thumbnails de los fixtures de producción (rutas `/thumbnails/...jpg`) no necesitan archivos reales para esta feature; el spec (Decisión 10) lo deja explícito.
