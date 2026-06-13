# home_page — Requirements

> Página `/` del portfolio: hero (nombre + rol) → showreel embebido →
> sección "Trabajos destacados" con cards de proyectos `featured: true`
> → CTA final a `/work`. Introduce los componentes reutilizables
> `<VideoEmbed>` y `<ProjectCard>` que se consumirán también en las
> features #7 (`projects_grid`) y #8 (`project_detail_page`).
>
> Política activa del proyecto: **todo microcopy visible al usuario va
> en español natural (voseo rioplatense)**; los strings en inglés del
> `acceptance` original se traducen y la decisión queda documentada en
> `design.md`. **Proveedor de video por defecto: YouTube**; el schema
> sigue soportando `vimeo` (no se rompe el contrato de `content_schema`),
> pero el showreel del home usa `youtube` y todo nuevo fixture del
> portfolio se elige YouTube hasta nuevo aviso.

## User Story

Como visitante del portfolio, al llegar a `/` quiero ver en orden:
(1) el nombre y rol del autor, (2) un showreel embebido que represente
su trabajo, y (3) una selección curada de proyectos destacados con un
acceso claro a la grilla completa de `/work`, para entender en menos de
diez segundos quién es Luciano Oliver y qué hace, y poder explorar más
si me interesa.

---

## Requirements (EARS)

### R1
El sistema DEBE renderizar `src/app/page.tsx` como Server Component que
consume `getAllProjects()` de `src/lib/content.ts` y compone, en este
orden vertical, tres bloques: (1) hero, (2) showreel, (3) sección
"Trabajos destacados", seguida de un CTA final a `/work`.

### R2
El hero DEBE mostrar el string literal `"Luciano Oliver"` como `<h1>`
y, debajo, el valor de `SITE_CONFIG.role` (definido en
`src/lib/site-config.ts`, valor canónico actual `"Diseñador Multimedia
y Editor"`) como subtítulo.

### R3
El hero NO DEBE hardcodear el rol del autor en el JSX de la página: el
rol DEBE leerse exclusivamente de `SITE_CONFIG.role` para que el ajuste
de microcopy se centralice en un único archivo.

### R4
El sistema DEBE renderizar, inmediatamente debajo del hero, un showreel
embebido vía `<VideoEmbed>` cuyo `provider` y `videoId` provienen de
`SITE_CONFIG.showreel` (un campo nuevo de `SITE_CONFIG`; ver R5).

### R5
`src/lib/site-config.ts` DEBE exponer un nuevo campo
`SITE_CONFIG.showreel` con shape `{ provider: "youtube" | "vimeo";
videoId: string; title: string }`. El valor por defecto que esta
feature instala DEBE ser `{ provider: "youtube", videoId:
"7e2t2yzacrI", title: "Moho Animation Reel" }` (ID YouTube real
confirmado por el usuario en sesión 2026-06-05). El patrón
`YOUTUBE_SHOWREEL_ID_TBD` queda documentado en `design.md` como
convención de placeholder greppable para futuras rotaciones, pero NO
DEBE aparecer en `src/` con el valor literal del placeholder.

### R6
El sistema DEBE exponer un componente reutilizable `<VideoEmbed>` en
`src/components/video-embed/VideoEmbed.tsx` que:
- es un Client Component (declara `"use client"` como primera línea),
- acepta props `provider: "youtube" | "vimeo"`, `videoId: string`,
  `title: string`, `thumbnail?: string`, `aspectRatio?: "16:9"`
  (default `"16:9"`), y los flags opcionales `autoplay?: boolean`
  (default `false`), `loop?: boolean` (default `false`), `muted?:
  boolean` (default `false`), `controls?: boolean` (default `true`),
- renderiza el iframe del proveedor con `title={title}` (no vacío),
  `loading="lazy"`, `allow="accelerometer; autoplay; clipboard-write;
  encrypted-media; gyroscope; picture-in-picture; web-share"`,
  `allowFullScreen` y un wrapper con `aspect-ratio: 16/9`.

### R7
CUANDO `<VideoEmbed provider="youtube" videoId="<id>">` se renderiza
con autoplay desactivado, el `src` del `<iframe>` DEBE empezar por
`https://www.youtube-nocookie.com/embed/<id>?` e incluir, como mínimo,
los parámetros `rel=0` y `modestbranding=1`. NO DEBE incluir el
parámetro `autoplay=1`.

### R8
CUANDO `<VideoEmbed provider="vimeo" videoId="<id>">` se renderiza, el
`src` del `<iframe>` DEBE empezar por
`https://player.vimeo.com/video/<id>?` e incluir, como mínimo, el
parámetro `dnt=1`. NO DEBE incluir el parámetro `autoplay=1` si
autoplay está desactivado.

### R9
CUANDO `<VideoEmbed autoplay loop muted>` se renderiza con
`provider="youtube"`, el `src` resultante DEBE incluir `autoplay=1`,
`mute=1`, `loop=1` y `playlist=<videoId>` (este último es obligatorio
para que el loop funcione en YouTube), todos en la query string.

### R10
CUANDO `<VideoEmbed autoplay loop muted>` se renderiza con
`provider="vimeo"`, el `src` resultante DEBE incluir `autoplay=1`,
`muted=1` y `loop=1`, todos en la query string, además del ya presente
`dnt=1`.

### R11
SI el usuario tiene `prefers-reduced-motion: reduce` activado ENTONCES
`<VideoEmbed>` NO DEBE renderizar el iframe en el primer paint: DEBE
renderizar en su lugar un poster (next/image si `thumbnail` está
presente, o un placeholder neutro `<div>` con la misma proporción
`aspect-ratio: 16/9` si no) y un botón `<button type="button"
aria-label="Reproducir <title>">` superpuesto. La consulta de la media
query DEBE hacerse vía `window.matchMedia("(prefers-reduced-motion:
reduce)")` dentro de un `useEffect` (no en el render del server),
asumiendo `false` como valor inicial seguro.

### R12
CUANDO el usuario hace click en el botón play del poster de R11, el
componente DEBE reemplazar el poster por el iframe del proveedor en el
mismo wrapper. SI la prop `autoplay` original era `true` ENTONCES el
iframe resultante DEBE incluir `autoplay=1` en la URL (el click cuenta
como user gesture y no viola la política de `prefers-reduced-motion`).
SI la prop `autoplay` era `false` ENTONCES el iframe NO DEBE incluir
`autoplay=1`.

### R13
El sistema DEBE exponer un componente reutilizable `<ProjectCard>` en
`src/components/project-card/ProjectCard.tsx` que:
- es un Server Component (sin `"use client"`),
- acepta una prop `project: Project` (el tipo exportado por
  `src/lib/content.ts`),
- renderiza un `<a href="/work/<slug>">` que envuelve un `<article>`
  (o equivalente accesible) con: (a) la `thumbnail` via `next/image`
  con `alt={project.title}` y `aspect-ratio: 16/9`, (b) el `title` del
  proyecto, (c) el `year` del proyecto, (d) la `category` del
  proyecto (visible como texto, no como slug crudo — ver R14).

### R14
`<ProjectCard>` DEBE mostrar la categoría del proyecto en español
legible (no el slug interno). El mapeo `ProjectCategory →
displayLabelEs` DEBE vivir en `src/lib/content-schema.ts` o en un
módulo dedicado bajo `src/lib/` (decisión en `design.md`) y DEBE ser
exhaustivo sobre `PROJECT_CATEGORIES` (todas las categorías presentes
en el enum tienen una etiqueta en español).

### R15
`<ProjectCard>` DEBE aplicar `:focus-visible` heredado del design
system (no se sobreescribe el outline global) en su elemento
focusable (el `<a>`) y DEBE incluir un estado `hover` perceptible en
desktop (al menos: leve `scale` de la thumbnail con `duration-base`
del design system + cambio de color del título a `text-text`).

### R16
La sección "Trabajos destacados" DEBE renderizar `<ProjectCard>` para
cada proyecto con `featured: true` devuelto por `getAllProjects()`. El
orden DEBE ser el que retorne `getAllProjects()` (year desc, slug asc
en empate). El número de cards mostradas DEBE estar capado a un máximo
de 6: si `featured.length > 6`, solo se renderizan las primeras 6.

### R17
CUANDO `getAllProjects().filter(p => p.featured).length === 0`, la
sección entera "Trabajos destacados" (encabezado + grid + CTA "Ver
todos los trabajos →") NO DEBE renderizarse. En particular, NO DEBE
aparecer un encabezado huérfano sin grid.

### R18
DONDE la sección "Trabajos destacados" se renderiza (es decir,
`featured.length >= 1`), el encabezado DEBE contener exactamente el
texto literal `"Trabajos destacados"` como `<h2>`.

### R19
DONDE la sección "Trabajos destacados" se renderiza, debajo del grid
DEBE aparecer un único CTA con el texto literal `"Ver todos los
trabajos →"` (la flecha es un nodo de texto separado dentro de un
`<span aria-hidden="true">` para que el screen reader solo lea "Ver
todos los trabajos") cuyo `href` DEBE ser exactamente `"/work"`.

### R20
El CTA "Ver todos los trabajos →" DEBE reusar el patrón visual `CTA_CLASS`
ya establecido en `src/app/not-found.tsx` y `src/app/error.tsx`
(`inline-flex items-center gap-2 text-base md:text-lg font-medium
text-text transition-colors duration-base ease-out hover:text-accent
focus-visible:text-accent`). El valor exacto puede declararse como
constante local de la página (no se introduce todavía un componente
`<CTALink>` reutilizable; ver alternativa descartada en `design.md`).

### R21
El grid de la sección "Trabajos destacados" DEBE ser responsive: 1
columna en mobile (`< 768px`), 2 columnas en tablet (`md:`), 3
columnas en desktop (`lg:`). Esta regla aplica solo al home — la
grilla completa de `/work` se define en la feature #7.

### R22
El sistema DEBE incluir el archivo de test
`tests/video-embed.test.tsx` con, al menos, los siguientes casos:
- `it("renders a YouTube iframe with privacy-enhanced src for the given videoId")`
  — assertea `provider="youtube" videoId="abc123"` produce un iframe
  con `src` que empieza por `https://www.youtube-nocookie.com/embed/abc123?`
  y contiene `rel=0` y `modestbranding=1`. Cubre R6, R7.
- `it("renders a Vimeo iframe with dnt=1 for the given videoId")` —
  cubre R6, R8.
- `it("includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed when autoplay+loop+muted are set")`
  — cubre R9.
- `it("includes autoplay=1, muted=1, loop=1 on a Vimeo embed when autoplay+loop+muted are set")`
  — cubre R10.
- `it("does not render the iframe on first paint when prefers-reduced-motion is set, shows a play button instead")`
  — mockea `window.matchMedia` para devolver `matches: true` ante la
  query `(prefers-reduced-motion: reduce)`. Cubre R11.
- `it("swaps the poster for the iframe when the play button is clicked under prefers-reduced-motion")`
  — cubre R12.

### R23
El sistema DEBE incluir el archivo de test
`tests/project-card.test.tsx` con, al menos:
- `it("renders an article that links to /work/<slug>")` — cubre R13.
- `it("renders the thumbnail with alt set to the project title")` —
  cubre R13.
- `it("renders the project title, year, and category label in Spanish")`
  — assertea que `category="music-video"` se muestra como su etiqueta
  ES (p. ej. `"Videoclip"`), no como el slug. Cubre R13, R14.

### R24
El sistema DEBE incluir el archivo de test `tests/home-page.test.tsx`
con, al menos:
- `it("renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG")`
  — cubre R2, R3.
- `it("renders the showreel section using SITE_CONFIG.showreel")` —
  cubre R4, R5 (assertea presencia de un `<iframe>` cuyo `src`
  contenga el `videoId` configurado, o presencia del poster placeholder
  si `prefers-reduced-motion` está mockeado).
- `it("renders one ProjectCard per featured fixture when two fixtures are featured")`
  — apunta `LUCIANO_CONTENT_DIR` a un set de fixtures con exactamente 2
  proyectos `featured: true` y assertea 2 cards. Cubre R16.
- `it("does not render the 'Trabajos destacados' heading when no fixtures are featured")`
  — apunta `LUCIANO_CONTENT_DIR` a un set sin `featured: true` y
  assertea que el texto `"Trabajos destacados"` no aparece en el DOM.
  Cubre R17, R18.
- `it("renders the 'Ver todos los trabajos →' CTA linking to /work when there is at least one featured project")`
  — cubre R19, R20.
- `it("caps the number of featured cards at 6")` — fixture con 7+
  `featured: true` muestra exactamente 6 cards. Cubre R16.

### R25
SI el fixture set apuntado por `LUCIANO_CONTENT_DIR` para los tests del
home contiene proyectos cuya combinación de `videoProvider` y
`videoId` sería inválida en `content_schema` ENTONCES los tests NO
DEBEN cargar (Zod aborta en `getAllProjects`). Por consiguiente, los
fixtures de test específicos de esta feature DEBEN ser válidos según
`ProjectFrontmatterSchema` aunque algunos campos sean placeholders
(p. ej. `videoId: "abc123def45"` para YouTube).

### R26
El sistema DEBE garantizar que `<VideoEmbed>` y `<ProjectCard>` viven
en `src/components/video-embed/` y `src/components/project-card/`
respectivamente (sub-carpetas `kebab-case`, archivos `PascalCase.tsx`),
siguiendo la convención establecida por `site-header/` y
`site-footer/`. NO se permiten archivos sueltos `VideoEmbed.tsx` ni
`ProjectCard.tsx` directamente bajo `src/components/`.

### R27
`./init.sh` DEBE PASAR tras la implementación: typecheck OK, lint OK,
todos los tests verdes (incluidos los nuevos `tests/video-embed.test.tsx`,
`tests/project-card.test.tsx`, `tests/home-page.test.tsx`), `npm run
build` sin errores ni warnings.

### R28
`SITE_CONFIG.showreel.videoId` DEBE ser literalmente el string
`"7e2t2yzacrI"` (11 caracteres, ID YouTube real provisto por el
usuario, video "Moho Animation Reel"). Verificable via test que lee
`SITE_CONFIG.showreel.videoId` y assertea igualdad estricta con
`"7e2t2yzacrI"`, y via test que assertea que `SITE_CONFIG.showreel.title
=== "Moho Animation Reel"`.

### R29
`next.config.ts` DEBE incluir `i.ytimg.com` en
`images.remotePatterns` para que `next/image` pueda cargar las
thumbnails de YouTube (`https://i.ytimg.com/vi/<videoId>/hqdefault.jpg`)
sin romper el build. El bloque a añadir DEBE tener la forma:
```ts
images: {
  remotePatterns: [
    { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
  ],
},
```
SI esta configuración falta ENTONCES `next/image` lanza un error en
build/runtime al renderizar `<ProjectCard>` para los fixtures de
producción (cuyo `thumbnail` apunta al CDN de YouTube).

### R30
Los cuatro archivos de `content/projects/` DEBEN ser reemplazados
por los cuatro videos reales del canal del usuario (los 4 IDs YouTube
restantes una vez que `7e2t2yzacrI` se asignó al showreel). El set
final DEBE ser exactamente:

| Slug                              | videoId       | Título                                              | Categoría        | Featured |
|-----------------------------------|---------------|-----------------------------------------------------|------------------|----------|
| `correccion-de-color`             | `t2TdbrP8CCg` | `"Corrección de Color (Color Correction)"`          | `motion-graphics`| `true`   |
| `short-3d-horror-animation`       | `jTP3oYAJFSY` | `"Short 3D Horror Animation"`                       | `narrative`      | `true`   |
| `bismarck-sabaton-lyrics-video`   | `evPuaHEAEb8` | `"Bismarck - Sabaton (Short Fan-made Lyrics Video)"`| `music-video`    | `false`  |
| `transformers-fan-made-intro`     | `29HyUK3KPts` | `"Transformers - Fan-made Intro"`                   | `motion-graphics`| `false`  |

Para los cuatro fixtures: `videoProvider: "youtube"`, `year: 2026`,
`thumbnail: "https://i.ytimg.com/vi/<videoId>/hqdefault.jpg"` (con el
videoId correspondiente), `role: "TODO: confirmar"`, `client: "TODO"`,
`tags: []`, `summary: "TODO — resumen breve del proyecto."`. Cada
fixture DEBE pasar `ProjectFrontmatterSchema` (Zod). Esta sustitución
implica eliminar los cuatro `.mdx` actuales (`luminor-ad`,
`nocturne-mv`, `silent-room`, `kinetic-glyphs`) y crear los cuatro
nuevos en su lugar.

---

## Cobertura del `acceptance` original (feature_list.json id 6)

El `acceptance` original contiene siete criterios. Tres incluyen
strings en inglés (`"Multimedia Designer & Editor"`, `"Selected Work"`,
`"View all work →"`) que se reemplazan por sus equivalentes en español
según la política activa del portfolio (consolidada en feature #14
`nav_microcopy_es` y reafirmada para esta feature). El criterio que
menciona `provider='vimeo'` en el test ejemplo se cubre por R8 + R22
(la rama vimeo del componente se prueba aunque la home use YouTube).

| Acceptance criterion (feature_list.json id 6)                                                                                                       | Requirement(s)                |
|------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------|
| Página `/` muestra (en orden): hero con 'Luciano Oliver' + rol + showreel embebido, sección 'Selected Work' con `featured: true`, CTA 'View all work →' que enlaza a `/work` (ES: hero + showreel + "Trabajos destacados" + "Ver todos los trabajos →") | R1, R2, R3, R4, R16, R18, R19 |
| Componente `<VideoEmbed>` reusable acepta `provider` + `videoId` + opciones (autoplay, loop, muted, controls)                                       | R6, R9, R10, R26              |
| Reel usa URL privacy-enhanced (youtube-nocookie.com / player.vimeo.com con dnt=1)                                                                   | R7, R8                        |
| Si el usuario tiene `prefers-reduced-motion`, el reel NO hace autoplay (muestra poster + click-to-play)                                             | R11, R12                      |
| Sección 'Selected Work' usa el mismo `<ProjectCard>` que `/work` y muestra entre 1 y 6 cards (los `featured`)                                       | R13, R14, R15, R16, R21, R26  |
| Si no hay proyectos `featured: true`, la sección no se renderiza (no aparece encabezado vacío)                                                      | R17                           |
| Tests: `<VideoEmbed provider='vimeo' videoId='123'>` renderiza iframe con src esperado; con `prefers-reduced-motion` no incluye autoplay; home con 2 fixtures featured muestra 2 cards | R22, R23, R24, R25            |
| Política transversal: microcopy en español; `./init.sh` PASS                                                                                        | R3, R14, R18, R19, R20, R27   |
| Showreel real (no placeholder): videoId literal `7e2t2yzacrI`, título "Moho Animation Reel"                                                         | R5, R28                       |
| Soporte de thumbnails YouTube via `next/image` (`i.ytimg.com` en `remotePatterns`)                                                                  | R29                           |
| Reemplazo de los 4 fixtures de producción por los 4 videos YouTube reales del canal del usuario                                                     | R25, R30                      |

---

## Notas para implementer y reviewer

- **Showreel real instalado (no placeholder).** Tras la sesión
  2026-06-05 con el usuario, `SITE_CONFIG.showreel.videoId` se instala
  con el ID YouTube real `"7e2t2yzacrI"` (video "Moho Animation Reel").
  El patrón documentado `YOUTUBE_SHOWREEL_ID_TBD` queda como
  convención de placeholder greppable para **futuras rotaciones**
  (cuando el usuario quiera reemplazar el showreel actual): se vuelve
  a setear el campo a `"YOUTUBE_SHOWREEL_ID_TBD"` mientras el nuevo
  ID está pendiente, y se hace el swap fuera de SDD. Hoy NO debe
  aparecer ese literal en `src/`.
- **Fixtures de producción de `content/projects/` reemplazados.**
  Esta feature ahora **sí migra** el catálogo: elimina los cuatro
  fixtures actuales (`luminor-ad`, `nocturne-mv`, `silent-room`,
  `kinetic-glyphs` — tres con `videoProvider: "vimeo"` y uno con
  `"youtube"`) y los reemplaza por los cuatro videos YouTube reales
  del canal del usuario, según la tabla de R30. Los campos `role`,
  `client`, `summary` y `tags` van como placeholders explícitos
  (`"TODO: confirmar"`, `"TODO"`, `[]`, `"TODO — resumen breve del
  proyecto."`); el usuario los completa fuera de SDD una vez que esta
  feature esté implementada y deployable. Esta es **deuda de contenido
  documentada**, no deuda de código.
- **Thumbnails de YouTube CDN.** Los cuatro nuevos fixtures usan
  `https://i.ytimg.com/vi/<videoId>/hqdefault.jpg` como `thumbnail`.
  Esto requiere `i.ytimg.com` en `next.config.ts > images.remotePatterns`
  (R29). El trade-off (dependencia del CDN de YouTube vs. peso del
  repo y proceso de captura manual) se justifica en `design.md`.
- **`<ProjectCard>` se reutilizará** en la feature #7 (`projects_grid`,
  grilla completa de `/work`) y en la feature #8
  (`project_detail_page`, sección "Otros proyectos" si aplica). Esta
  feature establece el contrato; las features siguientes solo
  consumen.
- **`<VideoEmbed>` se reutilizará** en la feature #8 para mostrar el
  player del proyecto individual. Esta feature fija la URL exacta y el
  patrón de `prefers-reduced-motion`.
