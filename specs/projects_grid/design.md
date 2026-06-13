# projects_grid — Design

> Decisiones técnicas y visuales de la página `/work` y del componente
> `<ProjectsGrid>` que la encapsula. **Compone sobre** los componentes
> ya construidos en features previas: `<Container>` y `<Stack>` (#2),
> `getAllProjects()` y `CATEGORY_LABELS_ES` (#3), el chrome global
> con `<SiteHeader>` + `<SiteFooter>` + `<main id="main">` (#4),
> `<ProjectCard>` (#6 home_page). Esta feature **no** introduce
> tokens, no agrega dependencias, no toca `next.config.ts`, no
> modifica el schema de contenido y no agrega componentes interactivos.
>
> La intención del diseño parte del dominio: **`/work` es la "pared"
> del portfolio**. A diferencia de la home (que es editorial: hero +
> showreel + selección curada), `/work` es catálogo: una grilla
> uniforme donde cada celda tiene el mismo peso visual y el visitante
> escanea horizontalmente. El encabezado de la página es minimalista
> (una sola palabra, "Trabajo") porque la información ya la dan las
> cards.

---

## Filosofía de diseño (dominio → decisiones visuales)

1. **Catálogo, no editorial.** La home es editorial (hero, showreel,
   sección destacada con copy curado). `/work` es catálogo: encabezado
   `<h1>` corto, grid de cards de peso uniforme, ningún CTA al pie de
   la página (la navegación se hace clickeando una card). El mensaje
   es "acá está todo; elegí".
2. **Coherencia card-a-card entre `/` y `/work`.** Las cards de la
   sección "Trabajos destacados" de la home y las cards de `/work`
   son el **mismo componente** consumido con los mismos props. Esto
   no es ahorro de código: es decisión de UX. Cuando el visitante
   pasa de `/` a `/work`, las dos primeras cards de cada grid son las
   mismas (los `featured`), y deben verse idénticas para que la
   transición se sienta como "más de lo mismo", no como "otra página".
3. **Densidad media, no compacta.** El grid es 1/2/3 columnas, no
   2/3/4. Tres columnas en desktop dan una thumbnail de ~ (70rem -
   2*1rem - 2*2rem) / 3 ≈ 21rem de ancho (≈ 336px), que es la zona
   sweet-spot de un thumbnail 16:9 cinematográfico: lo suficientemente
   grande como para que el frame se lea, lo suficientemente compacto
   como para que tres quepan en el viewport sin scroll lateral en una
   laptop estándar. Cuatro columnas a 70rem darían thumbnails de
   ~15rem (≈ 240px), que es portfolio "agencia masiva" — no es la
   identidad del sitio.
4. **Estado vacío como afirmación, no como error.** Un catálogo vacío
   en un portfolio no es un fallo de aplicación (eso lo cubre
   `error.tsx`); es un estado legítimo del dominio (todavía no hay
   contenido publicado). El microcopy lo refleja: ni "error" ni
   "oops", sino una frase declarativa en voseo rioplatense ("Todavía
   no hay proyectos publicados. Volvé pronto."). Mismo tono que el
   footer y que el resto del sitio.
5. **Sin filtros, sin paginación, sin sort selector.** El feature
   `category_filter` (#9) introduce filtros por URL; la feature
   actual los excluye explícitamente para mantener un alcance
   mínimo verificable. Tampoco hay paginación: con < 20 proyectos
   esperados en el horizonte cercano, el cost de render server es
   trivial y el scroll vertical es preferible al click-to-page.

---

## Alcance — archivos creados / modificados

```
src/
├── app/
│   └── work/
│       └── page.tsx                                  (nuevo, Server Component)
└── components/
    └── projects-grid/
        └── ProjectsGrid.tsx                          (nuevo, Server Component)

tests/
├── projects-grid.test.tsx                            (nuevo)
└── fixtures/
    └── content/
        └── projects/
            ├── work-three/                           (nuevo subset: 3 proyectos válidos)
            │   ├── delta-2025.mdx
            │   ├── echo-2024.mdx
            │   └── foxtrot-2023.mdx
            └── work-empty/                           (nuevo subset: 0 .mdx, solo .gitkeep)
                └── .gitkeep
```

No se modifican: `src/app/page.tsx`, `src/app/layout.tsx`,
`src/styles/*`, `tailwind.config.ts`, `src/components/Container.tsx`,
`src/components/Stack.tsx`, `src/components/site-header/*`,
`src/components/site-footer/*`, `src/components/video-embed/*`,
`src/components/project-card/ProjectCard.tsx`, `src/lib/content.ts`,
`src/lib/content-schema.ts`, `src/lib/site-config.ts`, `next.config.ts`,
`content/projects/*` (los 4 fixtures de producción ya están en su
estado final desde home_page #6 con `videoProvider: "youtube"`).

No se introducen dependencias en `package.json`. No se crean rutas
adicionales (`/work/[slug]`, `/about`, `/contact` siguen 404 hasta
sus respectivas features).

**Dentro de scope:**
- Crear ruta `/work` con grid responsive de todos los proyectos.
- Crear `<ProjectsGrid>` que encapsula encabezado + grid + estado
  vacío, consumiendo `<ProjectCard>` por composición.
- Crear los dos fixture sets de test (`work-three/` y `work-empty/`)
  y el archivo de test `tests/projects-grid.test.tsx`.

**Fuera de scope:**
- Filtros por categoría (feature #9).
- Página de detalle `/work/[slug]` (feature #8).
- Metadata SEO de `/work` (feature #12).
- Cualquier modificación del contrato de `<ProjectCard>`.

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Crear `<ProjectsGrid>` como componente, no inline en `page.tsx`
- **Elegido:** Crear `src/components/projects-grid/ProjectsGrid.tsx`
  (Server Component, sin `"use client"`) que recibe
  `projects: ReadonlyArray<Project>` y encapsula tres responsabilidades:
  1. renderizar el `<h1>Trabajo</h1>`,
  2. renderizar la rama "hay proyectos" (el grid con cards) o la
     rama "no hay proyectos" (el mensaje de estado vacío),
  3. exponer `data-testid="projects-grid"` en el wrapper del grid
     para los tests.
  `src/app/work/page.tsx` se queda con la responsabilidad mínima:
  llamar `getAllProjects()`, envolver en `<Container>` y pasar el
  array al componente.
- **Descartado A:** Inlinear todo el JSX (encabezado, grid, estado
  vacío) directamente en `src/app/work/page.tsx`.
- **Descartado B:** Crear `<ProjectsGrid>` que solo renderiza el grid
  (no el encabezado ni el estado vacío) y dejar esas dos
  responsabilidades en `page.tsx`.
- **Por qué:**
  - La feature #9 `category_filter` va a envolver la grid en un
    Client Component con chips de categoría. Si el grid vive inline
    en `page.tsx`, el implementer de #9 tendrá que extraerlo igual,
    duplicando trabajo (y abriendo riesgo de regresión de tests). Es
    más barato crear el componente ahora, con su propio test, y que
    #9 solo añada la capa de filtro.
  - Encapsular encabezado + grid + vacío en el mismo componente
    refleja el dominio: las tres ramas son "la sección de catálogo".
    Separarlas obliga a tres props (`hasProjects`, `projects`,
    `emptyMessage`) o a tres componentes hermanos, ambos peores en
    legibilidad.
  - El test de R18, R19 y R20 puede importar `<ProjectsGrid>`
    directamente con props sintéticas (sin pasar por
    `LUCIANO_CONTENT_DIR`) si así lo prefiere el implementer; en
    este spec elegimos mantener el patrón ya establecido en
    home_page (apuntar `LUCIANO_CONTENT_DIR` a un fixture set y
    renderizar la página completa), porque verifica la integración
    page → grid → card de punta a punta. Ver Decisión 7.

### Decisión 2 — Encabezado `<h1>Trabajo</h1>` en el componente, no en `page.tsx`
- **Elegido:** El `<h1>` con texto `"Trabajo"` vive dentro de
  `<ProjectsGrid>`, no en `src/app/work/page.tsx`. Renderiza siempre
  (catálogo lleno o vacío), de modo que la página tenga un landmark
  de heading principal incluso cuando no hay proyectos.
- **Descartado:** Que el `<h1>` viva en `page.tsx`, encima del
  componente.
- **Por qué:**
  - Coherencia interna: la sección "Trabajos destacados" de la home
    también tiene su propio `<h2>` interno (vive en `src/app/page.tsx`
    junto al grid). En el caso de `/work`, donde el grid es **la**
    página, el heading debe vivir donde vive el resto del bloque para
    no fragmentar la unidad semántica.
  - El test de R19 (estado vacío) assertea que el `<h1>` sigue
    presente cuando no hay proyectos. Si el `<h1>` vive en `page.tsx`
    y el estado vacío vive en `<ProjectsGrid>`, el test debería
    montar `page.tsx` para verlo — lo cual ya hacemos. Pero mantener
    todo dentro del componente facilita un patrón futuro en el que
    `<ProjectsGrid>` pueda renderizarse en otro contexto (p. ej.
    "ver más" de about, si en el futuro aparece) sin requerir un
    `<h1>` externo.
  - "Trabajo" es la palabra exacta del nav del header (feature
    #14 `nav_microcopy_es`, `SITE_CONFIG.nav[0].label === "Trabajo"`).
    Reusar el mismo string mantiene la coherencia léxica del sitio.
    No "Trabajos" plural (sonaría a "obra completa"), no "Proyectos"
    (sería desviarse del léxico ya establecido).

### Decisión 3 — Estado vacío con microcopy declarativo en voseo, sin ilustración
- **Elegido:** Cuando `projects.length === 0`, renderizar dentro de
  `<ProjectsGrid>` un bloque simple con el `<h1>Trabajo</h1>` arriba
  y un `<p>` debajo con el texto literal
  `"Todavía no hay proyectos publicados. Volvé pronto."`.
  Sin ilustración, sin botón "Volver a home", sin link a `/contact`.
  Estilo: `<p className="font-body text-base md:text-lg text-text-muted">`.
- **Descartado A:** Estado vacío con ilustración / SVG decorativo.
- **Descartado B:** Estado vacío con CTA "Volver a la home →" o
  "Contactanos →".
- **Descartado C:** Texto en pasado o futuro condicional
  ("Próximamente publicaremos trabajos", "Estamos preparando el
  contenido").
- **Descartado D:** Mantener el inglés ("No projects yet. Check back
  soon.").
- **Por qué:**
  - Una ilustración decorativa en el estado vacío añade trabajo de
    diseño (SVG en `public/`), peso al bundle (mínimo, pero real) y
    una decisión estética que se desviaría del minimalismo
    deliberado del resto del sitio. El sitio no tiene ilustraciones
    en ningún otro lado (ni en 404, ni en error); introducir una
    acá rompería esa restricción.
  - Un CTA hacia otra página en el estado vacío sería performativo:
    el visitante ya sabe que existe la home (vino de ahí, o puede
    usar el header). Forzar un botón es ruido. El microcopy declara
    el estado y nada más.
  - El voseo "Volvé pronto" es coherente con el resto del microcopy
    del sitio (footer dice "Escribime"; nav dice "Sobre mí"). Un
    "Vuelva pronto" sonaría a sitio institucional argentino formal,
    no a portfolio personal. Un "Vuelve pronto" tutearía, lo cual
    rompe la política rioplatense.
  - El verbo en presente "no hay" (no "todavía no hemos publicado")
    evita la voz de "nosotros corporativo" en un sitio que es de
    una sola persona.
  - El "Todavía" al inicio comunica que es temporal sin prometer
    fecha. Es información, no marketing.

### Decisión 4 — Grid responsive: clases Tailwind explícitas, no clase computada
- **Elegido:** El grid wrapper es un `<div>` con la className literal
  ```
  grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8
  ```
  (idéntico al de la home `Trabajos destacados`, mismo orden de
  clases). Sin variantes computadas, sin `cn()`, sin clases
  dinámicas según `projects.length`.
- **Descartado A:** Calcular columnas según número de proyectos (p.
  ej. si hay 1 proyecto, 1 columna en desktop también).
- **Descartado B:** Usar `grid-flow-dense` o `auto-rows` para
  rellenar huecos.
- **Descartado C:** Usar `flex-wrap` con `basis-1/3 md:basis-1/2`.
- **Por qué:**
  - Calcular columnas según count introduce un edge case por cada
    cantidad (1 proyecto, 2 proyectos, 3+ proyectos). Es una
    optimización visual para un caso (3-9 proyectos) que arruina
    los otros (un solo proyecto ocupando el viewport entero se ve
    raro y hay que añadir un `max-w-md` que romperá la coherencia
    con el grid de la home). Mejor mantener 1/2/3 fijas siempre:
    con 1 proyecto, la card mide lo mismo que cuando son 3 — el
    visitante percibe la grilla como **sistema**, no como layout
    casuístico.
  - `grid-flow-dense` reorganiza el orden visual de las cards,
    rompiendo el orden cronológico que `getAllProjects()` garantiza
    (year desc). En un portfolio el orden ES información (los
    trabajos más recientes arriba). No aplica.
  - `flex-wrap` con `basis-` calcula widths dividiendo el ancho del
    container, lo cual hace que el gap "robe" ancho de las celdas
    y que en mobile las celdas no ocupen 100% sin un `min-w-full`
    explícito. CSS Grid es la primitiva correcta para grids
    uniformes; flex es para listas con widths variables.
  - El orden de clases (`grid grid-cols-1 gap-6 md:grid-cols-2
    lg:grid-cols-3 md:gap-8`) es **idéntico** al ya escrito en
    `src/app/page.tsx` línea 47. Mantener la misma string facilita
    grep y reduce ruido de revisión.

### Decisión 5 — Hover y focus se delegan completamente a `<ProjectCard>`
- **Elegido:** `<ProjectsGrid>` NO añade clases hover ni focus
  alrededor de las cards. El hover (scale + cambio de color del
  título) viene del componente `<ProjectCard>` (clases
  `group-hover:scale-[1.02]` y `group-hover:text-text` ya presentes).
  El focus ring viene del `:focus-visible` global del design_system.
- **Descartado A:** Añadir `hover:shadow-md` o un overlay literal
  sobre la thumbnail al nivel del grid.
- **Descartado B:** Implementar un overlay con el título "literalmente
  sobre la thumbnail" (interpretación textual del `acceptance`
  original).
- **Por qué:**
  - El acceptance original menciona "overlay con título en desktop".
    Hay dos lecturas posibles:
    1. **Literal:** un panel con el título superpuesto a la thumbnail
       que aparece en hover.
    2. **De sistema:** "en hover el título se acentúa", lo cual el
       componente ya hace (el título cambia de `text-text-muted` a
       `text-text`, y la thumbnail escala 1.02). El visitante
       percibe el feedback sin que el texto cubra la imagen.
    Optamos por la lectura (2) porque la lectura (1) introduce un
    patrón inconsistente: la home usa el mismo `<ProjectCard>` y la
    home NO tiene overlay literal; si añadiéramos overlay solo en
    `/work` las cards se verían distintas entre ambas páginas, lo
    cual viola el principio de "coherencia card-a-card" (filosofía
    #2 arriba).
  - Si en review el usuario pide overlay literal, se abre una
    feature de retrofit del componente (cambia el contrato de
    `<ProjectCard>` para todas las páginas que lo usen). No se
    parchea solo en `/work`.

### Decisión 6 — `<Container size="default">`, no `wide` ni `narrow`
- **Elegido:** Envolver `<ProjectsGrid>` en `<Container size="default">`
  (≈ 70rem) con espaciado vertical `mt-12 md:mt-16` (mismo ritmo del
  hero del home).
- **Descartado A:** `<Container size="wide">` (≈ 90rem) para que el
  grid llene más ancho en monitores grandes.
- **Descartado B:** `<Container size="narrow">` (≈ 40rem) para
  centrar el contenido.
- **Por qué:**
  - `wide` está reservado por design_system Decisión 11 para "showreel
    del home en cinemascope, hero, eventualmente casos donde la
    miniatura quiere romperse". El grid de `/work` no es un caso de
    romperse: es un catálogo uniforme que vive en el cauce normal
    del sitio.
  - `narrow` es para mensajes tipo 404 / error / about (textos
    largos centrados). Un grid de cards en `narrow` se vería
    apretado y rompería la sensación de catálogo.
  - `default` (70rem) hace que las cards en desktop tengan ~21rem
    de ancho efectivo, alineado con la sección "Trabajos destacados"
    de la home (que también es `default`). El visitante percibe
    que ambas grillas comparten el mismo "ancho de página".
  - `mt-12 md:mt-16` alinea con el espaciado del hero del home (ver
    `src/app/page.tsx` línea 22). El visitante que viene de la home
    no percibe un salto vertical brusco.

### Decisión 7 — Tests apuntan `LUCIANO_CONTENT_DIR` (no mockean `getAllProjects()`)
- **Elegido:** Los tests de `tests/projects-grid.test.tsx` usan el
  mismo patrón ya establecido en `tests/home-page.test.tsx`:
  1. helper `setFixtureDir(subset: string)` que llama
     `vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset))`
     y luego `__resetProjectsCache()`,
  2. `beforeEach` configura un fixture set inicial (o no, según
     test),
  3. `afterEach` ejecuta `cleanup()`, `vi.unstubAllEnvs()`,
     `__resetProjectsCache()`,
  4. cada test renderiza `<WorkPage />` (default export de
     `@/app/work/page`).
- **Descartado A:** Mockear `getAllProjects` con `vi.mock(...)` y
  devolver un array sintético.
- **Descartado B:** Importar `<ProjectsGrid>` directamente y pasarle
  props sintéticas, sin renderizar la página.
- **Por qué:**
  - La regla de `docs/conventions.md` es "No mocks de filesystem.
    Para el content loader, los tests apuntan a fixtures reales
    bajo `tests/fixtures/content/`". Esto la cumple `LUCIANO_CONTENT_DIR`,
    no `vi.mock`.
  - Renderizar la página completa verifica la integración page →
    grid → card (R1 + R2 + R3 + R5 + R6 + R14) en un solo test
    case. Si testeáramos `<ProjectsGrid>` directamente, podríamos
    olvidar verificar que `page.tsx` llama efectivamente a
    `getAllProjects()` (R2).
  - El patrón ya está probado en home_page #6 y los tests son
    estables. Reutilizamos.

### Decisión 8 — `work-empty/` con `.gitkeep` literal, no directorio "fantasma"
- **Elegido:** Crear físicamente `tests/fixtures/content/projects/work-empty/`
  con un único archivo `.gitkeep` vacío adentro. El loader
  `getAllProjects()` filtra entradas por `.endsWith(".mdx")` (línea
  34 de `src/lib/content.ts`), así que `.gitkeep` se ignora y el
  resultado es `[]`.
- **Descartado A:** Crear el directorio sin `.gitkeep` y confiar en
  que git lo preserve.
- **Descartado B:** Apuntar `LUCIANO_CONTENT_DIR` a un path que
  garantizamos vacío en `beforeEach` (p. ej.
  `fs.mkdtempSync(...)`).
- **Descartado C:** Mockear `readdirSync` para devolver `[]`.
- **Por qué:**
  - Git no preserva directorios vacíos. Sin `.gitkeep` el directorio
    desaparece al primer commit y los tests rompen en CI sin pista
    clara.
  - `fs.mkdtempSync(...)` introduce IO en el test setup y una
    dependencia con el sistema de archivos del runner; aceptable
    pero menos legible que un fixture estático versionado.
  - `vi.mock` de `fs` rompería la regla de conventions ("No mocks de
    filesystem"). El loader `src/lib/content.ts` usa `readdirSync`
    importado de `node:fs`, mockearlo es la prohibición exacta.
  - `.gitkeep` es el patrón establecido por convención en el
    ecosistema git y lo soporta cualquier runner.

### Decisión 9 — Fixture set `work-three/` con 3 categorías distintas y años distintos
- **Elegido:** Crear 3 archivos `.mdx` con la siguiente configuración:

  | Archivo                                     | slug             | year | category          | videoId       | featured |
  |---------------------------------------------|------------------|------|-------------------|---------------|----------|
  | `delta-2025.mdx`                            | `delta-2025`     | 2025 | `commercial`      | `abcdefghij1` | `true`   |
  | `echo-2024.mdx`                             | `echo-2024`      | 2024 | `music-video`     | `abcdefghij2` | `false`  |
  | `foxtrot-2023.mdx`                          | `foxtrot-2023`   | 2023 | `motion-graphics` | `abcdefghij3` | `false`  |

  Para los tres:
  - `title: "<Slug Capitalizado>"` (p. ej. `"Delta 2025"`),
  - `role: "Editor"`,
  - `client: "Test"`,
  - `videoProvider: "youtube"`,
  - `thumbnail: "/thumbnails/<slug>.jpg"` (path local, jsdom no
    fetcha),
  - `tags: ["test"]`,
  - `summary: "<Slug> fixture for work grid."`,
  - body breve `"Body."`.
- **Descartado A:** Reutilizar los fixtures de `home-featured-two/`
  (solo 2 proyectos) → no satisface "render con 3 fixtures muestra 3
  cards" del acceptance.
- **Descartado B:** Reutilizar los fixtures de `home-featured-seven/`
  (7 proyectos) → satisface "tres cards" en términos de count si se
  hace `.slice(0, 3)`, pero introduce ruido y empareja
  involuntariamente esta feature con detalles de home_page.
- **Descartado C:** Crear solo dos fixtures con misma categoría →
  no permite verificar que el mapeo a etiqueta ES funciona para más
  de una categoría.
- **Por qué:**
  - Años distintos (2025, 2024, 2023) hacen determinista el orden
    final: `getAllProjects()` ordena por year desc, entonces el
    array siempre será `[delta-2025, echo-2024, foxtrot-2023]`. Los
    tests pueden iterar este orden con confianza.
  - Categorías distintas (`commercial`, `music-video`,
    `motion-graphics`) ejercitan tres entradas distintas del mapa
    `CATEGORY_LABELS_ES`. Aunque el test directo de `CATEGORY_LABELS_ES`
    ya existe (en home_page tests / content-schema tests), tener un
    test de integración que cubre esto en `/work` blinda contra
    regresiones de re-export.
  - `featured` mixto (true + false + false) verifica explícitamente
    que `/work` NO filtra por `featured` (R3). Si en algún momento
    el implementer escribe accidentalmente `.filter(p => p.featured)`
    en `page.tsx`, este fixture set lo detecta (solo aparecería 1
    card en vez de 3).
  - Los slugs `delta-*`, `echo-*`, `foxtrot-*` siguen el alfabeto
    fonético OTAN, alineado con los nombres ya en uso en otros
    fixtures (`alpha`, `bravo`, `charlie`).
  - Los `videoId` `abcdefghij1` … `abcdefghij3` son los mismos
    placeholders de 11 chars que usa home_page (consistencia).

---

## Firmas / contratos clave

### `<ProjectsGrid>` (Server Component)

```ts
// src/components/projects-grid/ProjectsGrid.tsx
import type { Project } from "@/lib/content";

type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
};

export function ProjectsGrid({ projects }: ProjectsGridProps): JSX.Element;
```

Render esperado (esquemático):

```tsx
<section className="...">
  <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">
    Trabajo
  </h1>

  {projects.length === 0 ? (
    <p className="mt-8 font-body text-base md:text-lg text-text-muted">
      Todavía no hay proyectos publicados. Volvé pronto.
    </p>
  ) : (
    <div
      data-testid="projects-grid"
      className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8"
    >
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  )}
</section>
```

Notas:
- El `<section>` exterior NO tiene `aria-label` ni `id`: el `<h1>`
  interno ya da el contexto al landmark `<main>` global del layout.
- El espaciado `mt-8` (estado vacío) y `mt-10` (grid) entre el `<h1>`
  y el contenido siguiente es una decisión local del componente; el
  espaciado superior de la página (`mt-12 md:mt-16`) lo da el
  `<Container>` en `page.tsx`.
- El `<h1>` usa la misma escala tipográfica que el `<h1>` de la home
  (`text-5xl md:text-6xl font-semibold tracking-tight`) — el
  visitante percibe la jerarquía como "página = página".

### `src/app/work/page.tsx` (Server Component)

```tsx
import { Container } from "@/components/Container";
import { ProjectsGrid } from "@/components/projects-grid/ProjectsGrid";
import { getAllProjects } from "@/lib/content";

export default function WorkPage() {
  const projects = getAllProjects();

  return (
    <Container size="default" as="section" className="mt-12 md:mt-16">
      <ProjectsGrid projects={projects} />
    </Container>
  );
}
```

Notas:
- Sin `"use client"` (Server Component).
- Sin `export const dynamic = ...` (default es estático, lo que
  cumple R17).
- Sin `metadata` ni `generateMetadata` (R26).
- Sin `<main>` adicional (R15) — el layout ya provee `<main id="main">`.
- El `as="section"` del `<Container>` reusa el patrón de la home: el
  `<Container>` se vuelve `<section>` y dentro vive el `<h1>` del
  componente. Esto deja un solo `<section>` por bloque sin anidar
  innecesariamente.

### Fixtures de test (`tests/fixtures/content/projects/work-three/*.mdx`)

`delta-2025.mdx`:

```yaml
---
slug: "delta-2025"
title: "Delta 2025"
year: 2025
role: "Editor"
client: "Test"
category: "commercial"
videoProvider: "youtube"
videoId: "abcdefghij1"
thumbnail: "/thumbnails/delta.jpg"
tags: ["test"]
featured: true
summary: "Delta fixture for work grid."
---

Body.
```

`echo-2024.mdx`:

```yaml
---
slug: "echo-2024"
title: "Echo 2024"
year: 2024
role: "Editor"
client: "Test"
category: "music-video"
videoProvider: "youtube"
videoId: "abcdefghij2"
thumbnail: "/thumbnails/echo.jpg"
tags: ["test"]
featured: false
summary: "Echo fixture for work grid."
---

Body.
```

`foxtrot-2023.mdx`:

```yaml
---
slug: "foxtrot-2023"
title: "Foxtrot 2023"
year: 2023
role: "Editor"
client: "Test"
category: "motion-graphics"
videoProvider: "youtube"
videoId: "abcdefghij3"
thumbnail: "/thumbnails/foxtrot.jpg"
tags: ["test"]
featured: false
summary: "Foxtrot fixture for work grid."
---

Body.
```

`work-empty/.gitkeep` — archivo vacío. Su único propósito es que git
preserve el directorio.

### Patrón de los tests (`tests/projects-grid.test.tsx`)

Estructura esperada (orientativa; el implementer puede ajustar la
forma del helper si encuentra una más limpia, pero el contrato de
los `it(...)` y los aserts es el de R18–R20 + R23):

```tsx
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import WorkPage from "@/app/work/page";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

function setFixtureDir(subset: string): void {
  vi.stubEnv("LUCIANO_CONTENT_DIR", path.join(FIXTURE_ROOT, subset));
  __resetProjectsCache();
}

describe("<WorkPage>", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("renders one ProjectCard per project when three fixtures are provided", () => { /* … */ });
  it("renders the title of each project in the grid", () => { /* … */ });
  it("renders each card as a link to /work/<slug>", () => { /* … */ });
  it("renders the empty state message when there are no projects", () => { /* … */ });
  it("renders the grid wrapper with responsive column classes", () => { /* … */ });
});
```

`installMatchMedia` NO es necesario aquí (a diferencia de home_page),
porque `<WorkPage />` no monta `<VideoEmbed>` (que es lo que usa
`window.matchMedia`). El test queda más simple.

---

## Riesgos y mitigaciones

1. **Riesgo:** Tailwind purge no incluye `md:grid-cols-2 lg:grid-cols-3`
   y el grid se ve mal en producción.
   **Mitigación:** Las mismas clases ya están en uso en
   `src/app/page.tsx` línea 47 (sección "Trabajos destacados") y
   pasan en producción. El test de R20 verifica que el `className`
   contiene esos strings, lo cual también permite a Tailwind detectar
   las clases por el escaneo de `tests/**/*.tsx` si fuera necesario
   (en este proyecto el escaneo es `./src/**/*.{ts,tsx,mdx}` según
   `tailwind.config.ts`, suficiente porque las clases viven en
   `src/components/projects-grid/ProjectsGrid.tsx`).

2. **Riesgo:** El test "click navega a /work/<slug>" del acceptance
   original implica click + navigation; jsdom no navega. Si el
   implementer interpreta literalmente y trata de testear navegación
   real, el test fallará.
   **Mitigación:** El R18 caso 3 ya pivota a "verificar el atributo
   `href` del `<a>`", que es el invariante real que importa. El
   `acceptance` original es ambiguo en jsdom; el spec hace
   la lectura concreta.

3. **Riesgo:** `<ProjectCard>` cambia su contrato en una feature
   futura (p. ej. añade un prop requerido) y el render desde
   `<ProjectsGrid>` rompe.
   **Mitigación:** El reviewer de cualquier feature que toque
   `<ProjectCard>` debe correr `./init.sh` completo, lo cual
   ejecuta `tests/projects-grid.test.tsx`. Si rompe, la feature
   ofensora debe actualizar el consumidor. No es responsabilidad de
   #7 anticipar cambios futuros.

4. **Riesgo:** Si en el futuro el directorio `work-empty/` se
   sincroniza con `.gitignore` por error (p. ej. una regla
   `*-empty` mal escrita), el `.gitkeep` desaparece y el test rompe.
   **Mitigación:** Documentar en `progress/impl_projects_grid.md` la
   función del `.gitkeep`. Inspección visual del `.gitignore` durante
   review.

5. **Riesgo:** El `<h1>"Trabajo"` colisiona con el `<h1>"Luciano
   Oliver"` de la home si por accidente el visitante ve ambas (no
   posible en navegación normal, pero sí en un test que renderiza
   ambas páginas en el mismo `document`).
   **Mitigación:** Los tests siempre llaman `cleanup()` en `afterEach`,
   y ninguno renderiza `<HomePage />` y `<WorkPage />` en el mismo
   `it(...)`. WCAG no prohíbe múltiples `<h1>` por documento (HTML5
   moderno los permite con `<section>` outline), pero esto no aplica
   aquí porque cada página es un documento.

6. **Riesgo:** El reviewer rechaza el spec porque "el `acceptance`
   original menciona overlay con título" y no lo ve implementado.
   **Mitigación:** La Decisión 5 documenta explícitamente la
   interpretación de "overlay" y la alternativa descartada. El
   reviewer puede aprobar o pedir cambios en la fase de revisión del
   spec; el implementer no decide.

---

## Verificación

Tras la implementación, los siguientes invariantes deben sostenerse
(en orden, según `docs/verification.md`):

1. `npm run typecheck` — cero errores.
2. `npm run lint` — cero warnings.
3. `npm run test` — todos los tests verdes, incluido
   `tests/projects-grid.test.tsx` con sus cinco `it(...)`.
4. `npm run build` — exit 0; `/work` aparece como ruta estática
   (`○`) en el output, no como dynamic (`λ`).
5. Smoke test manual: `npm run build && npm start`, abrir
   `http://localhost:3000/work`, verificar:
   - `<h1>Trabajo</h1>` arriba.
   - 4 cards (los 4 fixtures de producción reales: `correccion-de-color`,
     `short-3d-horror-animation`, `bismarck-sabaton-lyrics-video`,
     `transformers-fan-made-intro`) en orden `year` desc (todos
     2026; en empate, `slug` asc).
   - Thumbnails cargan desde `i.ytimg.com` (200 OK en Network).
   - Hover sobre card: scale + título a `text-text`.
   - Tab desde top: foco visible en logo → nav → cards → footer.
     Sin trampas.
   - Resize a < 768px: 1 columna. md: 2. lg: 3.
   - Click sobre una card: navega a `/work/<slug>` → 404 (esperado
     hasta feature #8).
   - Console del browser: sin errores ni warnings.

El detalle completo de la checklist va en
`progress/impl_projects_grid.md` cuando el implementer cierre.
