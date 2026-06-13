# project_detail_page — Design

> Decisiones técnicas y visuales de la ruta dinámica `/work/[slug]` y
> del componente `<ProjectDetail>` que encapsula su render. **Compone
> sobre** los componentes ya construidos en features previas:
> `<Container>` y `<Stack>` (#2), `getAllProjects()`,
> `getProjectBySlug()` y `CATEGORY_LABELS_ES` (#3), el chrome global
> con `<SiteHeader>` + `<SiteFooter>` + `<main id="main">` (#4),
> `<VideoEmbed>` (#6). Esta feature **no** introduce tokens, **no**
> agrega dependencias (ver Decisión 1), **no** toca `next.config.ts`,
> **no** modifica el schema de contenido, **no** modifica
> `<VideoEmbed>` y **no** modifica `content/projects/`.
>
> La intención del diseño parte del dominio: **la página de detalle
> es la "ficha técnica" del proyecto**. A diferencia de la home
> (editorial: hero + showreel + selección curada) y de `/work`
> (catálogo uniforme), `/work/[slug]` es ficha: encabezado + datos
> precisos + obra (video) + texto descriptivo + transición hacia el
> siguiente. El visitante llegó acá por elección (clickeó una card);
> esperamos que se quede a leer y vea el video sin que se lo
> autoreproduzcamos.

---

## Filosofía de diseño (dominio → decisiones visuales)

1. **Ficha, no landing.** La home es editorial; `/work` es catálogo;
   `/work/[slug]` es ficha técnica. El layout no intenta "seducir"
   con animaciones ni decoraciones — presenta el proyecto como una
   pieza de portfolio impreso digital: título arriba, datos, obra,
   texto, link al próximo. El visitante ya está convencido (clickeó
   una card); ahora le mostramos el contenido.

2. **El video manda, pero no irrumpe.** En la home el showreel se
   autoreproduce (mute, loop, lo "perdonamos" porque es resumen
   visual). En el detalle, el video NO autoreproduce: el visitante
   pulsa play cuando quiera, controlando audio y ritmo. Esto se
   alinea con el acceptance literal ("no autoplay") y con el
   principio de design_system "motion sutil, jamás decorativo".

3. **Metadata mínima, no obsesiva.** Rol, cliente, año, categoría,
   tags. No mostramos: "duración del video", "fecha exacta de
   estreno", "premios", "stack técnico", "créditos individuales".
   Esa información, si llega a existir, vive en el body MDX como
   párrafo libre. Mantener la metadata en cinco filas máximo
   refuerza la sensación de ficha técnica concisa.

4. **Placeholders TODO son invisibles, no son ruido.** Los 4
   fixtures actuales tienen `role: "TODO: confirmar"`,
   `client: "TODO"`, `tags: []`, `summary: "TODO — ..."`. La página
   los oculta (R12+R15). El visitante ve solo los campos
   confirmados (año, categoría). Cuando el usuario complete los
   datos reales fuera de SDD, las filas reaparecen sin tocar
   código. **La política es "render que escala con el contenido",
   no "render que asume contenido completo".**

5. **Navegación cíclica como sustituto de paginación.** No hay
   listado paginado en `/work` (ver projects_grid #7); el catálogo
   completo es escaneable de una. Aquí, el enlace "Próximo
   proyecto" es el modo natural de transitar entre fichas sin
   volver a `/work`. El comportamiento cíclico (último → primero)
   es deliberado: comunica "el catálogo es un anillo, no una pila
   con fondo". El visitante puede explorar todo el portfolio
   pulsando "Próximo" repetidamente sin pensar en bordes.

6. **Sin "Anterior" / "Previous".** El acceptance solo pide Next.
   Una flecha hacia adelante comunica progresión natural ("seguí
   viendo"); dos flechas (adelante + atrás) comunican navegación
   bidireccional consciente, lo cual sobre-estructura una página
   que es una galería editorial, no un libro paginado. Si en
   review se pide "Previous", se abre una feature de retrofit
   (`project_detail_prev_link` o equivalente). No se anticipa hoy.

---

## Alcance — archivos creados / modificados

```
src/
├── app/
│   └── work/
│       └── [slug]/
│           └── page.tsx                                 (nuevo, Server Component)
└── components/
    └── project-detail/
        └── ProjectDetail.tsx                            (nuevo, Server Component)

tests/
├── project-detail-page.test.tsx                         (nuevo)
└── fixtures/
    └── content/
        └── projects/
            ├── detail-three/                            (nuevo subset)
            │   ├── delta-2025.mdx
            │   ├── echo-2024.mdx
            │   └── foxtrot-2023.mdx
            └── detail-todo/                             (nuevo subset)
                └── lima-2026.mdx
```

**No se modifican:**
- `src/app/page.tsx` (home), `src/app/work/page.tsx` (catálogo).
- `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`.
- `src/styles/*`, `tailwind.config.ts`.
- `src/components/Container.tsx`, `src/components/Stack.tsx`,
  `src/components/site-header/*`, `src/components/site-footer/*`,
  `src/components/video-embed/*`,
  `src/components/project-card/ProjectCard.tsx`,
  `src/components/projects-grid/ProjectsGrid.tsx`.
- `src/lib/content.ts`, `src/lib/content-schema.ts`,
  `src/lib/site-config.ts`.
- `next.config.ts` (los 4 fixtures de producción ya usan
  `i.ytimg.com` cubierto por la `remotePatterns` añadida en
  home_page #6).
- `content/projects/*` (R28).

**No se introducen dependencias en `package.json`** (R29). Ver
Decisión 1.

**Dentro de scope:**
- Crear ruta `/work/[slug]` con `generateStaticParams`,
  `generateMetadata`, default export server component.
- Crear `<ProjectDetail>` con la composición h1 + dl + VideoEmbed +
  body + nav-pie.
- Crear los dos fixture sets de test (`detail-three/`,
  `detail-todo/`) y el archivo de test
  `tests/project-detail-page.test.tsx`.

**Fuera de scope:**
- Filtros, búsqueda, breadcrumbs, sharing, comentarios.
- Render rico de MDX (componentes JSX, headings markdown, listas).
  Ver Decisión 1.
- Enlace "Anterior" en el pie. Ver filosofía #6.
- SEO completo (Open Graph image, Twitter Card, canonical,
  JSON-LD Schema.org `VideoObject`) — pertenece a la feature #12
  `seo_metadata`. En esta feature solo título + description simple
  (R14).
- Modificar contenido de producción (R28).

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Render del body sin librería MDX
- **Elegido:** Renderizar `project.body` como párrafos separados por
  línea en blanco. Implementación:
  ```ts
  function splitBodyParagraphs(body: string): string[] {
    return body
      .split(/\n{2,}/u)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
  }
  ```
  Render:
  ```tsx
  {paragraphs.length > 0 && (
    <section data-testid="project-detail-body" className="...">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="font-body text-base md:text-lg text-text">
          {paragraph}
        </p>
      ))}
    </section>
  )}
  ```
  Sin dependencias nuevas, sin runtime de MDX, sin pasos de build
  adicionales. El helper `splitBodyParagraphs` puede vivir en el
  mismo archivo `ProjectDetail.tsx` como función no exportada (no
  es lógica de dominio reutilizable; es presentacional local).

- **Descartado A:** Instalar `next-mdx-remote/rsc` (~30KB gzipped
  + transitive deps `@mdx-js/*`, `unified`, `remark*`, `rehype*`)
  y compilar el body en el server component con `<MDXRemote
  source={body} />`.
- **Descartado B:** Configurar `@next/mdx` en `next.config.ts` y
  hacer que cada `.mdx` se compile en build como módulo importable
  (`import Body from "@/content/projects/foo.mdx"`).
- **Descartado C:** Instalar `react-markdown` + `remark-gfm` para
  renderizar el body como markdown (no MDX puro).

- **Por qué:**
  - **Restricción explícita del proyecto.** `docs/architecture.md`
    establece: "No agregar dependencias sin discutirlo (estado
    `blocked` en `feature_list.json`)." Instalar
    `next-mdx-remote/rsc` u otra librería de MDX/Markdown rompería
    esa regla en esta feature. Si fuera estrictamente necesario,
    deberíamos abrir un blocker; pero NO es estrictamente necesario
    hoy (ver siguiente bullet).
  - **El contenido real hoy no requiere MDX rico.** Los 4 fixtures
    de producción tienen body
    `"TODO — cuerpo del proyecto (proceso, herramientas, créditos)."`
    — una línea. El render como párrafo único es suficiente.
    Cuando el usuario reemplace los bodies por contenido real con
    encabezados markdown, listas, links o componentes JSX, ESA
    feature de retrofit instalará la librería con justificación de
    dominio (el contenido ahora la necesita) y modificará
    `<ProjectDetail>` para delegarle el render.
  - **El test 6 de R20 verifica multi-párrafo.** El fixture
    `delta-2025.mdx` de `detail-three/` tiene body con dos
    párrafos separados por `\n\n`. El render con `split(/\n{2,}/)`
    produce dos `<p>` en orden. Esto cubre el caso esperable más
    común para los bodies que el usuario va a escribir hoy
    (descripción del proyecto en 2-4 párrafos). Si en el futuro
    aparece un `### Subtítulo` o un `* item`, se renderizará como
    texto literal (no como heading ni bullet) — esto es feo, pero
    visible (no rompe la página) y es indicador claro de que es
    hora de instalar la librería.
  - **R10 documenta explícitamente este alcance** ("NO DEBE
    interpretar sintaxis MDX adicional"). El reviewer no puede
    rechazar por "falta MDX rico" sin previa modificación del
    spec.
  - **Costo del retrofit es bajo.** Cuando llegue el momento de
    instalar `next-mdx-remote/rsc`, el único cambio en
    `<ProjectDetail>` será reemplazar el bloque `{paragraphs.map(...)}`
    por `<MDXRemote source={project.body} components={...} />`. El
    contrato del componente (`project: Project`,
    `nextProject: Project`) no cambia.

### Decisión 2 — `<ProjectDetail>` como componente, no inline en `page.tsx`
- **Elegido:** Crear `src/components/project-detail/ProjectDetail.tsx`
  (Server Component, sin `"use client"`) que recibe
  `project: Project` y `nextProject: Project`, y encapsula:
  1. el `<h1>` con el título,
  2. el `<dl>` con la metadata (aplicando política de placeholders),
  3. el `<VideoEmbed>` con autoplay=false,
  4. el `<section>` del body con los `<p>` (cuando hay body),
  5. el `<Link>` "Próximo proyecto" del pie.
  `src/app/work/[slug]/page.tsx` se queda con la responsabilidad
  mínima: leer `params.slug`, llamar `getAllProjects()`, encontrar
  el índice del proyecto, calcular el next cíclico, pasar ambos a
  `<ProjectDetail>` dentro de `<Container>`.
- **Descartado A:** Inlinear todo el JSX directamente en
  `src/app/work/[slug]/page.tsx`.
- **Descartado B:** Splittear en componentes más finos:
  `<ProjectHeader>`, `<ProjectMetadata>`, `<ProjectBody>`,
  `<ProjectNavFooter>`.
- **Por qué:**
  - **Coherencia con la arquitectura ya establecida.** Las features
    anteriores (`<ProjectsGrid>` para `/work`, `<ProjectCard>`
    para cards) ya usan el patrón "una página delgada que llama a
    su componente componedor". Mantenerlo facilita la lectura.
  - **Testabilidad.** El test puede importar
    `ProjectDetailPage` (default export) directamente y llamarlo
    como función async con `params` sintéticos, como ya se hace en
    el patrón de Next 15 App Router para Server Components.
    Encapsular el render en `<ProjectDetail>` permite, si el
    implementer lo encuentra útil, tests unitarios adicionales del
    componente con props sintéticos sin pasar por
    `LUCIANO_CONTENT_DIR` (esta feature no los exige pero los
    facilita).
  - **Componentes más finos (Descartado B) serían sobre-ingeniería.**
    Cada uno de los cinco bloques (header, metadata, embed, body,
    nav) tiene una sola configuración y un solo consumidor. Un
    componente por bloque sería 5 archivos por una página que
    también se podría escribir como cinco JSX literals dentro de
    `<ProjectDetail>`. Mantener todo en `<ProjectDetail>` reduce
    fragmentación. Si en el futuro alguno de esos bloques se
    necesita en otra página (raro), se extrae entonces.

### Decisión 3 — Resolver el `nextProject` en `page.tsx`, no en `<ProjectDetail>`
- **Elegido:** `src/app/work/[slug]/page.tsx` calcula el siguiente
  cíclico antes de renderizar:
  ```ts
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];
  ```
  Pasa ambos como props a `<ProjectDetail>`.
- **Descartado A:** `<ProjectDetail>` recibe solo `project: Project`
  y resuelve internamente el `nextProject` llamando
  `getAllProjects()`.
- **Descartado B:** Crear un helper en `src/lib/content.ts`:
  `getNextProjectSlug(currentSlug): string`.
- **Por qué:**
  - **Capas (arquitectura).** `src/lib/content.ts` ya expone los
    primitives `getAllProjects` y `getProjectBySlug`. La lógica
    "siguiente cíclico" es trivial (un módulo % n); convertirla en
    un helper agrega superficie API por poco valor.
  - **Componentes son presentación, no orquestación.** Si
    `<ProjectDetail>` llamara `getAllProjects()` por dentro, el
    test no podría inyectar `nextProject` con un fixture
    sintético; tendría que apuntar `LUCIANO_CONTENT_DIR` cada vez.
    Pasar `nextProject` como prop hace al componente puramente
    presentacional (mismo input → mismo output), más fácil de
    testear en aislamiento si llegara a necesitarse.
  - **`getAllProjects()` ya cacheado.** La función cachea
    internamente; llamarla una vez en `page.tsx` y otra hipotética
    vez en `<ProjectDetail>` no tendría costo de IO (la segunda
    devuelve el cache), pero conceptualmente es duplicación.
    Mejor llamarla una sola vez en el punto donde tiene sentido
    (la ruta).

### Decisión 4 — `notFound()` se llama en `default export`, no en `generateMetadata`
- **Elegido:** Cuando `getProjectBySlug(slug) === null`:
  - `default export` invoca `notFound()` de `next/navigation` para
    disparar el render de `src/app/not-found.tsx`,
  - `generateMetadata` devuelve `{}` (objeto vacío) sin invocar
    `notFound()`.
- **Descartado:** Llamar `notFound()` también desde
  `generateMetadata` para "ser consistente".
- **Por qué:**
  - **Next.js: `notFound()` desde `generateMetadata` durante build
    es indefinido.** Next documenta que `notFound()` interrumpe el
    render del segmento; en `generateMetadata`, durante
    `generateStaticParams`, el comportamiento de `notFound()` no
    está garantizado a través de versiones. Es más seguro
    devolver `{}` cuando no hay datos: Next se vuelve a llamar al
    default export, que invoca `notFound()` allí donde sí es
    explícitamente soportado.
  - **Independencia de fases.** `generateMetadata` corre antes del
    default export. Si lanzara `notFound()`, no quedaría claro
    cuál de los dos disparó el 404. Separando la responsabilidad
    (metadata devuelve `{}`; default export decide la respuesta
    final), el flujo es más diagnosticable.
  - **El test 10 de R20** valida explícitamente que
    `generateMetadata` con slug inexistente devuelve un objeto sin
    `title` ni `description`, NO que dispara `notFound`.

### Decisión 5 — `<dl>`/`<dt>`/`<dd>` para el bloque metadata, no tabla ni párrafos
- **Elegido:** El bloque metadata es un `<dl>` con `<dt>` (label) +
  `<dd>` (valor) por cada fila visible. Estructura:
  ```tsx
  <dl data-testid="project-detail-metadata" className="...">
    {showRole && (
      <>
        <dt className="...">Rol</dt>
        <dd className="...">{project.role}</dd>
      </>
    )}
    {showClient && (
      <>
        <dt className="...">Cliente</dt>
        <dd className="...">{project.client}</dd>
      </>
    )}
    <dt className="...">Año</dt>
    <dd className="...">{project.year}</dd>
    <dt className="...">Categoría</dt>
    <dd className="...">{CATEGORY_LABELS_ES[project.category]}</dd>
    {showTags && (
      <>
        <dt className="...">Etiquetas</dt>
        <dd className="...">{project.tags.join(", ")}</dd>
      </>
    )}
  </dl>
  ```
- **Descartado A:** `<table>` con `<tr>` `<th>` `<td>`.
- **Descartado B:** Pares `<p>` con `<strong>` para el label.
- **Descartado C:** Lista `<ul>` con cada ítem como `"<label>:
  <value>"`.
- **Por qué:**
  - **Semántica.** `<dl>` es el elemento HTML diseñado para
    "listas de definición / asociaciones key-value". Lectores de
    pantalla anuncian "lista de descripción, 4 items" y los
    visitantes pueden navegar entre `<dt>` con shortcuts.
  - **`<table>` implica datos tabulares relacionales** (filas
    comparables entre sí). Los 5 datos de un proyecto no son
    "filas de un dataset"; son atributos de una sola entidad.
  - **`<p>` + `<strong>` es presentación sin semántica.** Lectores
    de pantalla anuncian "párrafo, Rol, Editor" sin transmitir la
    relación.
  - **Las clases CSS se aplican al `<dl>` y a `<dt>`/`<dd>`** para
    layout en grid de 2 columnas (label a la izquierda, valor a
    la derecha). En mobile (`< md:`), el grid colapsa a una
    columna (label arriba, valor debajo). El detalle de clases
    Tailwind va en §"Firmas / contratos clave" más abajo.

### Decisión 6 — Política de placeholders TODO: prefijo case-insensitive
- **Elegido:** Una fila se oculta cuando
  `project.<field>.trim().toLowerCase().startsWith("todo")` es true.
  Aplicado a `role` y `client` (R12). El mismo predicado se usa para
  `summary` en `generateMetadata` (R15) pero en ese caso NO se omite
  el campo: cuando `summary` empieza con `"TODO"`, `description`
  toma el valor sintético
  `` `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de Luciano Oliver.` ``.
  Helper interno (no exportado):
  ```ts
  function isPlaceholder(value: string): boolean {
    return value.trim().toLowerCase().startsWith("todo");
  }
  ```

> **Actualizado en #13 (`deploy_and_lighthouse`).** En la versión
> original de esta decisión, la rama TODO de `summary` devolvía
> `description: undefined`. Eso dejaba `<meta name="description">`
> ausente y bajaba `projectDetail.seo` a 92/100 en Lighthouse.
> Ahora, en lugar de omitir el campo, se sintetiza una descripción
> a partir de datos no-placeholder (`title` y `category`, ambos
> garantizados no-TODO por Zod). El predicado `isPlaceholder` sigue
> aplicándose tal cual a `role` y `client` (esos sí se ocultan, no
> se sintetizan, porque ahí el placeholder no contamina el SEO sino
> solamente el render visible).
- **Descartado A:** Match exacto `value === "TODO"` (case-sensitive).
- **Descartado B:** Regex más complejo: `^TODO(\W|$)/i`.
- **Descartado C:** Marca explícita en el frontmatter (ej.:
  `roleStatus: "pending"`).
- **Por qué:**
  - **Match exacto fallaría con los fixtures actuales.** El fixture
    `correccion-de-color.mdx` tiene `role: "TODO: confirmar"` —
    NO es "TODO" exacto. Necesitamos `startsWith`.
  - **Case-insensitive cubre variaciones del usuario.** El usuario
    podría escribir `Todo`, `todo`, `TODO`, `tODO` por error. El
    schema Zod no normaliza (solo valida no-vacío); la página debe
    ser robusta a casing accidental.
  - **Regex extra (Descartado B) añade complejidad por casi
    cero beneficio.** `startsWith("todo")` ya distingue "TODO" y
    "TODO: confirmar" de un valor real como "Todoist client work"
    (que también empezaría con "todo" — pero ese es un edge case
    altamente improbable; si llegara a ocurrir, el usuario puede
    escribir "Cliente Todoist" reordenando).
  - **Marca explícita en frontmatter (Descartado C)** rompería el
    schema actual y obligaría a tocar `content-schema.ts` y los 4
    fixtures de producción (R28 lo prohíbe). La política implícita
    "prefijo TODO" es menos invasiva y desaparece sola cuando el
    usuario completa los datos.
  - **Documentación para el usuario:** la convención `"TODO..."` en
    frontmatter es ya un acuerdo de hecho (los 4 fixtures la usan).
    No se introduce nada nuevo, solo se le da significado al
    comportamiento del render.

### Decisión 7 — Microcopy del CTA: dos líneas con título destino
- **Elegido:** El `<Link>` del pie de página se estructura así:
  ```tsx
  <Link
    href={`/work/${nextProject.slug}`}
    data-testid="project-detail-next-link"
    className="..."
  >
    <span className="block text-sm uppercase tracking-wide text-text-muted">
      Próximo proyecto
    </span>
    <span className="block font-display text-2xl md:text-3xl text-text">
      {nextProject.title} <span aria-hidden="true">→</span>
    </span>
  </Link>
  ```
  El accessible name del enlace (calculado por el browser
  concatenando el texto de los hijos, ignorando `aria-hidden`) es
  `"Próximo proyecto <Title del próximo>"`. El test
  `getByRole("link", { name: /próximo proyecto/i })` lo localiza
  por el prefijo.
- **Descartado A:** Solo `"Próximo proyecto →"` (sin título destino).
- **Descartado B:** Solo `"<Título del próximo> →"` (sin "Próximo
  proyecto").
- **Descartado C:** `"Siguiente →"` (más corto, sin sustantivo).
- **Por qué:**
  - **Solo "Próximo proyecto" (Descartado A)** comunica naturaleza
    pero no destino. El visitante hace click sin saber a qué va.
  - **Solo título (Descartado B)** comunica destino pero no
    naturaleza. Si por azar el título empieza con un verbo, podría
    parecer otro tipo de link (ej.: "Corrección de Color →" parece
    un CTA de acción "corregí color"). El sustantivo "Próximo
    proyecto" desambigua.
  - **"Siguiente →" (Descartado C)** es genérico. "Próximo
    proyecto" es específico al dominio (esto es un portfolio de
    proyectos, no un slideshow de imágenes).
  - **Dos líneas tipográficas** crean jerarquía visual: la
    primera (sm, uppercase, muted) es el "tipo" del enlace; la
    segunda (display, large) es el "contenido". Es el patrón de
    "label + valor" que ya usa el bloque metadata, repetido aquí
    para coherencia.
  - **`aria-hidden="true"` en la flecha** evita que un lector de
    pantalla pronuncie "right arrow" o "flecha derecha". Mismo
    patrón que la home (`"Ver todos los trabajos <span aria-hidden>→</span>"`)
    y la 404 (`"Volver al inicio <span aria-hidden>→</span>"`).

### Decisión 8 — `<Container size="default">`, no `narrow` ni `wide`
- **Elegido:** Envolver `<ProjectDetail>` en
  `<Container size="default">` (≈70rem máx) con espaciado vertical
  superior `mt-12 md:mt-16` (mismo ritmo del hero del home y del
  `<h1>` de `/work`).
- **Descartado A:** `<Container size="wide">` para que el player
  ocupe más ancho.
- **Descartado B:** `<Container size="narrow">` para enfatizar
  legibilidad del body.
- **Por qué:**
  - **`wide` está reservado** para el showreel del home
    (design_system Decisión 11). La página de detalle no es
    "cinemascope"; es ficha técnica.
  - **`narrow` (≈40rem)** apretaría el player 16:9 a ≈360px de
    ancho en mobile y ≈640px en desktop; el video se vería
    pequeño relativo al tamaño del título y la metadata. El
    detalle no es texto largo (el body es complementario al video),
    así que la ventaja de `narrow` en legibilidad no compensa la
    desventaja en escala del video.
  - **`default` (≈70rem)** da un player de ~1120px en desktop
    grande, holgado pero no exagerado. El body (`font-body
    text-base md:text-lg`) lee cómodamente en líneas de ~70
    caracteres dentro de ese contenedor.
  - **`mt-12 md:mt-16`** alinea con el ritmo vertical del resto del
    sitio. El visitante que viene desde `/work` no percibe un salto
    brusco entre páginas.

### Decisión 9 — `params` async (Next 15 App Router)
- **Elegido:** Tipar `params` como `Promise<{ slug: string }>` en
  el default export y en `generateMetadata`, y `await`-earla:
  ```ts
  export default async function ProjectDetailPage({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }) {
    const { slug } = await params;
    // ...
  }

  export async function generateMetadata({
    params,
  }: {
    params: Promise<{ slug: string }>;
  }): Promise<Metadata> {
    const { slug } = await params;
    // ...
  }
  ```
- **Descartado:** Tipar `params` como `{ slug: string }` síncrono.
- **Por qué:**
  - Next.js 15 cambió la API: `params` en App Router es
    `Promise<...>` (junto con `searchParams` y `headers`). El
    proyecto usa Next 15 (ver `package.json`:
    `"next": "^15.0.0"`). El tipo síncrono compila pero genera
    warnings en runtime en dev y dejará de compilar en versiones
    futuras.
  - El test debe replicar el contrato: pasar `params:
    Promise.resolve({ slug: "..." })` cuando llama
    `ProjectDetailPage` directamente. Esto está documentado en R19
    casos 2 y 3.

### Decisión 10 — Mock de `notFound` en el test 3 (R19 caso 3)
- **Elegido:** En el test "invokes notFound when the slug does not
  exist", mockear `next/navigation` con `vi.mock`:
  ```ts
  import * as nextNavigation from "next/navigation";

  vi.mock("next/navigation", () => ({
    notFound: vi.fn(() => {
      // Re-throw para emular el comportamiento real de Next
      // (interrumpe el render). El test captura via try/catch o
      // expect(...).rejects.
      throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
    }),
  }));

  it("invokes notFound when the slug does not exist", async () => {
    setFixtureDir("detail-three");
    await expect(
      ProjectDetailPage({ params: Promise.resolve({ slug: "does-not-exist" }) }),
    ).rejects.toThrow(/404/);
    expect(vi.mocked(nextNavigation.notFound)).toHaveBeenCalledTimes(1);
  });
  ```
- **Descartado A:** No mockear `notFound`; dejar que el throw real
  de Next interrumpa el test y verificar el throw con `expect(...).rejects`.
- **Descartado B:** Mockear `notFound` para devolver `undefined` y
  verificar solo la llamada, sin esperar que el render se
  interrumpa.
- **Por qué:**
  - **Sin mock (Descartado A)**: `next/navigation`'s real
    `notFound` lanza un objeto opaco (`isNextNotFoundError`) que en
    jsdom no es reconocido por Next runtime — la aserción podría
    funcionar (es un throw), pero no podemos contar invocaciones
    fácilmente. Mockear permite assertion explícito.
  - **Mock que no lanza (Descartado B)** dejaría el render
    continuar después de la llamada a `notFound`, con
    `project = undefined`, lo cual probablemente lanzaría un
    `TypeError` distinto (acceso a `.title` de `undefined`) y
    confundiría al test.
  - **El mock elegido emula el throw real de Next y permite
    contar invocaciones.** Es el patrón estándar para este tipo
    de tests en Next 15 App Router (ver doc oficial:
    https://nextjs.org/docs/app/api-reference/functions/not-found#testing).
  - **Importante:** el `vi.mock` debe estar a nivel de archivo
    (hoisted). En `afterEach`, restaurar con `vi.restoreAllMocks`
    para que otros tests del archivo no hereden el mock. El test
    2 ("renders title and embed") y los demás tests asumen
    `notFound` real (no mockeado) — pero como solo el test 3
    invoca slug inexistente, en la práctica `notFound` no se
    llama nunca en los otros tests, así que el comportamiento
    real vs mockeado es irrelevante para ellos. **Alternativa
    más limpia:** colocar el `vi.mock` y el test 3 en un
    `describe` aparte; o restaurar el módulo en `afterEach` con
    `vi.doUnmock`. El implementer decide la forma exacta; el
    contrato del test (`expect(...).rejects.toThrow(/404/)` +
    `expect(notFound).toHaveBeenCalledTimes(1)`) es lo importante.

### Decisión 11 — Fixtures: `detail-three/` con 3 proyectos, `detail-todo/` con 1
- **Elegido:** Crear los dos fixture sets descritos en R23.

  `detail-three/`:

  | Archivo            | slug           | year | category          | featured | role     | client | tags         | summary                            | body                                                 |
  |--------------------|----------------|------|-------------------|----------|----------|--------|--------------|------------------------------------|------------------------------------------------------|
  | `delta-2025.mdx`   | `delta-2025`   | 2025 | `commercial`      | true     | `Editor` | `Test` | `["test"]`   | `Delta fixture for detail page.`   | dos párrafos separados por `\n\n` (ver R23)          |
  | `echo-2024.mdx`    | `echo-2024`    | 2024 | `music-video`     | false    | `Editor` | `Test` | `["test"]`   | `Echo fixture for detail page.`    | `Body.`                                              |
  | `foxtrot-2023.mdx` | `foxtrot-2023` | 2023 | `motion-graphics` | false    | `Editor` | `Test` | `["test"]`   | `Foxtrot fixture for detail page.` | `Body.`                                              |

  Todos: `videoProvider: "youtube"`, `videoId: "abcdefghij<N>"`
  (`abcdefghij1`/`2`/`3`), `thumbnail: "/thumbnails/<slug>.jpg"`.

  `detail-todo/`:

  | Archivo         | slug        | year | category    | featured | role                 | client | tags | summary                              | body                                                              |
  |-----------------|-------------|------|-------------|----------|----------------------|--------|------|--------------------------------------|-------------------------------------------------------------------|
  | `lima-2026.mdx` | `lima-2026` | 2026 | `narrative` | false    | `TODO: confirmar`    | `TODO` | `[]` | `TODO — resumen breve del proyecto.` | `TODO — cuerpo del proyecto (proceso, herramientas, créditos).`  |

  Todos: `videoProvider: "youtube"`, `videoId: "abcdefghij9"`,
  `thumbnail: "/thumbnails/lima.jpg"`, `title: "Lima 2026"`.

- **Descartado A:** Reutilizar `work-three/` (creado por #7
  `projects_grid`). No tiene metadata real diversa para ejercitar
  R12, pero podría usarse para el test de `generateStaticParams`.
- **Descartado B:** Reutilizar `home-featured-two/` (creado por #6).
  Solo 2 proyectos, insuficiente para test cíclico claro (último →
  primero = posición 2 → posición 1).
- **Descartado C:** Crear un único fixture set híbrido con 4
  proyectos donde uno tiene placeholders TODO y los demás no.
- **Por qué:**
  - **Fixture sets separados son más diagnosticables.** Si un test
    falla, el nombre del set (`detail-three` vs `detail-todo`)
    indica inmediatamente qué condición se está probando. Un set
    híbrido obligaría a saber por slug cuál fila debe ocultarse.
  - **Reutilizar `work-three/` (Descartado A)** crearía
    acoplamiento entre tests de features. Si en una feature futura
    se cambian los datos de `work-three/`, romperían los tests de
    `/work/[slug]` sin razón. Crear fixtures dedicados aísla la
    cobertura de cada feature.
  - **Slug `lima-2026`** sigue el alfabeto fonético OTAN (alpha,
    bravo, charlie, delta, echo, foxtrot, lima). `lima` reduce
    confusión con el resto (no colisiona con `alpha-2024` ni con
    `delta-2025` de `detail-three`). Año `2026` es deliberadamente
    distinto al rango de `detail-three/` para que, si por error un
    test apunta a un fixture set equivocado, el cambio sea
    detectable.
  - **Body multi-párrafo solo en `delta-2025`.** Suficiente para
    R10. Los otros dos pueden tener body de una línea ("Body.").
    Sobrecargar todos los fixtures con bodies largos es ruido.

### Decisión 12 — Layout responsive de la página
- **Elegido:** Layout de columna única en mobile y desktop, con
  un `<Stack direction="column" gap="10">` que ordena los cinco
  bloques verticalmente. El bloque metadata internamente es un
  grid de 2 columnas en `md:` (label izquierda, valor derecha) y
  una columna en mobile (label arriba, valor debajo).
- **Descartado A:** Layout de dos columnas en desktop (player +
  sidebar de metadata a la derecha).
- **Descartado B:** Layout asimétrico con metadata flotante sobre
  el player.
- **Por qué:**
  - **Dos columnas (Descartado A)** requeriría que el player
    ocupara ~60-70% del ancho y la sidebar ~30-40%. En `default`
    (70rem), el player quedaría a ~750px (a 16:9, ~420px de alto)
    y la sidebar a ~430px de ancho — la sidebar sería holgada para
    5 filas, y el player se reduciría comparado a layout una
    columna (donde mide 1120px de ancho, ~630px de alto). Un
    portfolio de video debería mostrar el video lo más grande
    posible.
  - **Metadata flotante (Descartado B)** introduce posicionamiento
    absoluto y rompe la legibilidad cuando el visitante hace
    scroll.
  - **Una columna** es coherente con `/work` (también una columna
    estructural: header + grid; el grid responde dentro), con la
    home (hero + showreel + cards verticales), y con `/about` y
    `/contact` futuras (probablemente columna única). El usuario
    percibe el sitio como "scroll vertical" sin layouts laterales.

---

## Firmas / contratos clave

### `<ProjectDetail>` (Server Component)

```ts
// src/components/project-detail/ProjectDetail.tsx
import type { Project } from "@/lib/content";

type ProjectDetailProps = {
  project: Project;
  nextProject: Project;
};

export function ProjectDetail({
  project,
  nextProject,
}: ProjectDetailProps): JSX.Element;
```

Helpers internos no exportados (mismo archivo):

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

Render esperado (esquemático; clases Tailwind condensadas):

```tsx
import Link from "next/link";

import { Stack } from "@/components/Stack";
import { VideoEmbed } from "@/components/video-embed/VideoEmbed";
import { CATEGORY_LABELS_ES } from "@/lib/content-schema";
import type { Project } from "@/lib/content";

export function ProjectDetail({ project, nextProject }: ProjectDetailProps) {
  const showRole = !isPlaceholder(project.role);
  const showClient = !isPlaceholder(project.client);
  const showTags = project.tags.length > 0;
  const paragraphs = splitBodyParagraphs(project.body);

  return (
    <Stack direction="column" gap="10">
      <h1
        data-testid="project-detail-title"
        className="font-display text-4xl md:text-6xl font-semibold tracking-tight text-text"
      >
        {project.title}
      </h1>

      <dl
        data-testid="project-detail-metadata"
        className="grid grid-cols-1 gap-y-2 md:grid-cols-[max-content_1fr] md:gap-x-6 font-body text-base md:text-lg"
      >
        {showRole && (
          <>
            <dt className="font-medium text-text-muted">Rol</dt>
            <dd className="text-text">{project.role}</dd>
          </>
        )}
        {showClient && (
          <>
            <dt className="font-medium text-text-muted">Cliente</dt>
            <dd className="text-text">{project.client}</dd>
          </>
        )}
        <dt className="font-medium text-text-muted">Año</dt>
        <dd className="text-text">{project.year}</dd>
        <dt className="font-medium text-text-muted">Categoría</dt>
        <dd className="text-text">{CATEGORY_LABELS_ES[project.category]}</dd>
        {showTags && (
          <>
            <dt className="font-medium text-text-muted">Etiquetas</dt>
            <dd className="text-text">{project.tags.join(", ")}</dd>
          </>
        )}
      </dl>

      <VideoEmbed
        provider={project.videoProvider}
        videoId={project.videoId}
        title={project.title}
        thumbnail={project.thumbnail}
        autoplay={false}
        loop={false}
        muted={false}
        controls={true}
      />

      {paragraphs.length > 0 && (
        <section
          data-testid="project-detail-body"
          className="flex flex-col gap-4 font-body text-base md:text-lg text-text"
        >
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </section>
      )}

      <Link
        href={`/work/${nextProject.slug}`}
        data-testid="project-detail-next-link"
        className="group mt-8 inline-flex flex-col gap-1 text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent"
      >
        <span className="text-xs md:text-sm uppercase tracking-wide text-text-muted group-hover:text-accent">
          Próximo proyecto
        </span>
        <span className="font-display text-2xl md:text-3xl font-medium">
          {nextProject.title} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </Stack>
  );
}
```

Notas:
- El render NO incluye `<main>` (el layout global lo provee).
- El render NO incluye `<SiteHeader>` ni `<SiteFooter>` (el layout
  global los provee).
- El `<Stack gap="10">` da ritmo vertical generoso (40px) entre
  los cinco bloques, alineado con el patrón editorial del resto
  del sitio.
- Las clases CSS exactas son orientativas; el implementer puede
  ajustar nombres puntuales (ej.: usar `text-5xl` en vez de
  `text-4xl` en el h1 si lo encuentra más coherente con la home).
  Lo invariante es: estructura semántica (`<h1>`, `<dl>`,
  `<section>`, `<Link>`), `data-testid`s exactos (R21), microcopy
  exacto (R24), `autoplay={false}` en el `<VideoEmbed>` (R6),
  política de placeholders (R12).

### `src/app/work/[slug]/page.tsx` (Server Component)

```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { ProjectDetail } from "@/components/project-detail/ProjectDetail";
import { getAllProjects, getProjectBySlug } from "@/lib/content";

type RouteParams = { slug: string };

type PageProps = {
  params: Promise<RouteParams>;
};

export async function generateStaticParams(): Promise<RouteParams[]> {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (project === null) return {};

  const description = project.summary.trim().toLowerCase().startsWith("todo")
    ? undefined
    : project.summary;

  return {
    title: project.title,
    description,
    openGraph: {
      title: project.title,
      description,
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) {
    notFound();
  }
  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <Container size="default" as="section" className="mt-12 md:mt-16">
      <ProjectDetail project={project} nextProject={nextProject} />
    </Container>
  );
}
```

Notas:
- Sin `"use client"` (Server Component async).
- Sin `export const dynamic = ...` (default es estático; con
  `generateStaticParams` + `getProjectBySlug` la página se
  prerenderiza por slug en build).
- `notFound()` se importa de `next/navigation`; al invocarse,
  Next interrumpe el render y monta `src/app/not-found.tsx` dentro
  del layout global.
- El `Container` envuelve el detalle con `as="section"` siguiendo
  el patrón de `src/app/work/page.tsx`.
- Una sola llamada a `getAllProjects()` (cacheada). NO se llama
  además `getProjectBySlug(slug)` separadamente — buscamos el
  índice una vez y reutilizamos.

### Fixtures de test

**`tests/fixtures/content/projects/detail-three/delta-2025.mdx`:**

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
summary: "Delta fixture for detail page."
---

Primer párrafo del proyecto Delta.

Segundo párrafo del proyecto Delta.
```

**`tests/fixtures/content/projects/detail-three/echo-2024.mdx`:**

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
summary: "Echo fixture for detail page."
---

Body.
```

**`tests/fixtures/content/projects/detail-three/foxtrot-2023.mdx`:**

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
summary: "Foxtrot fixture for detail page."
---

Body.
```

**`tests/fixtures/content/projects/detail-todo/lima-2026.mdx`:**

```yaml
---
slug: "lima-2026"
title: "Lima 2026"
year: 2026
role: "TODO: confirmar"
client: "TODO"
category: "narrative"
videoProvider: "youtube"
videoId: "abcdefghij9"
thumbnail: "/thumbnails/lima.jpg"
tags: []
featured: false
summary: "TODO — resumen breve del proyecto."
---

TODO — cuerpo del proyecto (proceso, herramientas, créditos).
```

### Patrón de los tests (`tests/project-detail-page.test.tsx`)

Estructura esperada (orientativa; el implementer puede ajustar la
forma del helper si encuentra una más limpia, pero el contrato de
los 10 `it(...)` es el de R19 + R20):

```tsx
import path from "node:path";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import ProjectDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/work/[slug]/page";
import { __resetProjectsCache } from "@/lib/content";

const FIXTURE_ROOT = path.resolve(__dirname, "fixtures", "content", "projects");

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

describe("<ProjectDetailPage>", () => {
  beforeEach(() => {
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    __resetProjectsCache();
    vi.restoreAllMocks();
  });

  it("generateStaticParams returns one entry per project fixture", async () => { /* … */ });
  it("renders the title and the video embed when slug is valid", async () => { /* … */ });
  it("invokes notFound when the slug does not exist", async () => { /* … (con vi.mock) */ });
  it("renders metadata rows for fields that are not TODO placeholders", async () => { /* … */ });
  it("hides metadata rows whose value starts with TODO", async () => { /* … */ });
  it("renders the body as paragraphs split by blank lines", async () => { /* … */ });
  it("cyclically links the last project to the first", async () => { /* … */ });
  it("generateMetadata returns title and description from the project", async () => { /* … */ });
  it("generateMetadata omits description when summary starts with TODO", async () => { /* … */ });
  it("generateMetadata returns empty metadata when slug does not exist", async () => { /* … */ });
});
```

`installMatchMedia` ES necesario aquí (a diferencia de
`projects_grid`), porque `<ProjectDetail>` monta `<VideoEmbed>`,
que llama `window.matchMedia` en su `useEffect`. Misma plantilla
que `tests/home-page.test.tsx`. Como el `useEffect` corre solo
client-side y los tests usan jsdom (no SSR), basta con tener
`matchMedia` disponible cuando React monta el componente.

Para el test 3 ("invokes notFound"), el `vi.mock("next/navigation",
...)` debe ir a nivel de archivo (hoisted por vitest). Para evitar
que ese mock afecte los otros tests, el implementer puede:
- Opción A: colocar `vi.mock` y el test 3 en un `describe` separado
  con su propio `beforeAll`/`afterAll`.
- Opción B: usar `vi.doMock` dentro del propio `it()` con
  `vi.resetModules` antes y después.
- Opción C: dejar el `vi.mock` a nivel de archivo y aceptar que
  todos los tests ven `notFound` mockeado (no es un problema
  porque solo el test 3 lo invoca).

La Opción C es la más simple y la recomendada para esta feature.
El implementer la usa salvo que encuentre razón documentada para
las otras.

---

## Riesgos y mitigaciones

1. **Riesgo:** `next/navigation`'s `notFound()` no se puede
   testear con `vi.fn` en jsdom porque Next 15 podría haber
   cambiado la implementación entre minor versions, y el test 3
   rompería sin pista clara.
   **Mitigación:** El `vi.mock` definido en Decisión 10 sobrescribe
   completamente el módulo `next/navigation`; el implementer no
   depende de la implementación real de Next durante el test. El
   test 3 verifica solo que la página invoca `notFound`, no que
   Next responda con un 404 real (eso lo cubre `npm run build`
   prerendering + smoke test).

2. **Riesgo:** El render `await ProjectDetailPage({ params:
   Promise.resolve({...}) })` no funciona si Vitest no soporta
   componentes async fuera de un harness oficial de Next.
   **Mitigación:** El patrón es soportado por React 19 + Vitest 2
   en jsdom (un async function devuelve un Promise<JSX.Element>;
   awaitearlo da el elemento, y `render()` de Testing Library lo
   monta normalmente). Si en runtime hay problemas con suspensión
   pendiente, el implementer envuelve la llamada en `<Suspense>`
   o usa `act()` async. Es el mismo patrón usado en
   `tests/home-page.test.tsx` (donde `HomePage` no es async pero
   importa server components). Si llegara a romper, el implementer
   escala con detalle en `progress/impl_project_detail_page.md`.

3. **Riesgo:** El test 2 verifica que el `<iframe>` existe, pero
   `<VideoEmbed>` con `autoplay={false}` y `prefers-reduced-motion:
   false` debería montar el `<iframe>` directamente (no el poster).
   Si por alguna razón cambia el comportamiento del componente,
   el test rompería.
   **Mitigación:** El contrato de `<VideoEmbed>` desde home_page
   #6 garantiza que `autoplay=false` siempre monta el `<iframe>`
   (no el poster; el poster solo aparece cuando `autoplay=true &&
   reducedMotion=true && !userActivated`). El test 2 fija
   `installMatchMedia(false)` (no reducedMotion), reforzando la
   garantía. Si el contrato de `<VideoEmbed>` cambia en una
   feature futura, esta feature está protegida por el invariante
   "tests verdes antes de PR".

4. **Riesgo:** `getAllProjects()` cachea entre tests; si un test
   no llama `__resetProjectsCache()` antes de cambiar fixture set,
   se ven datos del set anterior.
   **Mitigación:** El helper `setFixtureDir` invoca
   `__resetProjectsCache()` después de stubear la env var. El
   `afterEach` también la llama. El patrón está validado en
   `tests/home-page.test.tsx` y `tests/projects-grid.test.tsx`;
   reusamos sin cambios.

5. **Riesgo:** `splitBodyParagraphs` separa por `\n{2,}` que es
   `\n\n` o más. Si un body usa solo `\n` simple para separar
   bloques (sin línea en blanco), todo el body se interpreta como
   un único párrafo.
   **Mitigación:** Este es el comportamiento esperado y consistente
   con Markdown estándar (CommonMark). El usuario debe usar `\n\n`
   para separar párrafos. El body de los 4 fixtures de producción
   tiene una sola línea, así que producirá un único `<p>` —
   correcto. El fixture `detail-three/delta-2025.mdx` tiene
   explícitamente `\n\n` entre los dos párrafos.

6. **Riesgo:** `next-mdx-remote` u otro paquete se instala
   "transparentemente" como peer-dep en una feature futura sin
   actualizar este spec, y se asume erróneamente que el render
   rico ya está soportado en `/work/[slug]`.
   **Mitigación:** R29 prohíbe explícitamente la instalación en
   esta feature. La feature de retrofit deberá modificar
   `<ProjectDetail>` y actualizar este spec o crear uno nuevo
   (`mdx_rich_render`). El reviewer de cualquier feature que toque
   `package.json` o `<ProjectDetail>` debe verificar trazabilidad.

7. **Riesgo:** Un proyecto con `summary` válido (no TODO) pero muy
   largo aparece truncado en el `<meta name="description">` de
   producción (Google trunca a ~155 caracteres).
   **Mitigación:** No es alcance de esta feature. El schema Zod ya
   limita `summary` a `max(280)`. Si en review se pide truncado
   explícito, se hace en la feature #12 `seo_metadata` (responsable
   de toda la metadata SEO completa).

8. **Riesgo:** Tailwind purge no incluye `md:grid-cols-[max-content_1fr]`
   y el grid de metadata se ve mal en producción.
   **Mitigación:** La clase es estándar de Tailwind 3.x con la
   sintaxis `[...]` arbitrary values. El escaneo de
   `tailwind.config.ts` cubre `./src/**/*.{ts,tsx,mdx}`. Como la
   clase vive literal en
   `src/components/project-detail/ProjectDetail.tsx`, será
   detectada. El smoke test manual de T-final lo verifica
   visualmente.

---

## Verificación

Tras la implementación, los siguientes invariantes deben sostenerse
(en orden, según `docs/verification.md`):

1. `npm run typecheck` — cero errores.
2. `npm run lint` — cero warnings.
3. `npm run test` — todos los tests verdes, incluido
   `tests/project-detail-page.test.tsx` con sus 10 `it(...)`.
   El total de tests del repo debe crecer en exactamente 10
   respecto a la baseline post-projects_grid (88 tests).
4. `npm run build` — exit 0; las rutas `/work/<slug>` aparecen
   prerenderizadas para cada uno de los 4 fixtures de producción
   (`/work/correccion-de-color`, `/work/short-3d-horror-animation`,
   `/work/bismarck-sabaton-lyrics-video`,
   `/work/transformers-fan-made-intro`).
5. Smoke test manual: `npm run build && npm start`, abrir
   sucesivamente cada una de las 4 URLs, verificar:
   - `<h1>` con el título del proyecto.
   - Bloque metadata visible: solo "Año" y "Categoría" (los demás
     campos son TODO en producción y se ocultan).
   - `<VideoEmbed>` renderiza un `<iframe>` con `src` apuntando a
     `youtube-nocookie.com/embed/<videoId>` sin `autoplay=1`.
   - Body como un único `<p>` con texto `"TODO — cuerpo del
     proyecto (proceso, herramientas, créditos)."` (visible
     porque el body no se trata como placeholder — la política
     R12 aplica solo a `role` y `client`; el body se renderiza
     tal cual). Esta nota es relevante para el reviewer.
   - Enlace al pie "Próximo proyecto" con el título del siguiente.
     Click navega cíclicamente al siguiente en orden alfabético
     (todos year=2026, así que el orden es por slug ascendente).
   - Click en el último → navega al primero (ciclo).
   - URL inventada (`/work/foo-bar-baz`) → 404 con layout global.
   - Tab desde top: foco visible en logo → nav → metadata (skip,
     no focusable) → iframe del video (focusable por default del
     browser) → link "Próximo proyecto" → footer.
   - Console del browser: sin errores ni warnings (los iframes
     YouTube pueden emitir warnings de cookies; eso es third-party
     y aceptable).

El detalle completo de la checklist va en
`progress/impl_project_detail_page.md` cuando el implementer cierre.

---

## Trazabilidad inversa (decisión → requirement(s) impactado(s))

| Decisión       | Cubre / sustenta                                  |
|----------------|---------------------------------------------------|
| Decisión 1     | R10, R29                                          |
| Decisión 2     | R22                                               |
| Decisión 3     | R8 (cíclico), R22                                 |
| Decisión 4     | R4, R14, R20 (caso 10)                            |
| Decisión 5     | R12, R13                                          |
| Decisión 6     | R12, R15                                          |
| Decisión 7     | R8, R9, R24                                       |
| Decisión 8     | R16                                               |
| Decisión 9     | R2, R3, R14, R19 (casos 1, 2, 3), R20             |
| Decisión 10    | R19 (caso 3)                                      |
| Decisión 11    | R23                                               |
| Decisión 12    | R16, R17                                          |
