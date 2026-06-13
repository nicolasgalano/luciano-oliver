# project_detail_page — Tasks

> Checklist ejecutable. El `implementer` marca `[x]` al cierre de
> cada task. El `reviewer` rechaza si quedan `[ ]` sin justificación
> o si falta cobertura de algún `R<n>` declarado en
> `requirements.md`. Cada task referencia los `R<n>` que cubre.
>
> Orden recomendado: fixtures de test → componente `<ProjectDetail>`
> → ruta `/work/[slug]/page.tsx` → tests → verificaciones de
> invariantes (greps) → verificación final. No empezar la página
> hasta tener el componente listo (typecheck guía el orden). No
> empezar los tests hasta tener fixtures, ruta y componente listos.

---

## Fixtures de test

- [x] **T1 — Crear subset `tests/fixtures/content/projects/detail-three/`
  con 3 archivos `.mdx` válidos.** Crear los tres archivos según
  `design.md` §"Fixtures de test" / R23:
  - `delta-2025.mdx`: `slug: "delta-2025"`, `year: 2025`,
    `category: "commercial"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij1"`, `thumbnail: "/thumbnails/delta.jpg"`,
    `tags: ["test"]`, `featured: true`, `title: "Delta 2025"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Delta fixture
    for detail page."`. Body: **dos párrafos separados por línea
    en blanco** (literal):
    ```
    Primer párrafo del proyecto Delta.

    Segundo párrafo del proyecto Delta.
    ```
  - `echo-2024.mdx`: `slug: "echo-2024"`, `year: 2024`,
    `category: "music-video"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij2"`, `thumbnail: "/thumbnails/echo.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "Echo 2024"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Echo fixture
    for detail page."`. Body: `"Body."`.
  - `foxtrot-2023.mdx`: `slug: "foxtrot-2023"`, `year: 2023`,
    `category: "motion-graphics"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij3"`, `thumbnail: "/thumbnails/foxtrot.jpg"`,
    `tags: ["test"]`, `featured: false`, `title: "Foxtrot 2023"`,
    `role: "Editor"`, `client: "Test"`, `summary: "Foxtrot
    fixture for detail page."`. Body: `"Body."`.

  Verificar que los tres pasen `ProjectFrontmatterSchema` (correr
  `npm run typecheck` y/o un quick render de los tests existentes
  que apuntan a este FIXTURE_ROOT). El orden determinista esperado
  tras `getAllProjects()` es `[delta-2025, echo-2024,
  foxtrot-2023]` (year desc). Cubre: **R23, R27**.

- [x] **T2 — Crear subset `tests/fixtures/content/projects/detail-todo/`
  con 1 archivo `.mdx` (placeholders TODO).** Crear el archivo
  según `design.md` §"Fixtures de test" / R23:
  - `lima-2026.mdx`: `slug: "lima-2026"`, `year: 2026`,
    `category: "narrative"`, `videoProvider: "youtube"`,
    `videoId: "abcdefghij9"`, `thumbnail: "/thumbnails/lima.jpg"`,
    `tags: []`, `featured: false`, `title: "Lima 2026"`,
    `role: "TODO: confirmar"`, `client: "TODO"`, `summary: "TODO
    — resumen breve del proyecto."`. Body: `"TODO — cuerpo del
    proyecto (proceso, herramientas, créditos)."`.

  Verificar que el archivo pase `ProjectFrontmatterSchema`. Cubre:
  **R23, R27**.

---

## Componente reutilizable

- [x] **T3 — Crear `src/components/project-detail/ProjectDetail.tsx`
  (Server Component).** Sin `"use client"`. Implementar según
  `design.md` §"Firmas / contratos clave":
  - Imports:
    - `Link` de `next/link`,
    - `Stack` de `@/components/Stack`,
    - `VideoEmbed` de `@/components/video-embed/VideoEmbed`,
    - `CATEGORY_LABELS_ES` de `@/lib/content-schema`,
    - `type { Project }` de `@/lib/content`.
  - Helpers internos no exportados (mismo archivo):
    ```ts
    function isPlaceholder(value: string): boolean {
      return value.trim().toLowerCase().startsWith("todo");
    }

    function splitBodyParagraphs(body: string): string[] {
      return body
        .split(/\n{2,}/u)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    }
    ```
  - Tipo de props: `type ProjectDetailProps = { project: Project;
    nextProject: Project; }`.
  - Componente: `export function ProjectDetail({ project,
    nextProject }: ProjectDetailProps) { ... }`.
  - Calcular en el render: `showRole = !isPlaceholder(project.role)`,
    `showClient = !isPlaceholder(project.client)`, `showTags =
    project.tags.length > 0`, `paragraphs =
    splitBodyParagraphs(project.body)`.
  - Render: `<Stack direction="column" gap="10">` envolvente con
    los siguientes hijos en orden:
    1. `<h1 data-testid="project-detail-title" className="font-display
       text-4xl md:text-6xl font-semibold tracking-tight
       text-text">{project.title}</h1>`.
    2. `<dl data-testid="project-detail-metadata" className="grid
       grid-cols-1 gap-y-2 md:grid-cols-[max-content_1fr]
       md:gap-x-6 font-body text-base md:text-lg">` con:
       - `{showRole && <><dt className="font-medium text-text-muted">Rol</dt>
         <dd className="text-text">{project.role}</dd></>}`,
       - `{showClient && <><dt ...>Cliente</dt><dd ...>{project.client}</dd></>}`,
       - SIEMPRE: `<dt>Año</dt><dd>{project.year}</dd>`,
       - SIEMPRE: `<dt>Categoría</dt><dd>{CATEGORY_LABELS_ES[project.category]}</dd>`,
       - `{showTags && <><dt>Etiquetas</dt><dd>{project.tags.join(", ")}</dd></>}`.
    3. `<VideoEmbed provider={project.videoProvider}
       videoId={project.videoId} title={project.title}
       thumbnail={project.thumbnail} autoplay={false} loop={false}
       muted={false} controls={true} />`.
    4. `{paragraphs.length > 0 && <section
       data-testid="project-detail-body" className="flex flex-col
       gap-4 font-body text-base md:text-lg text-text">
       {paragraphs.map((p, i) => <p key={i}>{p}</p>)}</section>}`.
    5. `<Link href={`/work/${nextProject.slug}`}
       data-testid="project-detail-next-link" className="group
       mt-8 inline-flex flex-col gap-1 text-text transition-colors
       duration-base ease-out hover:text-accent
       focus-visible:text-accent">` con dos `<span>`:
       - `<span className="text-xs md:text-sm uppercase
         tracking-wide text-text-muted group-hover:text-accent">
         Próximo proyecto</span>`,
       - `<span className="font-display text-2xl md:text-3xl
         font-medium">{nextProject.title}{" "}<span
         aria-hidden="true">→</span></span>`.
  - **No** importar de `content/`. **No** usar `fs`. **No**
    importar `getAllProjects` ni `getProjectBySlug` (es el caller
    quien resuelve los proyectos).
  - **No** introducir `<main>` ni `<header>` ni `<footer>`.
  Cubre: **R5, R6, R7, R8, R9, R10, R11, R12, R13, R17, R21,
  R22, R24, R26**.

---

## Ruta

- [x] **T4 — Crear `src/app/work/[slug]/page.tsx` (Server Component
  async).** Sin `"use client"`, sin `export const dynamic`.
  Implementación literal según `design.md` §"`src/app/work/[slug]/page.tsx`":
  - Imports:
    - `notFound` de `next/navigation`,
    - `type { Metadata }` de `next`,
    - `Container` de `@/components/Container`,
    - `ProjectDetail` de `@/components/project-detail/ProjectDetail`,
    - `getAllProjects, getProjectBySlug` de `@/lib/content`.
  - Tipos locales:
    ```ts
    type RouteParams = { slug: string };
    type PageProps = { params: Promise<RouteParams> };
    ```
  - `export async function generateStaticParams(): Promise<RouteParams[]>`
    que devuelve `getAllProjects().map((project) => ({ slug:
    project.slug }))`.
  - `export async function generateMetadata({ params }:
    PageProps): Promise<Metadata>` que:
    - `await`ea `params` → `slug`,
    - llama `getProjectBySlug(slug)`; si `null`, devuelve `{}`,
    - calcula `description = project.summary.trim().toLowerCase().startsWith("todo")
      ? undefined : project.summary`,
    - devuelve `{ title: project.title, description, openGraph: {
      title: project.title, description } }`.
  - `export default async function ProjectDetailPage({ params }:
    PageProps)`:
    - `const { slug } = await params;`,
    - `const projects = getAllProjects();`,
    - `const index = projects.findIndex((p) => p.slug === slug);`,
    - `if (index === -1) notFound();`,
    - `const project = projects[index];`,
    - `const nextProject = projects[(index + 1) % projects.length];`,
    - render: `<Container size="default" as="section"
      className="mt-12 md:mt-16"><ProjectDetail project={project}
      nextProject={nextProject} /></Container>`.
  - NO incluir `<main>` (el layout global ya lo provee).
  - NO leer del filesystem directamente (`getAllProjects()` lo
    hace en `lib/`).
  - NO consumir `searchParams`.
  Cubre: **R1, R2, R3, R4, R14, R15, R16, R17, R18, R26**.

---

## Tests automáticos

- [x] **T5 — Crear `tests/project-detail-page.test.tsx`.** Estructura
  según `design.md` §"Patrón de los tests":
  - Imports:
    - `path` de `node:path`,
    - `{ afterEach, beforeEach, describe, expect, it, vi }` de
      `vitest`,
    - `{ cleanup, render, screen }` de
      `@testing-library/react`,
    - default `ProjectDetailPage` + named `generateMetadata,
      generateStaticParams` de `@/app/work/[slug]/page`,
    - `{ __resetProjectsCache }` de `@/lib/content`.
  - **`vi.mock("next/navigation", ...)` a nivel de archivo** (ver
    Decisión 10 del design):
    ```ts
    vi.mock("next/navigation", () => ({
      notFound: vi.fn(() => {
        throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
      }),
    }));
    ```
  - Constante: `const FIXTURE_ROOT = path.resolve(__dirname,
    "fixtures", "content", "projects");`.
  - Helpers:
    ```ts
    function setFixtureDir(subset: string): void {
      vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
      __resetProjectsCache();
    }

    function installMatchMedia(matchesReducedMotion: boolean): void {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: (query: string): MediaQueryList => ({
          matches: query.includes("prefers-reduced-motion")
            ? matchesReducedMotion
            : false,
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn().mockReturnValue(true),
        }),
      });
    }

    async function renderPage(slug: string) {
      const element = await ProjectDetailPage({
        params: Promise.resolve({ slug }),
      });
      return render(element);
    }
    ```
  - `describe("<ProjectDetailPage>", () => { ... })` con
    `beforeEach(() => { installMatchMedia(false); })` y
    `afterEach(() => { cleanup(); vi.unstubAllEnvs();
    __resetProjectsCache(); vi.clearAllMocks(); })`.
    NOTA: usar `vi.clearAllMocks()` (no `vi.restoreAllMocks()`)
    para preservar el mock de `next/navigation` a través de
    tests. El reset del cache de proyectos es lo importante; el
    mock de `notFound` debe quedar activo.
  - **Tests (10 casos):**

    1. `it("generateStaticParams returns one entry per project fixture", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const params = await generateStaticParams();
       expect(params).toHaveLength(3);
       const slugs = params.map((p) => p.slug).sort();
       expect(slugs).toEqual(["delta-2025", "echo-2024", "foxtrot-2023"]);
       ```
       Cubre: **R3**.

    2. `it("renders the title and the video embed when slug is valid", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const { container } = await renderPage("delta-2025");
       const h1 = screen.getByTestId("project-detail-title");
       expect(h1.textContent).toBe("Delta 2025");
       const iframe = container.querySelector("iframe");
       expect(iframe).not.toBeNull();
       expect(iframe!.getAttribute("src") ?? "").toContain("abcdefghij1");
       expect(iframe!.getAttribute("src") ?? "").toContain("youtube-nocookie.com");
       expect(iframe!.getAttribute("src") ?? "").not.toContain("autoplay=1");
       const nextLink = screen.getByTestId("project-detail-next-link");
       expect(nextLink.getAttribute("href")).toBe("/work/echo-2024");
       expect(nextLink.textContent ?? "").toMatch(/próximo proyecto/i);
       ```
       Cubre: **R5, R6, R7, R8 (next no cíclico aquí), R9**.

    3. `it("invokes notFound when the slug does not exist", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const navigation = await import("next/navigation");
       await expect(renderPage("does-not-exist")).rejects.toThrow(/404/);
       expect(vi.mocked(navigation.notFound)).toHaveBeenCalledTimes(1);
       ```
       Cubre: **R4**.

    4. `it("renders metadata rows for fields that are not TODO placeholders", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const { container } = await renderPage("delta-2025");
       const dl = screen.getByTestId("project-detail-metadata");
       const text = dl.textContent ?? "";
       expect(text).toContain("Rol");
       expect(text).toContain("Editor");
       expect(text).toContain("Cliente");
       expect(text).toContain("Test");
       expect(text).toContain("Año");
       expect(text).toContain("2025");
       expect(text).toContain("Categoría");
       expect(text).toContain("Publicidad"); // mapeo ES de "commercial"
       expect(text).toContain("Etiquetas");
       expect(text).toContain("test");
       // estructura semántica
       expect(dl.tagName).toBe("DL");
       expect(dl.querySelectorAll("dt").length).toBeGreaterThanOrEqual(5);
       expect(dl.querySelectorAll("dd").length).toBeGreaterThanOrEqual(5);
       ```
       Cubre: **R12 (rama valores reales), R13**.

    5. `it("hides metadata rows whose value starts with TODO", async () => { ... })`:
       ```ts
       setFixtureDir("detail-todo");
       const { container } = await renderPage("lima-2026");
       const dl = screen.getByTestId("project-detail-metadata");
       const text = dl.textContent ?? "";
       expect(text).not.toContain("Rol");
       expect(text).not.toContain("Cliente");
       expect(text).not.toContain("Etiquetas");
       expect(text).not.toContain("TODO");
       expect(text).toContain("Año");
       expect(text).toContain("2026");
       expect(text).toContain("Categoría");
       expect(text).toContain("Narrativa"); // mapeo ES de "narrative"
       ```
       Cubre: **R12 (rama placeholders)**.

    6. `it("renders the body as paragraphs split by blank lines", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const { container } = await renderPage("delta-2025");
       const body = screen.getByTestId("project-detail-body");
       const paragraphs = body.querySelectorAll("p");
       expect(paragraphs.length).toBe(2);
       expect(paragraphs[0].textContent).toBe("Primer párrafo del proyecto Delta.");
       expect(paragraphs[1].textContent).toBe("Segundo párrafo del proyecto Delta.");
       ```
       Cubre: **R10**.

    7. `it("cyclically links the last project to the first", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       await renderPage("foxtrot-2023");
       const nextLink = screen.getByTestId("project-detail-next-link");
       expect(nextLink.getAttribute("href")).toBe("/work/delta-2025");
       ```
       Cubre: **R8 (ciclo)**.

    8. `it("generateMetadata returns title and description from the project", async () => { ... })`:
       ```ts
       setFixtureDir("detail-three");
       const meta = await generateMetadata({
         params: Promise.resolve({ slug: "delta-2025" }),
       });
       expect(meta.title).toBe("Delta 2025");
       expect(meta.description).toBe("Delta fixture for detail page.");
       ```
       Cubre: **R14**.

    9. `it("generateMetadata omits description when summary starts with TODO", async () => { ... })`:
       ```ts
       setFixtureDir("detail-todo");
       const meta = await generateMetadata({
         params: Promise.resolve({ slug: "lima-2026" }),
       });
       expect(meta.title).toBe("Lima 2026");
       expect(meta.description).toBeUndefined();
       ```
       Cubre: **R15**.

    10. `it("generateMetadata returns empty metadata when slug does not exist", async () => { ... })`:
        ```ts
        setFixtureDir("detail-three");
        const meta = await generateMetadata({
          params: Promise.resolve({ slug: "does-not-exist" }),
        });
        expect(meta.title).toBeUndefined();
        expect(meta.description).toBeUndefined();
        ```
        Cubre: **R14 (rama slug inexistente)**.

  Cubre suite entera: **R19, R20**.

---

## Verificaciones de invariantes (greps y typecheck)

- [x] **T6 — Verificar que `<ProjectDetail>` solo se importa desde
  `src/app/work/[slug]/page.tsx` en esta feature.** Correr:
  ```
  grep -rn "ProjectDetail" src/
  ```
  Confirmar que aparece únicamente en:
  - `src/components/project-detail/ProjectDetail.tsx` (definición
    y export),
  - `src/app/work/[slug]/page.tsx` (consumo).

  NO debe aparecer en `src/app/page.tsx`, `src/app/work/page.tsx`,
  `src/app/not-found.tsx`, ni en ningún otro componente. Cubre:
  **R22** (estructural).

- [x] **T7 — Verificar que `<VideoEmbed>` y `<ProjectCard>` no
  fueron modificados.** Correr:
  ```
  git diff src/components/video-embed/VideoEmbed.tsx
  git diff src/components/project-card/ProjectCard.tsx
  git diff src/components/projects-grid/ProjectsGrid.tsx
  ```
  Cada uno debe devolver output vacío. Si alguno fue tocado,
  revertir y reportar `blocked` en
  `progress/impl_project_detail_page.md`. El spec prohíbe
  explícitamente modificar `<VideoEmbed>` (Notas para implementer
  primer bullet en requirements). Cubre: **R26**.

- [x] **T8 — Verificar que `src/app/work/[slug]/page.tsx` y
  `src/components/project-detail/ProjectDetail.tsx` NO incluyen
  `<main>` ni `"use client"`.** Correr:
  ```
  grep -n "<main" src/app/work/[slug]/page.tsx
  grep -n "use client" src/app/work/[slug]/page.tsx
  grep -n "<main" src/components/project-detail/ProjectDetail.tsx
  grep -n "use client" src/components/project-detail/ProjectDetail.tsx
  ```
  Cada uno debe devolver cero líneas. Cubre: **R2, R17, R26**.

- [x] **T9 — Verificar que el microcopy literal está correcto.**
  Correr:
  ```
  grep -n "Rol" src/components/project-detail/ProjectDetail.tsx
  grep -n "Cliente" src/components/project-detail/ProjectDetail.tsx
  grep -n "Año" src/components/project-detail/ProjectDetail.tsx
  grep -n "Categoría" src/components/project-detail/ProjectDetail.tsx
  grep -n "Etiquetas" src/components/project-detail/ProjectDetail.tsx
  grep -n "Próximo proyecto" src/components/project-detail/ProjectDetail.tsx
  ```
  Cada uno debe devolver al menos una línea. Adicionalmente:
  ```
  grep -rn '"Next "' src/ --include="*.tsx"
  grep -rn ">Next<" src/
  grep -rn '"Previous"' src/ --include="*.tsx"
  ```
  Cada uno debe devolver cero líneas (no debe quedar inglés
  residual de "Next/Previous"). Cubre: **R24**.

- [x] **T10 — Verificar que NO se instalaron dependencias nuevas.**
  Correr:
  ```
  git diff package.json package-lock.json
  ```
  El diff debe estar vacío. Si por error se instaló
  `next-mdx-remote`, `@next/mdx`, `react-markdown`, `mdx-bundler`
  o cualquier paquete relacionado con MDX/markdown, desinstalarlo
  y revertir. Adicionalmente:
  ```
  grep -rn "next-mdx-remote\|@next/mdx\|mdx-bundler\|react-markdown" src/
  ```
  Debe devolver cero líneas (no debe haber imports de librerías
  no instaladas tampoco). Cubre: **R29**.

- [x] **T11 — Verificar que `content/projects/` NO fue modificado.**
  Correr:
  ```
  git diff content/projects/
  ```
  Debe devolver output vacío. Los 4 fixtures de producción
  (`correccion-de-color.mdx`, `short-3d-horror-animation.mdx`,
  `bismarck-sabaton-lyrics-video.mdx`,
  `transformers-fan-made-intro.mdx`) permanecen exactamente como
  estaban antes de la feature. Cubre: **R28**.

- [x] **T12 — Verificar que las rutas `/work/<slug>` están
  habilitadas como estáticas.** Tras `npm run build`, inspeccionar
  el output: deben aparecer 4 entradas estáticas
  (`/work/correccion-de-color`, `/work/short-3d-horror-animation`,
  `/work/bismarck-sabaton-lyrics-video`,
  `/work/transformers-fan-made-intro`), todas marcadas con `●`
  (static prerendered) o `○` (static) — NO con `λ` (dynamic). Si
  alguna aparece como dynamic, revisar que `page.tsx` no exporte
  `dynamic = "force-dynamic"` ni consuma `searchParams`. Cubre:
  **R18, R25**.

---

## Verificación final

- [x] **T13 — Ejecutar `./init.sh` y confirmar PASS.** Typecheck
  cero errores, lint cero warnings, todos los tests verdes
  (incluido el nuevo `tests/project-detail-page.test.tsx` con 10
  `it(...)`), `npm run build` exit 0. El número total de tests
  debe crecer en exactamente 10 respecto a la baseline
  post-projects_grid (88 tests → 98 tests). Si falla cualquier
  paso, ANOTAR en `progress/impl_project_detail_page.md` y parar
  con status `blocked`. Cubre: **R25**.

- [x] **T14 — Smoke test manual (Nivel 5).** Ejecutar
  `npm run build && npm start`, y para cada una de las 4 URLs de
  producción (`http://localhost:3000/work/correccion-de-color`,
  `/work/short-3d-horror-animation`,
  `/work/bismarck-sabaton-lyrics-video`,
  `/work/transformers-fan-made-intro`) verificar con checklist en
  `progress/impl_project_detail_page.md`:
  - Header arriba (sticky), logo "Luciano Oliver" izquierda, nav
    "Trabajo/Sobre mí/Contacto" derecha. Active link **"Trabajo"**
    resaltado (estamos en `/work/...`).
  - `<h1>` con el título del proyecto debajo del header,
    alineado al margen izquierdo del container `default`.
  - Bloque metadata visible: **solo "Año" y "Categoría"** (los
    fixtures actuales tienen `role: "TODO: confirmar"` y `client:
    "TODO"` que se ocultan; `tags: []` también se oculta). El
    visitante NO debe ver el string literal "TODO" en ningún
    lugar.
  - `<VideoEmbed>` renderiza un `<iframe>` con src apuntando a
    `https://www.youtube-nocookie.com/embed/<videoId>?rel=0&modestbranding=1`
    SIN `autoplay=1`. El iframe muestra el poster del video con
    botón de play de YouTube; el video NO empieza solo.
  - Body como un único `<p>` con texto `"TODO — cuerpo del
    proyecto (proceso, herramientas, créditos)."` (el body se
    renderiza tal cual; la política de R12 aplica solo a `role` y
    `client`, no al body).
  - Enlace al pie "Próximo proyecto" con dos líneas tipográficas:
    arriba `"PRÓXIMO PROYECTO"` (uppercase, muted, pequeño),
    abajo el título del próximo proyecto con flecha `→`. El href
    apunta al siguiente slug en orden cíclico (todos year=2026,
    desempate por slug asc: bismarck → correccion → short →
    transformers → bismarck).
  - Click en el link al pie: navega al siguiente proyecto sin
    errores.
  - Click en el último proyecto del ciclo
    (`transformers-fan-made-intro`) en el link "Próximo proyecto":
    navega a `bismarck-sabaton-lyrics-video` (vuelta al primero,
    ciclo cerrado).
  - URL inventada (`/work/does-not-exist`): renderiza 404 con
    layout global (`<SiteHeader>` + 404 content + `<SiteFooter>`).
  - Tab desde top: foco visible en skip link → logo → nav links →
    iframe del video (focusable por default del browser, ring
    visible alrededor del iframe) → link "Próximo proyecto" del
    pie → footer. Sin trampas, sin elementos saltados.
  - Resize a < 768px: layout en columna única, metadata en una
    columna (label arriba, valor debajo), tipografía del h1
    reducida (`text-4xl`), player ocupa todo el ancho.
  - Resize a md (≥ 768px): metadata en grid 2 columnas (label
    izquierda, valor derecha), h1 a `text-6xl`.
  - Console del browser: sin errores ni warnings de la página
    misma. Warnings de cookies third-party de YouTube son
    aceptables (no afectan al sitio).
  - DevTools Network: las solicitudes a YouTube embed devuelven
    200 OK; las thumbnails de `i.ytimg.com` no se cargan acá
    (el `<VideoEmbed>` con `autoplay=false` no usa el poster
    custom — muestra el thumbnail nativo del player de YouTube).

  Documentar todo lo anterior con captures o checklist en
  `progress/impl_project_detail_page.md` §"Smoke test".

- [x] **T15 — Documentar trazabilidad en
  `progress/impl_project_detail_page.md`.** Crear el archivo con
  secciones estándar:
  - Estado.
  - Archivos creados o modificados.
  - Trazabilidad R<n> → archivo y/o test (los 30 requirements
    R1–R30 mapeados a archivo concreto y/o `it(...)` concreto).
  - Decisiones y desvíos respecto al spec (si hay alguno).
  - Smoke test (checklist completo de T14).
  - Pendiente para el reviewer.

  Mantener nota explícita sobre:
  - `<VideoEmbed>` NO fue modificado (T7 verificado).
  - `<ProjectCard>` y `<ProjectsGrid>` NO fueron modificados (T7
    verificado).
  - `next.config.ts` NO fue modificado.
  - `content/projects/` NO fue modificado (T11 verificado).
  - `package.json` NO recibió dependencias nuevas (T10
    verificado).
  - El fixture `detail-three/` reproduce condiciones reales (datos
    completos, body multi-párrafo).
  - El fixture `detail-todo/` reproduce el estado actual de
    producción (placeholders TODO en `role`, `client`, `summary`,
    `body`).
  - Las 4 rutas `/work/<slug>` están marcadas como estáticas en
    el output de `next build`.
  - El ciclo de navegación cerrado (último → primero) está
    verificado manualmente con los 4 fixtures de producción.

  Cubre: **R25** (verificación documental).

---

## Cobertura R<n> ↔ Task

| R    | Cubierto por                       |
|------|------------------------------------|
| R1   | T4, T5 (casos 1, 2)                |
| R2   | T4, T8                             |
| R3   | T4, T5 (caso 1)                    |
| R4   | T4, T5 (caso 3)                    |
| R5   | T3, T5 (caso 2)                    |
| R6   | T3, T5 (caso 2)                    |
| R7   | T3, T5 (caso 2)                    |
| R8   | T3, T5 (casos 2, 7), T14           |
| R9   | T3, T5 (caso 2), T9, T14           |
| R10  | T3, T5 (caso 6)                    |
| R11  | T3                                 |
| R12  | T3, T5 (casos 4, 5)                |
| R13  | T3, T5 (caso 4)                    |
| R14  | T4, T5 (casos 8, 10)               |
| R15  | T4, T5 (caso 9)                    |
| R16  | T4, T14                            |
| R17  | T3, T4, T8                         |
| R18  | T4, T12                            |
| R19  | T5                                 |
| R20  | T5                                 |
| R21  | T3, T5 (casos 2, 4, 5, 6, 7)       |
| R22  | T3, T6                             |
| R23  | T1, T2                             |
| R24  | T3, T9                             |
| R25  | T12, T13, T15                      |
| R26  | T3, T4, T7, T8                     |
| R27  | T1, T2, T5                         |
| R28  | T11                                |
| R29  | T10                                |
| R30  | T14 (smoke test manual)            |
