# Tasks — about_page

Feature id: 10

Orden de ejecución: de T1 a T11. Cada task es atómica y referencia los
requirements que cubre. El implementer marca `[x]` al completar cada una.

---

- [x] T1 — Agregar `ToolItemSchema`, `AboutFrontmatterSchema`, `AboutFrontmatter`
  y `ToolItem` a `src/lib/content-schema.ts`. Reutilizar la constante
  `THUMBNAIL_PATTERN` existente para validar el campo `photo`.
  Cubre: R1, R2.

- [x] T2 — Agregar el tipo `AboutContent` y la función `getAboutContent()` a
  `src/lib/content.ts`. La función lee `content/about.mdx` via `readFileSync`,
  parsea con `gray-matter`, valida con `AboutFrontmatterSchema` y lanza error
  con archivo + campo si falla. Path overrideable por
  `process.env.LUCIANO_ABOUT_FILE`. Si el archivo no existe, el error de
  `readFileSync` burbujea con el path.
  Cubre: R1, R2, R20.

- [x] T3 — Crear el fixture `tests/fixtures/content/about.mdx` con frontmatter
  válido (name, role, photo, photoAlt, summary, tools con al menos 4 ítems,
  clients con al menos 2 nombres) y un body de dos párrafos separados por
  `\n\n`.
  Cubre: R18, R19.

- [x] T4 — Crear `tests/about-content.test.ts` que:
  (a) apunte a `tests/fixtures/content/about.mdx` vía
      `LUCIANO_ABOUT_FILE` env var,
  (b) verifique que `getAboutContent()` devuelve `name`, `tools` (array
      con >= 1 ítem) y `clients` (array con >= 1 ítem),
  (c) verifique que frontmatter inválido lanza Error con nombre de campo.
  Cubre: R19, R2.

- [x] T5 — Crear `content/about.mdx` con el contenido real de Luciano Oliver:
  frontmatter completo (photo apuntando a `/about/luciano-oliver.jpg` como
  placeholder hasta tener el asset real), herramientas canónicas (After
  Effects, Premiere Pro, DaVinci Resolve, Cinema 4D, Moho, Audition),
  clientes representativos, y bio de al menos dos párrafos.
  Cubre: R7, R8, R9.

- [x] T6 — Crear `src/components/about/ToolsGrid.tsx` (Server Component).
  Props: `{ tools: ToolItem[] }`. Grid de 2 columnas en mobile, 3 en `sm:`,
  4 en `md:`. Cada ítem: `<article>` con `<img alt="">` opcional + nombre en
  `<span>`. Named export `ToolsGrid`.
  Cubre: R7, R8, R10, R17.

- [x] T7 — Crear `src/components/about/ClientsList.tsx` (Server Component).
  Props: `{ clients: string[] }`. Renderiza `<ul>` con un `<li>` por
  cliente, texto plano. Named export `ClientsList`.
  Cubre: R9, R11.

- [x] T8 — Crear `src/app/about/page.tsx` (Server Component). Exporta
  `generateMetadata` (usa `summary` para description, construye title como
  `"Sobre mí — {name}"`) y `default function AboutPage`. Estructura:
  `<main id="main-content">` > `<Container>` > secciones condicionales de
  foto+bio (`<h1>` para nombre, `<h2>` para secciones), herramientas y
  clientes. La foto se renderiza con `next/image` usando `photoAlt` del
  frontmatter. Bio partida por `\n\n` en `<p>`. Headings de sección son
  `<h2>`. Secciones vacías no se renderizan.
  Cubre: R3, R4, R5, R6, R7, R9, R10, R11, R12, R13, R14, R15, R16.

- [x] T9 — Crear `tests/about-page.test.tsx` que:
  (a) mockee `getAboutContent` para devolver el contenido del fixture
      (o use `LUCIANO_ABOUT_FILE` si se prefiere sin mock),
  (b) verifique que el `<h1>` contiene el nombre del autor (R5),
  (c) verifique que el heading "Herramientas" está presente cuando
      `tools` no está vacío (R7),
  (d) verifique que el heading "Clientes" está presente cuando
      `clients` no está vacío (R9),
  (e) verifique que la foto tiene `alt` no vacío (R4, R15),
  (f) verifique que el `<main>` tiene `id="main-content"` (R14).
  Cubre: R4, R5, R7, R9, R14, R15, R18.

- [x] T10 — Verificar que `./init.sh` termina sin errores (typecheck + lint +
  build + tests verdes). Corregir cualquier error de TypeScript o lint que
  aparezca durante la implementación.
  Cubre: R2, R3, R12.

- [x] T11 — Documentar trazabilidad en `progress/impl_about_page.md`:
  tabla R<n> → nombre del test y describe/it que lo cubre.
  Cubre: todos los R definidos en requirements.md.
