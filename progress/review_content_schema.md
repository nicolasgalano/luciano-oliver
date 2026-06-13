# Review content_schema

## Veredicto
APPROVE

## Trazabilidad R<n> → verificación

- R1 → `content/projects/{luminor-ad,nocturne-mv,silent-room,kinetic-glyphs}.mdx` (4 fixtures con frontmatter válido + body MDX no vacío). Verificado por `npm run build` que lee el dir real. **PASS**.
- R2 → Un fixture por cada valor del enum `category`: `luminor-ad` (commercial), `nocturne-mv` (music-video), `silent-room` (narrative), `kinetic-glyphs` (motion-graphics). **PASS**.
- R3 → `src/lib/content-schema.ts:17-38` (`ProjectFrontmatterSchema` con los 12 campos y constraints exactas del spec). Cubierto por `tests/content-schema.test.ts::"accepts a valid frontmatter object"` + los 7 casos `rejects ...` (slug kebab, year non-integer, year > current+1, category enum, videoProvider enum, thumbnail malformada, summary > 280). **PASS**.
- R4 → `ProjectFrontmatter = z.infer<...>` exportado en `content-schema.ts:40`; `Project` en `content.ts:10` lo extiende. Enforce por `npm run typecheck` (verde). **PASS**.
- R5 → `ProjectCategory` y `ProjectVideoProvider` exportados en `content-schema.ts:41-42` derivados de las constantes con `(typeof X)[number]`. **PASS**.
- R6 → `PROJECT_CATEGORIES` en `content-schema.ts:3-8` como `readonly` tuple. Cubierto por `tests/content-schema.test.ts::"exports PROJECT_CATEGORIES with the four documented values in order"`. **PASS**.
- R7 → `getAllProjects()` en `content.ts:106-111`. Cubierto por `tests/content-loader.test.ts::"returns one Project per valid .mdx fixture"`. **PASS**.
- R8 → `getProjectBySlug(slug)` en `content.ts:113-116`. Cubierto por `"getProjectBySlug returns the matching project"` + `"… returns null for an unknown slug"`. **PASS**.
- R9 → Tipo `Project` (`content.ts:10-13`) extiende frontmatter con `body: string` y `readingTime: number`; `computeReadingTime` calcula `max(1, round(words/200))` (strip de bloques de código). Cubierto por `"includes body as a non-empty string and readingTime >= 1 on each project"`. **PASS**.
- R10 → Sort en `content.ts:98-101` (`year` desc, desempate `slug.localeCompare` asc). Cubierto por `"orders projects by year desc, slug asc on tie"` (alpha-2024 antes que bravo-2024, ambos antes que charlie-2022). **PASS**.
- R11 → Map `seenSlugs` en `content.ts:36,76-81,90-96`; mensaje `duplicate slug "<slug>" in files: <a>, <b>`. Cubierto por `"throws on duplicate slugs listing both files and 'duplicate slug'"` (asserta `dup-a.mdx` y `dup-b.mdx`). **PASS**.
- R12 → `safeParse` + formatter multilinea en `content.ts:58-72` (incluye ruta relativa + `field:` + `message:`). Cubierto por tres tests independientes (`invalid-year`, `invalid-category`, `invalid-slug`) cada uno asertando el archivo + nombre del campo. Nota: el formatter no incluye literalmente `expected:`/`received:` separados, pero esos datos viajan dentro de `issue.message` (e.g. `Expected number, received string`) — el implementer lo documenta y el spec lo admite. **PASS**.
- R13 → Doble guarda en `content.ts:44-48` (`trimStart().startsWith("---")`) y `:52-56` (`Object.keys(parsed.data).length === 0`); ambos lanzan con `missing frontmatter`. Cubierto por `"throws on missing frontmatter mentioning the file and 'missing frontmatter'"`. **PASS**.
- R14 → `if (slug === "") return null;` en `content.ts:114`. Cubierto por `"getProjectBySlug returns null for an empty string"`. **PASS**.
- R15 → Singleton `let cache: Project[] | null = null;` (`content.ts:15`) + dispatch en `getAllProjects`. Cubierto por `"memoizes results across calls within the same process"` con `expect(second).toBe(first)` (referential equality). **PASS**.
- R16 → `grep -rn "mdx-js\|next-mdx-remote\|compileMDX" src/lib/` retorna vacío. El `body` se preserva como string raw (`parsed.content` de gray-matter). **PASS**.
- R17 → 9 tests en `content-schema.test.ts` + 12 tests en `content-loader.test.ts` cubren todos los puntos del listado del spec. **PASS**.
- R18 → Inyección vía env var `LUCIANO_CONTENT_DIR` (`content.ts:17-22`); tests usan `vi.stubEnv` apuntando a fixtures reales bajo `tests/fixtures/...`; ningún `vi.mock("node:fs")` ni similares. Default `content/projects/` intacto (verificado por `npm run build` real). Helper `__resetProjectsCache` exportado para tests. **PASS**.

## Verificación del entorno

- `./init.sh`: **PASS** — todos los pasos verdes:
  - node v20.19.5, npm 10.8.2.
  - Archivos base y specs presentes.
  - feature_list.json válido (13 features, 1 in_progress).
  - `npm run typecheck`: exit 0, sin errores.
  - `npm run lint`: exit 0, "No ESLint warnings or errors".
  - `npm test`: 34/34 tests verdes (6 archivos), incluidos los 21 nuevos de la feature.
- `npm run build` (ejecutado adicional): exit 0, compiled successfully en 727ms, 4 rutas estáticas generadas, sin warnings.

## Observaciones

- **Decisiones de diseño respetadas**: memoización singleton, env var de override no documentada en API pública, helper `__resetProjectsCache` con prefijo `__` para señalar uso interno, separación clara de fixtures de producción vs. fixtures de test, fixtures inválidos aislados en subcarpetas hermanas para que cada test apunte a un único caso problemático.
- **Deps añadidas**: `zod@^3.25.76` y `gray-matter@^4.0.3` en `dependencies` (correcto: runtime Node de Next, no devDependencies). El bump de `zod` `^3.23.0 → ^3.25.76` es semver-compatible y el implementer lo documenta en `progress/impl_content_schema.md`; sin impacto funcional. No se introdujeron parsers MDX (R16 respetado).
- **Manejo de errores**: mensajes multilínea legibles, ruta relativa al cwd, `field:` con dot-path Zod, `message:` con razón legible. Slug duplicados se reportan agrupados al final del loop con todos los archivos involucrados. Build de Next falla con mensaje accionable.
- **El loader NO renderiza MDX**: verificado por grep y por revisión del código. `body` queda como string raw de `parsed.content`. Frontera limpia para feature #8.
- **Limpieza**: cero `console.log`, cero `// TODO`, cero `any`, único `as` es `as const` en las tuplas de enums (alineado con `docs/conventions.md`). Sin archivos temporales en `git status`.
- **Arquitectura**: `src/lib/content.ts` confina `fs`/`process.cwd()` a la capa de dominio; ningún Client Component lo importa (no aplica todavía: solo existen el scaffold y `Container`/`Stack`).
- **Tests**: el conjunto de 9 schema + 12 loader cubre todos los caminos críticos (frontmatter inválido por 3 campos representativos, slug inexistente, slug vacío, ordenamiento con desempate, duplicados, no-frontmatter, body, readingTime, memoización). La cobertura por campo individual no es exhaustiva (e.g. no hay test específico para `title` vacío, `tags` no-array, `featured` no-bool, etc.) pero esos paths comparten exactamente la misma rama de error (`safeParse` falla → mismo formatter), por lo que la cobertura del path de error está garantizada. Aceptable.
- **Checkpoints CHECKPOINTS.md aplicables**: C2 (1 sola in_progress), C3 (sin `any`, sin `console.log`, sin `"use client"` injustificado, deps documentadas en spec), C4 (typecheck/lint/test/build verdes, fixtures reales sin mocks de fs), C6 (specs completas con EARS, tasks 14/14, R1-R18 con cobertura) — todos PASS.

## Cambios requeridos (si REJECT)
N/A — APPROVE.
