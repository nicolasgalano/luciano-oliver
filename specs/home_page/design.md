# home_page — Design

> Decisiones visuales y técnicas de la home `/`: hero, showreel y
> sección "Trabajos destacados", más los dos componentes reutilizables
> `<VideoEmbed>` y `<ProjectCard>` que sienta el lenguaje de tarjeta
> para el resto del portfolio. **Compone sobre** los tokens y
> primitives del design_system (feature #2), el contenido validado de
> content_schema (#3), el chrome de site_navigation (#4) y el patrón
> de CTA-link con flecha establecido por error_pages (#5). No
> introduce tokens nuevos, no agrega dependencias, no rompe el schema
> de content.
>
> La intención del diseño parte del dominio: **un portfolio de un
> editor de video debe abrir con el video, no con la persona**. El
> nombre y el rol son contexto rápido; el showreel es el contenido.
> Por eso el hero es deliberadamente seco (dos líneas tipográficas
> sin imagen, sin slogan, sin hero-photo) y el showreel ocupa el
> ancho `wide` (90rem) como bloque protagónico inmediatamente
> debajo.

---

## Filosofía de diseño (dominio → decisiones visuales)

1. **El video manda; el chrome y el hero retroceden.** Heredado del
   design_system. La traducción aquí: el hero es texto puro (nombre +
   rol), sin separadores, sin "scroll indicator", sin call to action
   en el hero mismo. El primer CTA visible (el showreel) llega por
   composición, no por elemento de UI.
2. **Una sola pieza de acento por viewport.** Heredado del design
   system y reafirmado en site_navigation. En la home, el active link
   "Trabajo" del header consume el acento. La sección "Trabajos
   destacados" y el CTA "Ver todos los trabajos →" no usan
   `text-accent` en reposo — solo en `:hover` / `:focus-visible`
   (mismo patrón que error_pages).
3. **Ritmo vertical generoso.** El espacio entre bloques (hero →
   showreel → selected work → CTA) usa tokens grandes
   (`gap-16`/`gap-20`/`gap-24`). En un portfolio editorial, el aire
   entre piezas es información: cada bloque es una "página" mental
   independiente.
4. **Motion sutil, jamás decorativo.** Hover de card es scale 1.02
   con `duration-base` (200ms) y `ease-out`. Sin parallax, sin reveal
   al scrollear, sin stagger al cargar. Si el usuario tiene
   `prefers-reduced-motion`, el showreel se sirve como poster +
   click-to-play (R11). El resto del sitio ya neutraliza
   transiciones via `globals.css` (R14 del design_system).
5. **Tarjeta cinematográfica, no tarjeta SaaS.** El `<ProjectCard>` es
   thumbnail 16:9 dominante (encuadre cinematográfico) con metadata
   debajo en escala pequeña, no thumbnail cuadrado con texto al
   lado. La proporción 16:9 alinea con todo el contenido del sitio
   (los embeds de video, la sección de proyecto detalle).

---

## Alcance — archivos creados / modificados

```
next.config.ts                                         (modificado: + images.remotePatterns para i.ytimg.com)

src/
├── app/
│   └── page.tsx                                       (modificado: home real)
├── lib/
│   ├── site-config.ts                                 (modificado: + showreel real "7e2t2yzacrI")
│   └── content-schema.ts                              (modificado: + CATEGORY_LABELS_ES)
└── components/
    ├── video-embed/
    │   └── VideoEmbed.tsx                             (nuevo, "use client")
    └── project-card/
        └── ProjectCard.tsx                            (nuevo, server)

content/
└── projects/                                          (REEMPLAZO TOTAL: -4 fixtures vimeo/youtube viejos, +4 fixtures youtube reales)
    ├── correccion-de-color.mdx                        (nuevo, featured: true)
    ├── short-3d-horror-animation.mdx                  (nuevo, featured: true)
    ├── bismarck-sabaton-lyrics-video.mdx              (nuevo, featured: false)
    └── transformers-fan-made-intro.mdx                (nuevo, featured: false)
    [eliminados: luminor-ad.mdx, nocturne-mv.mdx, silent-room.mdx, kinetic-glyphs.mdx]

tests/
├── video-embed.test.tsx                               (nuevo)
├── project-card.test.tsx                              (nuevo)
├── home-page.test.tsx                                 (nuevo)
└── fixtures/
    └── content/
        └── projects/
            ├── home-featured-two/                     (nuevo subset: 2 featured)
            │   ├── alpha-2024.mdx
            │   └── bravo-2024.mdx
            ├── home-featured-empty/                   (nuevo subset: 0 featured)
            │   └── solo-2023.mdx
            └── home-featured-seven/                   (nuevo subset: 7 featured)
                ├── one-2024.mdx
                ├── two-2024.mdx
                ├── three-2024.mdx
                ├── four-2023.mdx
                ├── five-2023.mdx
                ├── six-2022.mdx
                └── seven-2022.mdx
```

No se modifican: `src/app/layout.tsx`, `src/styles/*`, `tailwind.config.ts`,
`src/components/Container.tsx`, `src/components/Stack.tsx`,
`src/components/site-header/*`, `src/components/site-footer/*`,
`src/app/not-found.tsx`, `src/app/error.tsx`, `src/lib/content.ts`.

No se introducen dependencias en `package.json`. No se crean rutas
nuevas (`/work`, `/work/[slug]`, `/about`, `/contact` siguen 404 hasta
sus respectivas features). `next.config.ts` SÍ se toca (R29) solo
para añadir `images.remotePatterns` — no se cambia ninguna otra
opción.

**Dentro de scope (actualización 2026-06-05):**
- Reemplazo completo de los cuatro fixtures actuales de
  `content/projects/` por los cuatro videos YouTube reales del canal
  del usuario (ver §"Fixtures de producción — reemplazo" más abajo).
- Instalación del showreel real (`videoId: "7e2t2yzacrI"`, título
  `"Moho Animation Reel"`) en `SITE_CONFIG.showreel`.
- Extensión de `next.config.ts` con `i.ytimg.com` en
  `images.remotePatterns` para habilitar thumbnails YouTube CDN.

**Fuera de scope de esta feature:**
- Completar los campos `role`, `client`, `summary` y `tags` reales
  de los cuatro nuevos fixtures (van como `"TODO: confirmar"` /
  `"TODO"` / `[]` / `"TODO — resumen breve del proyecto."`). El
  usuario los completa fuera de SDD. **Deuda de contenido
  documentada**, no deuda de código.
- Rotaciones futuras del showreel. Si en el futuro el usuario quiere
  cambiar el showreel, el patrón es: setear
  `SITE_CONFIG.showreel.videoId = "YOUTUBE_SHOWREEL_ID_TBD"` como
  placeholder transitorio greppable, hacer el swap fuera de SDD una
  vez recibido el nuevo ID. Esta feature deja el patrón documentado
  pero NO usa el placeholder hoy.

---

## Decisiones (con alternativa descartada)

### Decisión 1 — Hero seco: nombre + rol, dos líneas tipográficas, sin imagen ni slogan
- **Elegido:** Hero compuesto por exactamente dos nodos visibles:
  - `<h1>` con el texto `"Luciano Oliver"` (de `SITE_CONFIG.name`)
    renderizado en `font-display`, `text-5xl` mobile / `text-6xl` md
    (≈49–61px de la escala Major Third), `font-semibold`,
    `tracking-tight`, color `text-text`.
  - Subtítulo con el rol (`SITE_CONFIG.role`, hoy `"Diseñador
    Multimedia y Editor"`) renderizado en `font-body`, `text-base`
    mobile / `text-lg` md (16–18px), `font-medium`, color
    `text-text-muted`, sin uppercase.
  - Espaciado vertical entre h1 y subtítulo: `gap-3` (12px). El subtítulo
    se lee como "firma" del nombre, no como heading independiente.
- **Descartado A:** Hero con foto del autor (estilo about-page-en-la-home).
- **Descartado B:** Hero con slogan editorial debajo del rol (p. ej.
  *"From raw 4K to delivered cuts."*).
- **Descartado C:** Hero con animación de texto (typewriter, fade-in
  escalonado).
- **Por qué:**
  - Foto del autor compite con el showreel inmediatamente debajo —
    dos retratos en el primer viewport (la foto del autor y el frame
    poster del showreel) saturan la jerarquía. La foto vive en
    `/about` (feature #10).
  - El slogan en hero es ruido: el rol ya hace ese trabajo
    ("Diseñador Multimedia y Editor" es eslogan suficiente). Añadir
    una segunda línea editorial duplica función.
  - Animación de hero tira hacia "landing de producto"; el portfolio
    es editorial. Además violaría implícitamente
    `prefers-reduced-motion` (que `globals.css` ya respeta).
  - **Resultado visual:** el visitante ve "Luciano Oliver / Diseñador
    Multimedia y Editor" como dos líneas estables, y a 60vh ya está
    el showreel. La jerarquía es clara: persona → trabajo.

### Decisión 2 — Showreel en `<Container size="wide">`, no `default`
- **Elegido:** El bloque del showreel envuelve `<VideoEmbed>` en
  `<Container size="wide">` (≈90rem máx, definido en design_system
  Decisión 11 como específico para "showreel del home en cinemascope").
- **Descartado:** `<Container size="default">` (≈70rem) como el
  resto de los bloques.
- **Por qué:** El design_system explícitamente reserva `wide` para
  este caso ("showreel del home en cinemascope, hero, eventualmente
  casos donde la miniatura quiere romperse"). El contraste de anchos
  entre header (`default`), hero (`default` o `narrow`), showreel
  (`wide`) y selected work (`default`) crea ritmo horizontal:
  showreel es el único bloque que "respira fuera del cauce del
  resto" — refuerza visualmente que es el contenido protagónico.

### Decisión 3 — Hero en `<Container size="default">`, no `narrow` ni `wide`
- **Elegido:** El hero usa `<Container size="default">` (≈70rem) con
  alineación izquierda del texto (no centrado).
- **Descartado A:** `<Container size="narrow">` (~40rem) con texto
  centrado.
- **Descartado B:** `<Container size="wide">` igualando el showreel.
- **Por qué:**
  - `narrow` + centrado es el patrón de "splash page" tipo landing;
    es el patrón del 404 y se reserva para texto largo / mensajes.
  - `wide` haría que el nombre flote en un océano de espacio a 1440px;
    en monitores ultrawide el nombre y el rol quedarían demasiado
    separados del contenido siguiente.
  - `default` izquierda da una sensación editorial (revista,
    portfolio impreso) sin gritar. El nombre arranca alineado al
    margen izquierdo del header (mismo `default`), de modo que el
    nombre del hero y el nombre del logo en el header tienen la
    **misma posición X** — un detalle que se nota perceptualmente
    como rigor del sistema.

### Decisión 4 — Aspect-ratio lockeado 16:9 con `position: absolute` clásico (no `aspect-ratio` CSS suelto)
- **Elegido:** `<VideoEmbed>` envuelve el iframe (o el poster) en un
  wrapper con clases Tailwind:
  ```
  relative w-full overflow-hidden rounded-md
  ```
  y un hijo `<div className="aspect-[16/9]">` que actúa como spacer
  reservando la altura; el iframe / poster se posiciona como hijo
  absoluto:
  ```
  absolute inset-0 h-full w-full
  ```
- **Descartado A:** Usar el padding-bottom hack (`pb-[56.25%]`).
- **Descartado B:** Aplicar `aspect-ratio: 16/9` directamente al
  iframe sin wrapper.
- **Por qué:**
  - El padding-bottom hack es legacy: Tailwind ya expone
    `aspect-[16/9]` que funciona en todos los browsers que el
    proyecto soporta (design_system riesgos documenta soporte ≥
    Chrome 111 / Safari 15.4 / Firefox 113).
  - Aplicar `aspect-ratio` al iframe directamente "funciona" en
    browsers modernos pero pierde robustez cuando el contenido del
    iframe es lento (el iframe tarda en montar y el layout salta).
    El wrapper spacer reserva la altura desde el primer paint sin
    depender del iframe. CLS = 0.
  - `rounded-md` (8px del token `--radius-md`) coincide con la
    decisión 7 del design_system ("Las miniaturas de video 16:9
    piden bordes definidos y pequeños (4–8px) para mantener una
    sensación cinematográfica"). Para el showreel del home usamos
    `rounded-md` (8px) y para `<ProjectCard>` `rounded-sm` (4px) —
    diferenciamos jerarquía sutilmente (la pieza grande tiene más
    radio que las pequeñas).

### Decisión 5 — `<VideoEmbed>` es Client Component completo, no híbrido
- **Elegido:** `<VideoEmbed>` lleva `"use client"` como primera
  línea del archivo. Toda la lógica (state, matchMedia, click-to-play)
  vive dentro del componente.
- **Descartado A:** Server Component que renderiza el iframe + Client
  Component pequeño solo para el botón play (composición).
- **Descartado B:** Server Component puro que ignora
  `prefers-reduced-motion` (pretendiendo respetarlo via CSS
  `@media (prefers-reduced-motion: reduce) { iframe { display: none } }`).
- **Por qué:**
  - La composición server+client introduce un patrón frágil: el
    botón cliente debería poder reemplazar el contenido del padre
    server, lo que pide context o renderizado condicional invertido.
    No vale la complejidad.
  - El enfoque "CSS-only" es atractivo pero rompe en autoplay:
    YouTube y Vimeo arrancan video en cuanto el iframe se monta con
    `autoplay=1`. Ocultar via `display: none` no cancela la red ni
    el audio en algunos browsers. La única forma confiable de
    cumplir `prefers-reduced-motion` para autoplay es **no montar el
    iframe** en absoluto hasta que el usuario lo solicite.
  - Marcando `<VideoEmbed>` entero como cliente perdemos ~3kb de JS
    extra por embed, pero es la única instancia donde ese trade-off
    aplica (en proyectos de detalle también se usa, pero ahí
    autoplay es false por default).
  - **Asumpción inicial segura:** durante el primer render server,
    `prefers-reduced-motion` se considera `false`. El componente
    monta el iframe directamente. Cuando el `useEffect` corre en el
    cliente, si la media query devuelve `matches: true` Y el
    componente fue montado con `autoplay`, hace un swap a poster +
    botón play (re-render del estado interno). Para usuarios sin
    reduced-motion, no hay re-render: el iframe se sirvió ya en SSR
    como HTML estático. Para usuarios con reduced-motion, hay un
    flash mínimo del iframe antes del swap — aceptable, y se mitiga
    con `loading="lazy"` que evita que el iframe arranque
    network/audio antes de scroll into view.

### Decisión 6 — URLs exactas de embed
- **Elegido:**
  - **YouTube (privacy-enhanced, no-cookie):**
    `https://www.youtube-nocookie.com/embed/<id>?rel=0&modestbranding=1[&autoplay=1&mute=1&loop=1&playlist=<id>][&controls=0]`
    - `rel=0`: al terminar, NO muestra videos relacionados de otros
      canales (en la práctica YouTube limita esto a "relacionados
      del mismo canal", pero `rel=0` es la mejor señal disponible).
    - `modestbranding=1`: oculta el logo de YouTube en la barra de
      controles (deprecado por YouTube pero todavía respetado a la
      fecha; cero coste).
    - `autoplay=1` solo si `props.autoplay === true`.
    - `mute=1` solo si `props.muted === true` (YouTube fuerza muted
      cuando autoplay está activo y no hay user gesture; lo
      pasamos explícito por claridad).
    - `loop=1` + `playlist=<id>` (obligatorio: YouTube solo loopea
      si hay un `playlist` apuntando al mismo video).
    - `controls=0` si `props.controls === false`; por default
      `controls=1` que es el comportamiento natural — no agregamos
      el parámetro para reducir longitud de URL en el caso normal.
  - **Vimeo (privacy-enhanced):**
    `https://player.vimeo.com/video/<id>?dnt=1[&autoplay=1&muted=1&loop=1][&controls=0]`
    - `dnt=1` (do-not-track): impide que Vimeo envíe datos
      analíticos al cargar el reproductor.
    - `autoplay=1`, `muted=1`, `loop=1` análogos.
    - `controls=0` si `props.controls === false`.
- **Descartado A:** `https://www.youtube.com/embed/<id>` (sin nocookie).
- **Descartado B:** Cualquier parámetro de "color" / "branding"
  personalizado (`color=ffffff`, `theme=dark`, etc.).
- **Por qué:**
  - `youtube-nocookie.com` está documentado por YouTube como el
    dominio privacy-enhanced; no instala cookies de tracking hasta
    que el usuario interactúa con el player. Es la decisión
    documentada en `docs/architecture.md` ("Embeds siempre con
    dominio privacy-enhanced y `dnt=1`").
  - Parámetros de color/theme se descartan: no aportan valor visual
    real (los controles de YouTube/Vimeo son lo suficientemente
    neutros) y atan el componente a una paleta concreta. Si en el
    futuro la paleta cambia, no queremos reescribir URLs.

### Decisión 7 — Mecanismo del showreel: extender `SITE_CONFIG`, no env var ni frontmatter dedicado
- **Elegido:** Añadir un campo `showreel: { provider: "youtube" |
  "vimeo"; videoId: string; title: string }` a `SITE_CONFIG` y al
  tipo `SiteConfig` en `src/lib/site-config.ts`. Valor inicial
  (confirmado por el usuario en sesión 2026-06-05):
  ```ts
  showreel: {
    provider: "youtube",
    videoId: "7e2t2yzacrI",          // "Moho Animation Reel"
    title: "Moho Animation Reel",
  }
  ```
  El patrón `"YOUTUBE_SHOWREEL_ID_TBD"` queda **documentado en este
  spec como convención de placeholder greppable para futuras
  rotaciones** del showreel (cuando el usuario decida cambiarlo, el
  flujo es: setear ese literal, hacer swap fuera de SDD). Hoy NO se
  usa: el showreel inicial es el ID real.
- **Descartado A:** Variable de entorno
  `NEXT_PUBLIC_SHOWREEL_VIDEO_ID`.
- **Descartado B:** Frontmatter dedicado en `content/site.mdx`.
- **Descartado C:** Crear un proyecto especial `content/projects/__showreel.mdx`
  con `featured: true` + flag mágico.
- **Por qué:**
  - Env var rompe la regla "El contenido es la fuente de verdad" del
    architecture: la identidad del sitio (nombre, rol, email,
    redes) vive en `site-config.ts`. El showreel es identidad del
    sitio (es el "trailer" del autor), no contenido del catálogo.
  - Frontmatter en `content/site.mdx` reedita la decisión 2 de
    `site_navigation` que rechazó esto mismo para el resto de
    identidad. Coherencia.
  - Proyecto especial sería un hack: contaminaría
    `getAllProjects()` con una entrada que no es un proyecto.
  - Extender `SITE_CONFIG` es 4 líneas, tipado estricto (Decisión 2
    de site_navigation ya estableció el shape readonly), y el grep
    del placeholder es trivial. Cuando el usuario provea el
    YouTube ID real, edita una sola constante.
  - **Placeholder detectable (convención para rotaciones futuras).**
    `"YOUTUBE_SHOWREEL_ID_TBD"` no es un ID válido de YouTube (los
    IDs reales son 11 caracteres `[A-Za-z0-9_-]`). Si en el futuro
    se usa como valor transitorio del campo, el iframe construirá
    una URL del estilo
    `https://www.youtube-nocookie.com/embed/YOUTUBE_SHOWREEL_ID_TBD?rel=0&modestbranding=1`
    que YouTube responderá con un error "video unavailable", lo
    cual es **visible inmediatamente** en cualquier smoke test.
    Combinado con `grep -r "YOUTUBE_SHOWREEL_ID_TBD" src/`, la deuda
    transitoria sería imposible de pasar por alto. **Hoy el campo
    tiene el ID real `"7e2t2yzacrI"`** — el grep del placeholder en
    `src/` debe devolver cero líneas tras la implementación.

### Decisión 8 — Traducción "Selected Work" → "Trabajos destacados"
- **Elegido:** El heading de la sección es exactamente `"Trabajos
  destacados"`.
- **Descartado A:** `"Proyectos destacados"`.
- **Descartado B:** `"Selección reciente"`.
- **Descartado C:** `"Trabajos seleccionados"`.
- **Descartado D:** Mantener inglés (`"Selected Work"`).
- **Por qué:**
  - Mantener inglés viola la política activa del portfolio (todo
    microcopy visible al usuario va en español, consolidado en
    feature #14 `nav_microcopy_es`).
  - `"Proyectos destacados"` es correcto pero "proyecto" es jerga
    de cliente / agencia: el portfolio se ve como catálogo de
    trabajos, no como catálogo de proyectos contratados. "Trabajo"
    es más natural en voseo ("¿Qué trabajos hace Luciano?" suena
    castizo; "¿Qué proyectos hace Luciano?" suena corporativo).
  - `"Selección reciente"` introduce una semántica temporal
    ("reciente") que no está garantizada por el flag `featured` (un
    `featured: true` puede ser un trabajo de 2022 que sigue siendo
    el más representativo). Sería técnicamente impreciso.
  - `"Trabajos seleccionados"` es traducción literal de "Selected
    Work" pero suena pasiva ("fueron seleccionados por X"). "Destacados"
    es activa y editorial.
  - `"Trabajos destacados"` mapea bien al uso de `featured: true`
    del frontmatter: "destacado" es el adjetivo del verbo "feature"
    cuando se traduce. Y es paralelo a "Trabajo" en el nav del
    header (`SITE_CONFIG.nav[0].label === "Trabajo"`), reforzando la
    coherencia léxica del sitio.

### Decisión 9 — CTA "Ver todos los trabajos →" reusa `CTA_CLASS` literal, no se extrae a componente
- **Elegido:** En `src/app/page.tsx` se declara una constante local
  `CTA_CLASS` con el mismo valor literal que vive en `not-found.tsx`
  y `error.tsx`:
  ```
  inline-flex items-center gap-2 text-base md:text-lg font-medium
  text-text transition-colors duration-base ease-out
  hover:text-accent focus-visible:text-accent
  ```
  El CTA es un `<Link href="/work">` con `aria-hidden="true"` sobre
  el `<span>` de la flecha (cubre R19, R20).
- **Descartado A:** Crear `src/components/cta-link/CTALink.tsx`
  como componente reutilizable con prop `href` + `children`.
- **Descartado B:** Importar `CTA_CLASS` desde un módulo compartido
  `src/lib/cta-class.ts`.
- **Por qué:**
  - **Tercer call site, todavía no merece extracción.** La regla de
    error_pages Decisión 5 fue explícita: "Cuando aparezca el primer
    botón 'real' (probablemente 'Copy email' en feature 11), se
    extrae componente con dos call sites como evidencia". Hoy
    tenemos `not-found.tsx`, `error.tsx` y `page.tsx` usando el
    mismo string — son **tres** call sites pero todos son CTAs-link
    idénticos en estilo. La feature 11 sumará un caso interactivo
    con feedback (`<CopyEmailButton>`), que probablemente quiera
    `CTA_CLASS` + un estado adicional. Esperar al cuarto caso para
    extraer permite ver si el componente debe ser `<CTALink>` puro o
    si tiene variantes (botón vs link, con feedback vs sin).
  - **Importar `CTA_CLASS` desde un módulo compartido** es una
    abstracción intermedia que ya impone decisiones (cuál es la
    fuente de verdad). Mejor mantener el literal duplicado tres
    veces y refactorizar en una sola PR cuando el componente
    aparezca con suficiente información.
  - Documentado para el reviewer: cuando feature #11 cree
    `<CTALink>` o equivalente, esta feature **debe** ser parte del
    refactor (no se difiere).

### Decisión 10 — Grid de "Trabajos destacados": 1 / 2 / 3 columnas responsive con CSS Grid Tailwind
- **Elegido:** Wrapper del grid:
  ```
  grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8
  ```
  Sin librería de virtualization, sin masonry. Cards apiladas
  vertical en mobile, dos por fila en tablet, tres por fila en
  desktop.
- **Descartado A:** 2 columnas en tablet, 2 columnas en desktop
  (sin breakpoint `lg`).
- **Descartado B:** Masonry layout que respeta aspect ratios
  variables.
- **Descartado C:** `<Stack>` en lugar de grid.
- **Por qué:**
  - 3 columnas en desktop con cap de 6 cards permite layouts
    estéticamente cerrados: 6 = 2 filas completas de 3, 4 = 1 fila
    completa + 1 fila de 1 (decisión: aceptamos la fila incompleta;
    no se "rellena" con cards adicionales no-featured), 3 = 1 fila
    completa, 2 = 1 fila de 2 sobre 3 columnas (deja un slot vacío
    a la derecha; aceptamos esto antes que reducir a 2 columnas
    cuando hay solo 2 featured — la asimetría se siente
    intencional, no rota), 1 = 1 fila de 1 sobre 3 columnas (mismo
    razonamiento).
  - Masonry no aplica: todas las thumbnails son 16:9, no hay
    variabilidad de proporción que justifique masonry.
  - `<Stack>` no soporta grid responsive (es flex). Grid Tailwind
    directo es la herramienta correcta.
  - `gap-6` mobile / `gap-8` desktop es el ritmo del design_system
    (24px / 32px), proporcional al ancho de las cards.

### Decisión 11 — `<ProjectCard>`: thumbnail dominante (16:9) + metadata vertical debajo
- **Elegido:** Composición vertical:
  - **Thumbnail** ocupa todo el ancho de la card, aspect-ratio 16:9
    fijado igual que el showreel (`<div className="aspect-[16/9]
    relative overflow-hidden rounded-sm">` con `<Image fill
    sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
    className="object-cover transition-transform duration-base
    ease-out group-hover:scale-[1.02]">`).
  - **Metadata** debajo de la thumbnail, con `mt-3` (12px), en
    `<Stack direction="column" gap="1">`:
    - Línea 1: `<h3>` con `font-display`, `text-lg`,
      `font-medium`, `text-text-muted`,
      `group-hover:text-text transition-colors duration-base
      ease-out`. (Sí, el título arranca en `text-text-muted` y va a
      `text-text` en hover — invierte el patrón usual y crea
      micro-narrativa "la card que mirás se ilumina"; sutil pero
      clave para sentir la grid como exploración).
    - Línea 2: `<p>` con `font-body`, `text-xs`,
      `tracking-wide`, `text-text-subtle`, `uppercase`, con el
      texto `"{year} · {categoryLabelEs}"` (p. ej. `"2024 ·
      Videoclip"`). El separador `·` es un U+00B7 middle dot.
  - El `<a>` que envuelve todo lleva la clase `group` de Tailwind
    (`group block ...`) para que `group-hover` funcione en los
    hijos.
- **Descartado A:** Card con título sobre la thumbnail
  (overlay-on-image en hover, estilo Vimeo).
- **Descartado B:** Card horizontal (thumbnail izquierda,
  metadata derecha) tipo lista.
- **Descartado C:** Mostrar `summary` debajo del título.
- **Descartado D:** Mostrar `tags` debajo del título.
- **Por qué:**
  - Overlay on image se descartó porque en grid responsive el
    overlay tendría que repensarse en mobile (donde no hay hover);
    además, el patrón "título sobre thumbnail" es estética de
    galería bottega — quita protagonismo al frame del trabajo.
    Mantener el título debajo es más editorial y consistente con
    cómo se exhibe video en cine (poster + ficha técnica abajo).
  - Card horizontal mata el aspect-ratio cinematográfico (16:9
    horizontal exige ancho — en una card lista, el thumbnail se
    achica a una banderita).
  - `summary` y `tags` debajo del título engordan la card y
    fuerzan a leer en lugar de mirar. La grid es para **escanear**
    visualmente; el `summary` es para la página de detalle.
  - **`year · category`** es la metadata mínima viable: año da
    contexto temporal, categoría da contexto de formato. Cliente y
    role son metadata de detalle.

### Decisión 12 — Hover: scale `1.02` (no más), focus visible heredado
- **Elegido:**
  - `group-hover:scale-[1.02]` sobre la `<Image>` interna (no sobre
    la card entera, para evitar que el grid haga reflow).
    `transition-transform duration-base ease-out` (200ms con
    `ease-out` del design_system).
  - El título arranca `text-text-muted` y va a `text-text` en
    `group-hover` (Decisión 11).
  - `:focus-visible` es heredado del global (outline 2px
    `--color-focus` con offset 2px, ya declarado en `globals.css`).
    NO se reescribe; el `<a>` debe quedarse `outline-none` jamás.
- **Descartado A:** Scale `1.05` o `1.1`.
- **Descartado B:** Overlay oscuro sobre la imagen al hover
  (`bg-bg/40 absolute inset-0`).
- **Descartado C:** Animación de "borde-pulsa" estilo motion
  graphics.
- **Por qué:**
  - `1.02` (2%) es exactamente el umbral perceptible para "esto
    responde" sin caer en "esto salta". `1.05` se siente
    publicitario; `1.1` ya es ruido.
  - Overlay oscuro sobre image en hover suele ocultar el grade
    del propio video (que es justamente la pieza interesante en un
    portfolio de editor / colorista). Mejor dejar la imagen limpia
    y resolver el "respondiste a mi mouse" con scale + cambio de
    color del título.
  - El focus ring del global ya cumple WCAG 2.4.7 (focus visible) y
    1.4.11 (non-text contrast). Reescribir es regresión silenciosa.

### Decisión 13 — `<ProjectCard>` es Server Component; `<VideoEmbed>` es Client Component
- **Elegido:**
  - `<ProjectCard>`: Server (no `"use client"`). Recibe `project`
    por prop, renderiza HTML estático. El `group-hover` y la
    transición se resuelven 100% en CSS — no requieren JS.
  - `<VideoEmbed>`: Client (`"use client"` en la primera línea).
    Razón obligatoria: `useState` + `useEffect` +
    `window.matchMedia` para `prefers-reduced-motion` + estado del
    swap poster→iframe.
- **Descartado:** Marcar `<ProjectCard>` como cliente por
  consistencia con `<VideoEmbed>`.
- **Por qué:** El default del proyecto es Server Component (regla
  de architecture). Marcar `<ProjectCard>` cliente sin necesidad
  arrastraría su JS al bundle del cliente; en una grid de 6 cards el
  costo se amplifica. La transición CSS pura cubre 100% del hover
  feedback sin necesidad de JS.

### Decisión 14 — Mapeo `ProjectCategory → labelEs` en `src/lib/content-schema.ts`
- **Elegido:** Añadir en `content-schema.ts` (junto al enum
  `PROJECT_CATEGORIES`):
  ```ts
  export const CATEGORY_LABELS_ES: Record<ProjectCategory, string> = {
    "commercial":       "Publicidad",
    "music-video":      "Videoclip",
    "narrative":        "Narrativa",
    "motion-graphics":  "Motion graphics",
  };
  ```
  El tipo `Record<ProjectCategory, string>` fuerza que TypeScript
  marque error si una nueva categoría se añade al enum sin su
  label en español (R14: exhaustividad).
- **Descartado A:** Crear `src/lib/category-labels.ts` como módulo
  dedicado.
- **Descartado B:** Hardcodear el switch en `<ProjectCard>`.
- **Descartado C:** Almacenar el label en el frontmatter
  (`categoryLabel: "Videoclip"` en cada `.mdx`).
- **Por qué:**
  - Módulo dedicado para un objeto de 4 entradas es
    sobre-ingeniería. La categoría y su label son indisociables:
    están en el mismo módulo donde vive `PROJECT_CATEGORIES`.
  - Hardcodear el switch en `<ProjectCard>` rompe DRY: features
    futuras (filter chips en `/work` — feature #9, breadcrumb del
    detail — feature #8) van a necesitar el mismo mapeo.
  - Label en frontmatter introduce drift entre `category` y
    `categoryLabel`: un editor podría poner `category:
    "music-video"` con `categoryLabel: "Comercial"`. El enum +
    mapping central garantiza consistencia.
  - **Decisión documentada:** las features #8 y #9 que necesiten
    `CATEGORY_LABELS_ES` lo importarán desde
    `src/lib/content-schema.ts`. No se duplica.
  - **Spanish translations:**
    - `commercial → "Publicidad"` (no "Comercial": ambiguo en
      español rioplatense entre "anuncio publicitario" y
      "perteneciente al comercio"; "Publicidad" es inequívoco).
    - `music-video → "Videoclip"` (uso natural en castellano;
      "Video musical" es traducción literal pero menos usada).
    - `narrative → "Narrativa"` (cortometraje, ficción narrativa).
    - `motion-graphics → "Motion graphics"` (anglicismo aceptado en
      el rubro audiovisual; traducirlo a "Gráficos en movimiento"
      sonaría académico y no es el uso profesional).

### Decisión 15 — Empty state: sección entera ausente, no encabezado huérfano
- **Elegido:** Cuando `featured.length === 0`, la sección
  "Trabajos destacados" completa (encabezado `<h2>`, grid, CTA "Ver
  todos los trabajos →") no se renderiza. El renderizado se
  envuelve en un `{featured.length > 0 && ( … )}` en `page.tsx`.
- **Descartado A:** Renderizar el encabezado y un mensaje "Aún no
  hay proyectos destacados — explorá todos los trabajos.".
- **Descartado B:** Renderizar el CTA igual sin sección.
- **Por qué:**
  - R17 es explícito: la sección no debe aparecer si está vacía.
    Cualquier mensaje empty-state es feature inventada.
  - Renderizar solo el CTA sin sección dejaría un link suelto sin
    contexto. Si no hay nada destacado, mejor que la home termine
    en el showreel — el visitante puede llegar a `/work` por el
    nav del header.
  - El caso `featured.length === 0` es de facto improbable en
    producción (siempre habrá ≥ 1 featured) pero verificable en
    test (R24) y obliga al componente a ser defensivo.

### Decisión 16 — Cap en 6 cards: hard limit con `.slice(0, 6)`
- **Elegido:**
  ```ts
  const MAX_FEATURED_CARDS = 6;
  const featured = getAllProjects()
    .filter((p) => p.featured)
    .slice(0, MAX_FEATURED_CARDS);
  ```
  La constante `MAX_FEATURED_CARDS` se declara local en `page.tsx`
  (no se exporta — no es API).
- **Descartado A:** Sin cap. Renderizar todos los `featured`.
- **Descartado B:** Cap dinámico via prop / env var.
- **Por qué:**
  - El acceptance original dice "entre 1 y 6 cards". Si hay 7+,
    sin cap el grid crece indefinidamente y la home pierde su
    función curatorial. El cap obliga al autor a mantener la
    sección discriminante.
  - El orden post-cap respeta `year desc, slug asc` (de
    `getAllProjects`): los 6 cards mostrados son los más recientes
    de los featured. Es un comportamiento estable y predecible.

### Decisión 17 — Ritmo vertical entre bloques: tokens grandes
- **Elegido:**
  - Hero → Showreel: `mt-16 md:mt-20` (64px / 80px).
  - Showreel → Selected work: `mt-20 md:mt-24` (80px / 96px).
  - Top of page → Hero: `mt-12 md:mt-16` (48px / 64px) por
    encima del hero, debajo del header. (El header sticky con
    `h-16` ya genera 64px de offset.)
  - Selected work → CTA "Ver todos": `mt-12` (48px) dentro de la
    misma sección.
  - CTA → Footer: el footer ya define `mt-24` desde su propio
    archivo (`SiteFooter.tsx`), así que la página termina sin
    añadir margin-bottom adicional.
- **Descartado:** Espaciado uniforme `gap-12` entre todos los
  bloques.
- **Por qué:** Crecer el espaciado a medida que descendemos
  refuerza la sensación de "respira más a medida que el contenido
  asienta". Es el patrón editorial de revista. Empezar tight
  (hero) y abrir (selected work) ayuda al primer paint a sentirse
  denso (información rápida) y al scroll a sentirse calmo
  (exploración).

### Decisión 18 — Fixtures de test para el home: tres subsets dedicados
- **Elegido:**
  - `tests/fixtures/content/projects/home-featured-two/` (2
    proyectos `featured: true`) — para el test "renders one
    ProjectCard per featured fixture".
  - `tests/fixtures/content/projects/home-featured-empty/` (1
    proyecto `featured: false`) — para el test "does not render
    the heading when no featured".
  - `tests/fixtures/content/projects/home-featured-seven/` (7
    proyectos `featured: true`) — para el test "caps at 6".
  - Los `videoProvider` de estos fixtures son TODOS `"youtube"`
    (política activa) y los `videoId` son strings de 11 chars
    `[A-Za-z0-9_-]` para pasar Zod aunque sean placeholders
    inválidos.
- **Descartado A:** Reutilizar los fixtures existentes
  (`alpha-2024`, `bravo-2024`, `charlie-2022`) para todos los
  casos del home.
- **Descartado B:** Mockear `getAllProjects` directamente con
  `vi.mock`.
- **Por qué:**
  - Los fixtures existentes (`alpha-2024.mdx`, etc.) ya cubren los
    tests de `content-loader`; mezclar usos crea acoplamiento
    entre suites (si content_schema cambia un fixture, home tests
    rompen).
  - Mockear `getAllProjects` viola `docs/conventions.md` ("No
    mocks de filesystem. Para el content loader, los tests apuntan
    a fixtures reales bajo `tests/fixtures/content/`"). El loader
    YA expone el override `LUCIANO_CONTENT_DIR` para tests; lo
    usamos.
  - Tres subsets dedicados son explícitos sobre la intención de
    cada test y aislados del resto.

### Decisión 19 — Reemplazo completo de los fixtures de producción por los 4 videos YouTube reales del canal
- **Elegido (actualizado 2026-06-05):** Eliminar los cuatro fixtures
  actuales en `content/projects/` (`luminor-ad`, `nocturne-mv`,
  `silent-room`, `kinetic-glyphs`) y crear cuatro nuevos `.mdx`
  apuntando a los videos YouTube reales del canal del usuario. El
  usuario subió 5 videos: 1 va al showreel (`7e2t2yzacrI`); los
  otros 4 van al catálogo:

  | # | Slug                            | videoId       | Título                                              | category          | featured |
  |---|---------------------------------|---------------|-----------------------------------------------------|-------------------|----------|
  | 1 | `correccion-de-color`           | `t2TdbrP8CCg` | `Corrección de Color (Color Correction)`            | `motion-graphics` | `true`   |
  | 2 | `short-3d-horror-animation`     | `jTP3oYAJFSY` | `Short 3D Horror Animation`                         | `narrative`       | `true`   |
  | 3 | `bismarck-sabaton-lyrics-video` | `evPuaHEAEb8` | `Bismarck - Sabaton (Short Fan-made Lyrics Video)`  | `music-video`     | `false`  |
  | 4 | `transformers-fan-made-intro`   | `29HyUK3KPts` | `Transformers - Fan-made Intro`                     | `motion-graphics` | `false`  |

  Todos con `videoProvider: "youtube"`, `year: 2026`,
  `thumbnail: "https://i.ytimg.com/vi/<videoId>/hqdefault.jpg"`.
  Campos con deuda de contenido (van como placeholders explícitos
  para que el usuario los complete fuera de SDD):
  ```
  role:    "TODO: confirmar"
  client:  "TODO"
  tags:    []
  summary: "TODO — resumen breve del proyecto."
  ```

- **Descartado A (original):** Mantener los fixtures vimeo sin
  modificar y documentar deuda. Superado: el usuario ya subió los
  videos a YouTube y prefiere consolidar la migración aquí.
- **Descartado B:** Crear los nuevos fixtures sin borrar los
  antiguos (catálogo de 8). Descartado: introduce drift y rompe la
  intención editorial del usuario (un canal real, 5 videos, no un
  catálogo inflado con piezas inventadas).
- **Descartado C:** Mantener los títulos en inglés tal cual aparecen
  en YouTube. **Política**: el portfolio es español rioplatense
  (feature #14). Excepciones admitidas (decisión razonada):
  - `"Corrección de Color (Color Correction)"` — el título nativo
    del usuario ya tiene el bilingüe entre paréntesis; se conserva
    tal cual.
  - `"Short 3D Horror Animation"` — se conserva en inglés porque
    es genre tag editorial (similar a "Sci-fi short"); el usuario
    puede ajustarlo cuando complete `summary`.
  - `"Bismarck - Sabaton (Short Fan-made Lyrics Video)"` — nombre
    propio + descripción en inglés del usuario; se conserva.
  - `"Transformers - Fan-made Intro"` — nombre propio
    (`Transformers`); se conserva.

  Si el usuario quiere normalizar los títulos al español puede
  hacerlo fuera de SDD: el campo `title` no impone restricción de
  idioma a nivel de schema.

- **Justificación de `motion-graphics` para "Corrección de Color":**
  La pieza es un trabajo de **post-producción / finishing** (color
  grading sobre material existente), no una pieza publicitaria
  contratada por un cliente. La categoría `commercial` implica
  "anuncio publicitario para un cliente" (uso en `luminor-ad` del
  catálogo anterior); aplicar `commercial` a un demo de corrección
  de color sería forzar el slot. `motion-graphics` en el enum
  actual es el bucket más cercano a "trabajo de post / craft
  audiovisual" (animación, motion, grading, finishing). Cuando
  feature #9 (filter chips de `/work`) agregue eventualmente una
  categoría `color-grading` o `finishing`, este fixture se
  reasigna.

- **Por qué se hace el reemplazo en esta feature y no fuera de SDD:**
  - Los thumbnails ahora apuntan a `i.ytimg.com`, lo cual exige
    actualizar `next.config.ts` (R29). Acoplar contenido y config
    en la misma feature evita que el implementer "complete" la
    feature y el sitio rompa en runtime cuando el usuario haga el
    swap fuera de SDD.
  - El smoke test del reviewer requiere que la home muestre dos
    cards `featured: true` reales y resoluble (los thumbnails se
    cargan, los enlaces a `/work/<slug>` linkean a slugs que
    existirán cuando feature #7 y #8 entren). Con fixtures vacíos
    o inventados el smoke test sería ciego.
  - El usuario explícitamente lo pidió en sesión 2026-06-05.

- **Pérdida de cobertura de `videoProvider: "vimeo"` en producción:**
  Tras este reemplazo, NINGÚN fixture de `content/projects/` usa
  `vimeo`. La rama vimeo del schema y del componente sigue
  plenamente soportada por R8 + R10 + R22 (tests unitarios del
  `<VideoEmbed>` con `provider="vimeo"`) y por los fixtures de test
  (que pueden tener `videoProvider: "youtube"` o `"vimeo"` según
  necesidad de cada caso). El portfolio cumple en código; la
  política "solo YouTube en fixtures de producción" queda
  totalmente honrada.

### Decisión 20 — Thumbnails de los proyectos: auto desde YouTube CDN (`i.ytimg.com/vi/<id>/hqdefault.jpg`)
- **Elegido (2026-06-05):** Cada uno de los cuatro fixtures nuevos
  declara `thumbnail: "https://i.ytimg.com/vi/<videoId>/hqdefault.jpg"`
  apuntando al CDN público de YouTube. Esto requiere extender
  `next.config.ts` con `images.remotePatterns` (R29):
  ```ts
  // next.config.ts
  import type { NextConfig } from "next";

  const nextConfig: NextConfig = {
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "i.ytimg.com",
          pathname: "/vi/**",
        },
      ],
    },
  };

  export default nextConfig;
  ```
  El `pathname: "/vi/**"` restringe a las rutas de thumbnails
  (`/vi/<videoId>/<resolution>.jpg`); NO se autoriza cualquier path
  arbitrario del host. Es el mínimo necesario.

- **Resolución elegida:** `hqdefault.jpg` (480×360, ~30–50KB típico).
  YouTube garantiza que `hqdefault.jpg` existe para todo video
  público sin importar la calidad de upload, mientras que
  `maxresdefault.jpg` (1280×720, ~80–150KB) puede no existir si el
  video fue subido en SD. `hqdefault` también es 4:3 con barras
  negras laterales (no 16:9 puro) — `next/image` con `object-cover`
  en el wrapper `aspect-[16/9]` recorta las barras y el resultado
  se ve correctamente 16:9 en la card.

- **Descartado A:** Bajar thumbnails al repo en
  `public/thumbnails/` (commitear los JPG).
- **Descartado B:** Usar `maxresdefault.jpg` por defecto.
- **Descartado C:** Generar thumbnails custom con `<canvas>` o
  servicios externos (`og-image` style).
- **Por qué (trade-off CDN vs. peso del repo, auto-YouTube gana):**
  - Commitear los JPG en `public/thumbnails/` añade ~200–800KB al
    repo por thumbnail (cuatro fixtures = ~1–3MB de assets
    binarios git-tracked) y obliga al usuario a un proceso manual
    de captura/exportación cada vez que sube un video nuevo o
    rota uno. El CDN de YouTube es público, estable, gratis, y se
    sincroniza automáticamente con el video (si el usuario edita
    el thumbnail en YouTube Studio, la card se actualiza sin
    tocar el repo). La dependencia añadida es la disponibilidad
    del host `i.ytimg.com`, que tiene SLA efectivo del propio
    YouTube.
  - `maxresdefault` puede romper: si un video futuro se sube en SD
    (plausible para fan-made / experimentos rápidos),
    `maxresdefault.jpg` devuelve 404 → next/image muestra el
    placeholder roto. `hqdefault` siempre existe. La calidad
    visual en una card de 3 columnas en desktop (~360px de ancho)
    no diferencia perceptualmente entre 480p y 1280p source.
  - Thumbnails custom es trabajo de diseño: cuando el usuario
    quiera arte específico por proyecto, abrirá una feature
    separada para sumar thumbnails locales y mover los fixtures
    de `i.ytimg.com/...` → `/thumbnails/<slug>.jpg`. Hoy el patrón
    es uniforme y editorial.

- **Implicación de seguridad / CSP:** El header
  `Content-Security-Policy` del hosting eventualmente deberá
  permitir `img-src https://i.ytimg.com`. La feature #13
  (`deploy_and_lighthouse`) revisará CSP; esta feature documenta
  la dependencia pero NO añade headers (no es el lugar).

- **Implicación para next/image:** El primer load de cada
  thumbnail va al CDN de YouTube; Next.js hace su propio fetch
  server-side al hacer la optimización (Image Optimization API).
  En dev (`npm run dev`) sin caché previa, la primera vez tarda
  ~50–200ms extra por thumbnail. En producción con CDN/edge cache
  el costo es marginal. Aceptable.

---

## Firmas / contratos clave

### `src/lib/site-config.ts` (modificación incremental)

```ts
// (Tipos existentes intactos)
export type SiteShowreel = {
  readonly provider: "youtube" | "vimeo";
  readonly videoId: string;
  readonly title: string;
};

export type SiteConfig = {
  readonly name: string;
  readonly role: string;
  readonly email: string;
  readonly social: {
    readonly instagram: SiteSocial;
    readonly vimeo: SiteSocial;
    readonly linkedin: SiteSocial;
  };
  readonly nav: ReadonlyArray<SiteNavItem>;
  readonly showreel: SiteShowreel;            // ← nuevo
};

export const SITE_CONFIG: SiteConfig = {
  name: "Luciano Oliver",
  role: "Diseñador Multimedia y Editor",
  email: "hello@lucianoliver.com",
  social: {
    instagram: { handle: "@lucianoliver", url: "https://instagram.com/lucianoliver" },
    vimeo:     { handle: "lucianoliver",  url: "https://vimeo.com/lucianoliver"     },
    linkedin:  { handle: "lucianoliver",  url: "https://linkedin.com/in/lucianoliver" },
  },
  nav: [
    { label: "Trabajo",  href: "/work"    },
    { label: "Sobre mí", href: "/about"   },
    { label: "Contacto", href: "/contact" },
  ],
  showreel: {                                  // ← nuevo
    provider: "youtube",
    videoId: "7e2t2yzacrI",                   // ← ID YouTube real "Moho Animation Reel", R5 + R28
    title: "Moho Animation Reel",
  },
} as const;
```

### `src/lib/content-schema.ts` (adición)

```ts
// (Resto del archivo intacto)
export const CATEGORY_LABELS_ES: Record<ProjectCategory, string> = {
  "commercial":       "Publicidad",
  "music-video":      "Videoclip",
  "narrative":        "Narrativa",
  "motion-graphics":  "Motion graphics",
};
```

### `src/components/video-embed/VideoEmbed.tsx` (Client Component)

```tsx
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type VideoEmbedProps = {
  provider: "youtube" | "vimeo";
  videoId: string;
  title: string;
  thumbnail?: string;
  aspectRatio?: "16:9";
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
};

function buildYouTubeSrc(
  videoId: string,
  { autoplay, loop, muted, controls }: Required<
    Pick<VideoEmbedProps, "autoplay" | "loop" | "muted" | "controls">
  >,
): string {
  const params = new URLSearchParams();
  params.set("rel", "0");
  params.set("modestbranding", "1");
  if (autoplay) params.set("autoplay", "1");
  if (muted)    params.set("mute", "1");
  if (loop) {
    params.set("loop", "1");
    params.set("playlist", videoId);
  }
  if (!controls) params.set("controls", "0");
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

function buildVimeoSrc(
  videoId: string,
  { autoplay, loop, muted, controls }: Required<
    Pick<VideoEmbedProps, "autoplay" | "loop" | "muted" | "controls">
  >,
): string {
  const params = new URLSearchParams();
  params.set("dnt", "1");
  if (autoplay) params.set("autoplay", "1");
  if (muted)    params.set("muted", "1");
  if (loop)     params.set("loop", "1");
  if (!controls) params.set("controls", "0");
  return `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
}

export function VideoEmbed({
  provider,
  videoId,
  title,
  thumbnail,
  autoplay = false,
  loop = false,
  muted = false,
  controls = true,
}: VideoEmbedProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userActivated, setUserActivated] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const shouldShowPoster = reducedMotion && !userActivated && autoplay;

  const effectiveAutoplay = userActivated ? autoplay : autoplay && !reducedMotion;

  const src =
    provider === "youtube"
      ? buildYouTubeSrc(videoId, { autoplay: effectiveAutoplay, loop, muted, controls })
      : buildVimeoSrc(videoId,   { autoplay: effectiveAutoplay, loop, muted, controls });

  return (
    <div className="relative w-full overflow-hidden rounded-md">
      <div className="aspect-[16/9]" />
      {shouldShowPoster ? (
        <div className="absolute inset-0 flex items-center justify-center bg-surface">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              priority={false}
            />
          ) : null}
          <button
            type="button"
            aria-label={`Reproducir ${title}`}
            onClick={() => setUserActivated(true)}
            className="absolute inset-0 flex items-center justify-center bg-bg/40 text-text transition-colors duration-base ease-out hover:bg-bg/30"
          >
            <span
              aria-hidden="true"
              className="font-display text-4xl md:text-5xl"
            >
              ▶
            </span>
          </button>
        </div>
      ) : (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      )}
    </div>
  );
}
```

Notas:
- `URLSearchParams` garantiza un orden determinista (insertion
  order) y URL-encoding correcto, lo cual hace los tests
  fácilmente assertables.
- `effectiveAutoplay = userActivated ? autoplay : autoplay &&
  !reducedMotion` captura R12: si el usuario clickeó play, se
  respeta la intención original de `autoplay`. Si no, autoplay
  solo aplica cuando `reducedMotion === false`.
- `shouldShowPoster` se activa **solamente cuando `autoplay`
  estaba pedido y la media query lo bloquea**. Para casos no-autoplay
  (el showreel del home, el detail de proyecto en feature #8), el
  iframe se monta directamente: el usuario tiene que clickear el
  play del propio embed, lo cual es user gesture per se y cumple la
  intención de `prefers-reduced-motion` sin necesidad de poster
  intermedio.
- La forma del poster usa `bg-surface` para neutralizar el
  fondo cuando `thumbnail` no se provee. Es el mismo color de
  card del design_system.
- El `▶` glyph en el botón play es Unicode (U+25B6); cero
  dependencias, escala con `font-display`.

### `src/components/project-card/ProjectCard.tsx` (Server Component)

```tsx
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/content";
import { CATEGORY_LABELS_ES } from "@/lib/content-schema";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { slug, title, year, category, thumbnail } = project;
  const categoryLabel = CATEGORY_LABELS_ES[category];

  return (
    <Link
      href={`/work/${slug}`}
      className="group block focus-visible:outline-none focus-visible:ring-0"
      data-testid={`project-card-${slug}`}
    >
      <article className="flex flex-col gap-3">
        <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-surface">
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
            className="object-cover transition-transform duration-base ease-out group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-lg font-medium text-text-muted transition-colors duration-base ease-out group-hover:text-text">
            {title}
          </h3>
          <p className="font-body text-xs uppercase tracking-wide text-text-subtle">
            {year} <span aria-hidden="true">·</span> {categoryLabel}
          </p>
        </div>
      </article>
    </Link>
  );
}
```

Notas:
- `focus-visible:outline-none focus-visible:ring-0` parece
  contraintuitivo pero NO desactiva el focus ring del global: el
  `:focus-visible` global está en `globals.css` con `outline: 2px
  solid var(--color-focus)`. Lo que el `focus-visible:outline-none`
  podría hacer es sobreescribirlo. **Mejor opción:** no aplicar
  esas clases. **Corrijo el ejemplo:**

```tsx
// Corrección: el <Link> NO sobreescribe focus styles, los hereda.
<Link
  href={`/work/${slug}`}
  className="group block"
  data-testid={`project-card-${slug}`}
>
```

  El reviewer debe verificar que no aparezca `focus-visible:outline-none`
  en el implementer's diff. Es un error fácil; documentado aquí
  para evitarlo.
- `data-testid` permite a los tests del home contar cards sin
  pelearse con texto repetido.

### `src/app/page.tsx` (forma resultante)

```tsx
import Link from "next/link";
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { ProjectCard } from "@/components/project-card/ProjectCard";
import { VideoEmbed } from "@/components/video-embed/VideoEmbed";
import { getAllProjects } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site-config";

const MAX_FEATURED_CARDS = 6;

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

export default function HomePage() {
  const featured = getAllProjects()
    .filter((p) => p.featured)
    .slice(0, MAX_FEATURED_CARDS);

  return (
    <>
      {/* Hero */}
      <Container size="default" as="section" className="mt-12 md:mt-16">
        <Stack direction="column" gap="3" align="start">
          <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">
            {SITE_CONFIG.name}
          </h1>
          <p className="font-body text-base md:text-lg font-medium text-text-muted">
            {SITE_CONFIG.role}
          </p>
        </Stack>
      </Container>

      {/* Showreel */}
      <Container size="wide" as="section" className="mt-16 md:mt-20">
        <VideoEmbed
          provider={SITE_CONFIG.showreel.provider}
          videoId={SITE_CONFIG.showreel.videoId}
          title={SITE_CONFIG.showreel.title}
        />
      </Container>

      {/* Selected work */}
      {featured.length > 0 && (
        <Container size="default" as="section" className="mt-20 md:mt-24">
          <Stack direction="column" gap="8">
            <h2 className="font-display text-3xl md:text-4xl font-medium tracking-tight text-text">
              Trabajos destacados
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
              {featured.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
            <div className="mt-4">
              <Link href="/work" className={CTA_CLASS}>
                Ver todos los trabajos <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Stack>
        </Container>
      )}
    </>
  );
}
```

Notas:
- El return es un `<>...</>` (Fragment): el `<main>` ya lo provee
  `RootLayout` (feature #4). NO se anida un `<main>` adicional.
- `as="section"` en cada `<Container>` produce `<section>`
  semánticos. El primero (hero) no necesita aria-label porque
  contiene el `<h1>` único de la página. Los otros dos son
  secciones temáticas sin landmark name explícito; el `<h2>` de
  "Trabajos destacados" da contexto suficiente.
- Sin metadata exportada: feature #12 (`seo_metadata`) lo añade
  centralizadamente. Misma estrategia que error_pages Decisión 10.
- `featured.length > 0` cubre R17. Sin else: si vacío, simplemente
  no se renderiza la sección. La home termina en el showreel.

---

## Fixtures de producción — reemplazo (4 videos reales del canal del usuario)

> **Deuda de contenido explícita.** Los campos `role`, `client`,
> `summary` y `tags` van como placeholders (`"TODO: confirmar"` /
> `"TODO"` / `"TODO — resumen breve del proyecto."` / `[]`). El
> usuario los completa fuera de SDD una vez que esta feature esté
> implementada y deployable. Esta deuda **NO bloquea** la
> implementación (los placeholders son strings válidos por
> `ProjectFrontmatterSchema`) ni el smoke test del reviewer (la
> grid de `/work` y la card del home se renderizan con esos
> valores). Sí debe quedar documentada en
> `progress/impl_home_page.md` como pendiente para el usuario.

### `content/projects/correccion-de-color.mdx` (featured: true)

```mdx
---
slug: "correccion-de-color"
title: "Corrección de Color (Color Correction)"
year: 2026
role: "TODO: confirmar"
client: "TODO"
category: "motion-graphics"
videoProvider: "youtube"
videoId: "t2TdbrP8CCg"
thumbnail: "https://i.ytimg.com/vi/t2TdbrP8CCg/hqdefault.jpg"
tags: []
featured: true
summary: "TODO — resumen breve del proyecto."
---

TODO — cuerpo del proyecto (proceso, herramientas, créditos).
```

### `content/projects/short-3d-horror-animation.mdx` (featured: true)

```mdx
---
slug: "short-3d-horror-animation"
title: "Short 3D Horror Animation"
year: 2026
role: "TODO: confirmar"
client: "TODO"
category: "narrative"
videoProvider: "youtube"
videoId: "jTP3oYAJFSY"
thumbnail: "https://i.ytimg.com/vi/jTP3oYAJFSY/hqdefault.jpg"
tags: []
featured: true
summary: "TODO — resumen breve del proyecto."
---

TODO — cuerpo del proyecto (proceso, herramientas, créditos).
```

### `content/projects/bismarck-sabaton-lyrics-video.mdx` (featured: false)

```mdx
---
slug: "bismarck-sabaton-lyrics-video"
title: "Bismarck - Sabaton (Short Fan-made Lyrics Video)"
year: 2026
role: "TODO: confirmar"
client: "TODO"
category: "music-video"
videoProvider: "youtube"
videoId: "evPuaHEAEb8"
thumbnail: "https://i.ytimg.com/vi/evPuaHEAEb8/hqdefault.jpg"
tags: []
featured: false
summary: "TODO — resumen breve del proyecto."
---

TODO — cuerpo del proyecto (proceso, herramientas, créditos).
```

### `content/projects/transformers-fan-made-intro.mdx` (featured: false)

```mdx
---
slug: "transformers-fan-made-intro"
title: "Transformers - Fan-made Intro"
year: 2026
role: "TODO: confirmar"
client: "TODO"
category: "motion-graphics"
videoProvider: "youtube"
videoId: "29HyUK3KPts"
thumbnail: "https://i.ytimg.com/vi/29HyUK3KPts/hqdefault.jpg"
tags: []
featured: false
summary: "TODO — resumen breve del proyecto."
---

TODO — cuerpo del proyecto (proceso, herramientas, créditos).
```

### Eliminaciones

Los siguientes archivos DEBEN ser borrados como parte de la misma
tarea (no quedan en el repo):
- `content/projects/luminor-ad.mdx` (vimeo, commercial)
- `content/projects/nocturne-mv.mdx` (youtube, music-video)
- `content/projects/silent-room.mdx` (vimeo, narrative)
- `content/projects/kinetic-glyphs.mdx` (vimeo, motion-graphics)

Verificación post-reemplazo: `ls content/projects/` DEBE devolver
exactamente cuatro archivos: los cuatro nuevos listados arriba.

---

## Fixtures de test (forma de cada subset)

### `tests/fixtures/content/projects/home-featured-two/alpha-2024.mdx`

```mdx
---
slug: "alpha-2024"
title: "Alpha 2024"
year: 2024
role: "Editor"
client: "Client A"
category: "music-video"
videoProvider: "youtube"
videoId: "abcdefghij1"
thumbnail: "/thumbnails/alpha.jpg"
tags: ["test"]
featured: true
summary: "Alpha fixture for home featured-two."
---

Body.
```

(Análogo `bravo-2024.mdx` con `slug: "bravo-2024"`, `videoId:
"abcdefghij2"`, `featured: true`.)

### `tests/fixtures/content/projects/home-featured-empty/solo-2023.mdx`

```mdx
---
slug: "solo-2023"
title: "Solo"
year: 2023
role: "Editor"
client: "Client"
category: "narrative"
videoProvider: "youtube"
videoId: "abcdefghij3"
thumbnail: "/thumbnails/solo.jpg"
tags: ["test"]
featured: false
summary: "Solo fixture with no featured."
---

Body.
```

### `tests/fixtures/content/projects/home-featured-seven/*`

Siete archivos con `featured: true`, años repartidos 2022–2024,
videoIds únicos `abcdefghij1` … `abcdefghij7`. El test "caps at 6"
assertea `queryAllByRole("article")` o
`queryAllByTestId(/^project-card-/)` con `.length === 6`.

---

## Patrón de los tests — estrategia general

- **`tests/video-embed.test.tsx`** renderiza el componente
  directamente con `@testing-library/react` en `jsdom`. Para
  `prefers-reduced-motion`, mockea `window.matchMedia`:
  ```ts
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        // ...stubs requeridos por la spec de MediaQueryList
      }),
    });
  });
  ```
  Para los tests que asertan URL exacta, lee
  `screen.getByTitle(/showreel/i).getAttribute("src")` y usa
  `expect(src).toContain("youtube-nocookie.com/embed/abc123")`,
  `expect(src).toContain("rel=0")`, etc. (sustring asserts en
  lugar de regex de URL completa — más resilientes al orden de
  parámetros).
- **`tests/project-card.test.tsx`** importa `ProjectCard` y le
  pasa un objeto `Project` literal (no apunta filesystem). El
  fixture inline:
  ```ts
  const PROJECT: Project = {
    slug: "alpha-2024",
    title: "Alpha 2024",
    year: 2024,
    role: "Editor",
    client: "Client A",
    category: "music-video",
    videoProvider: "youtube",
    videoId: "abcdefghij1",
    thumbnail: "/thumbnails/alpha.jpg",
    tags: ["test"],
    featured: true,
    summary: "Alpha fixture.",
    body: "Body.",
    readingTime: 1,
  };
  ```
  No requiere `LUCIANO_CONTENT_DIR` porque no usa el loader.
- **`tests/home-page.test.tsx`** sí apunta
  `process.env.LUCIANO_CONTENT_DIR` a los subsets del home,
  resetea cache antes/después con `__resetProjectsCache()`
  (existente en `content.ts`), e importa `HomePage` con un
  `vi.mock` acotado de `next/navigation` si fuera necesario (no
  debería: la home no usa `usePathname`). El test "renders the
  showreel section" mockea `window.matchMedia` para devolver
  `matches: false` (ya que el comportamiento default-server es
  `reducedMotion=false`) y assertea presencia de un iframe con
  `src` que contenga `youtube-nocookie.com/embed/YOUTUBE_SHOWREEL_ID_TBD`
  (sí, el placeholder; el test prueba el cableado, no la
  resolución del video).
- **`afterEach`** en cada archivo: `cleanup()` +
  `vi.restoreAllMocks()` + `__resetProjectsCache()` cuando aplica.

---

## Ejemplo de uso

```tsx
// src/app/work/[slug]/page.tsx (feature #8, no se crea aquí)
import { VideoEmbed } from "@/components/video-embed/VideoEmbed";
// ...
<VideoEmbed
  provider={project.videoProvider}
  videoId={project.videoId}
  title={project.title}
  thumbnail={project.thumbnail}
  controls
/>
```

```tsx
// src/app/work/page.tsx (feature #7)
import { ProjectCard } from "@/components/project-card/ProjectCard";
// ...
<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8">
  {projects.map((p) => <ProjectCard key={p.slug} project={p} />)}
</div>
```

---

## Excepciones añadidas

Ninguna excepción nueva. `<VideoEmbed>` y `<ProjectCard>` consumen
contratos existentes (`Project`, `SiteConfig`). Las URLs construidas
con `URLSearchParams` son strings — los errores de iframe (video no
disponible, dominio bloqueado por el browser, etc.) son responsabilidad
del runtime del browser y caen en la pantalla del iframe del propio
proveedor, no en nuestro componente.

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- **Capas:** `<ProjectCard>` consume `Project` (de `src/lib/content.ts`)
  y `CATEGORY_LABELS_ES` (de `src/lib/content-schema.ts`). `<VideoEmbed>`
  no consume `src/lib/` (recibe todo por props). `page.tsx` consume
  `getAllProjects` (única consulta de filesystem, server-side). Cero
  imports de `content/` desde Client Components. ✅
- **Server Components por defecto:** `page.tsx`, `<ProjectCard>` son
  Server. `<VideoEmbed>` es Client justificado por `useState +
  useEffect + window.matchMedia`. ✅
- **El contenido es la fuente de verdad:** nombre y rol del hero
  vienen de `SITE_CONFIG`; las cards vienen de `getAllProjects()`. El
  único string hardcoded en JSX de la página es `"Trabajos destacados"`
  y `"Ver todos los trabajos"`, que son microcopy de UI (no datos del
  catálogo). ✅
- **Sin estado global:** estado local en `<VideoEmbed>` (`useState`
  para `reducedMotion` y `userActivated`). Sin context, sin store. ✅
- **Video privacy-first:** `youtube-nocookie.com` + `dnt=1` en Vimeo
  + `prefers-reduced-motion` honrado. ✅
- **Accesibilidad obligatoria:** `alt={title}` en imágenes, `title`
  no vacío en iframe (R6), `aria-label` en botón play (R11), focus
  visible heredado del global (Decisión 12), contraste AA garantizado
  por tokens. ✅
- **Convenciones de nombres:** componentes en `PascalCase.tsx`,
  carpetas en `kebab-case` (`video-embed/`, `project-card/`),
  constantes en `UPPER_SNAKE` (`MAX_FEATURED_CARDS`,
  `CATEGORY_LABELS_ES`, `CTA_CLASS`). ✅
- **Sin dependencias nuevas:** ningún paquete agregado a
  `package.json`. `URLSearchParams` es nativo de Node y browser. ✅
- **Tailwind primero:** todos los estilos son utilities. Sin
  `style={{}}` ni CSS Modules. ✅

---

## Riesgos conocidos

- **`window.matchMedia` en SSR.** El primer render del server NO
  tiene `window`; nuestro `useEffect` corre solo en cliente. Durante
  el primer paint server, `reducedMotion === false`, lo cual implica
  que el iframe se monta directamente. Si el usuario tiene
  `prefers-reduced-motion: reduce` Y `autoplay === true`, ocurre un
  flash mínimo del iframe antes del re-render que lo reemplaza por
  el poster. Mitigación: `loading="lazy"` evita que el iframe
  arranque la network antes de scroll-into-view, y el showreel del
  home está above-the-fold con `autoplay === false` por defecto (no
  hay flash). El caso problemático real (autoplay + reduced motion)
  aparecerá en la feature #8 si el detail page autoplay; ahí se
  recibe documentado.
- **Showreel real instalado.** `SITE_CONFIG.showreel.videoId =
  "7e2t2yzacrI"` apunta al video "Moho Animation Reel" del canal del
  usuario (confirmado 2026-06-05). El smoke test del reviewer DEBE
  ver el reel reproduciéndose (preview del frame en el poster de
  YouTube). El literal `YOUTUBE_SHOWREEL_ID_TBD` queda solo como
  convención documentada para futuras rotaciones (T14 verifica que
  NO aparezca en `src/`).
- **`next/image` con `i.ytimg.com`.** Los cuatro fixtures de
  producción nuevos referencian `https://i.ytimg.com/vi/<videoId>/hqdefault.jpg`
  como `thumbnail`. Next.js exige declarar el host externo en
  `next.config.ts > images.remotePatterns` o el build/runtime
  lanza `Invalid src prop ... hostname "i.ytimg.com" is not
  configured`. **Mitigación:** R29 + nueva tarea de extender
  `next.config.ts` (ver tasks.md). Sin esa config, `next/image` rompe.
- **Dependencia del CDN de YouTube.** Si `i.ytimg.com` deja de
  servir un thumbnail (caso plausible: video borrado, privatizado,
  o demoneticed), `next/image` mostrará un placeholder roto. NO
  rompe el build (la URL es válida; el fetch a tiempo de
  optimización falla con 404 → next/image fallback). Aceptable
  trade-off por el ahorro de proceso manual (Decisión 20).
- **Carpeta `public/thumbnails/` queda obsoleta.** Originalmente
  esta feature creaba `public/thumbnails/.gitkeep` (T15). Tras el
  cambio a thumbnails YouTube CDN ya no es necesaria — los
  fixtures de producción NO referencian `/thumbnails/*.jpg`. La
  tarea T15 se ajusta: la carpeta se crea solamente si algún
  fixture de TEST (los `tests/fixtures/content/projects/home-*`)
  todavía referencia `/thumbnails/*.jpg`. Si los fixtures de test
  usan thumbnails YouTube también, T15 se vuelve obsoleta. **El
  spec preserva los fixtures de test con `/thumbnails/*.jpg`
  locales** porque no queremos depender de la red en los tests
  unitarios (lazy 404 sería un placeholder roto, pero el
  `next/image` no se monta en jsdom — los tests verifican `<img>`
  src directamente). T15 queda condicional: el implementer la
  cierra solo si los tests fallan por src 404.
- **Tailwind `bg-bg/40` y `bg-bg/30` en el botón play.** Igual que
  en site_navigation, la sintaxis `bg-<color>/<alpha>` no resuelve
  cuando el color está declarado como `var(--token)`. Fallback en
  T7 del implementer: usar `style={{ backgroundColor: "color-mix(in
  oklch, var(--color-bg) 40%, transparent)" }}` o `bg-[color-mix(in_oklch,_var(--color-bg)_40%,_transparent)]`.
  Documentado en `tasks.md`.
- **`MediaQueryList.addEventListener` en Safari < 14.** Algunos
  navegadores antiguos solo exponen `addListener` (deprecado). El
  target del proyecto es ≥ Safari 15.4 (design_system riesgos), así
  que `addEventListener` está garantizado. No se añade fallback.

---

## Trazabilidad rápida (R → archivo / test)

| Req         | Archivo / Test                                                                                       |
|-------------|------------------------------------------------------------------------------------------------------|
| R1          | `src/app/page.tsx`; `tests/home-page.test.tsx` (cualquier test de orden)                             |
| R2, R3      | `src/app/page.tsx` (hero); `tests/home-page.test.tsx::"renders the hero with 'Luciano Oliver' and the role from SITE_CONFIG"` |
| R4, R5      | `src/lib/site-config.ts` (campo `showreel`); `src/app/page.tsx`; `tests/home-page.test.tsx::"renders the showreel section using SITE_CONFIG.showreel"` |
| R6, R26     | `src/components/video-embed/VideoEmbed.tsx`; `tests/video-embed.test.tsx::"renders a YouTube iframe …"`, `"renders a Vimeo iframe …"` |
| R7          | `src/components/video-embed/VideoEmbed.tsx::buildYouTubeSrc`; `tests/video-embed.test.tsx::"renders a YouTube iframe with privacy-enhanced src"` |
| R8          | `src/components/video-embed/VideoEmbed.tsx::buildVimeoSrc`; `tests/video-embed.test.tsx::"renders a Vimeo iframe with dnt=1"` |
| R9          | `src/components/video-embed/VideoEmbed.tsx::buildYouTubeSrc`; `tests/video-embed.test.tsx::"includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed"` |
| R10         | `src/components/video-embed/VideoEmbed.tsx::buildVimeoSrc`; `tests/video-embed.test.tsx::"includes autoplay=1, muted=1, loop=1 on a Vimeo embed"` |
| R11         | `src/components/video-embed/VideoEmbed.tsx` (`useEffect` + `shouldShowPoster`); `tests/video-embed.test.tsx::"does not render the iframe on first paint when prefers-reduced-motion is set"` |
| R12         | `src/components/video-embed/VideoEmbed.tsx` (`onClick={() => setUserActivated(true)}`); `tests/video-embed.test.tsx::"swaps the poster for the iframe when the play button is clicked"` |
| R13, R26    | `src/components/project-card/ProjectCard.tsx`; `tests/project-card.test.tsx::"renders an article that links to /work/<slug>"`, `"renders the thumbnail with alt set to the project title"` |
| R14         | `src/lib/content-schema.ts` (`CATEGORY_LABELS_ES`); `tests/project-card.test.tsx::"renders the project title, year, and category label in Spanish"` |
| R15         | `src/components/project-card/ProjectCard.tsx` (`group-hover:scale-[1.02]`, focus heredado); revisión visual del reviewer |
| R16         | `src/app/page.tsx` (`.filter + .slice(0, MAX_FEATURED_CARDS)`); `tests/home-page.test.tsx::"renders one ProjectCard per featured fixture"`, `"caps the number of featured cards at 6"` |
| R17, R18    | `src/app/page.tsx` (`featured.length > 0 && (...)`); `tests/home-page.test.tsx::"does not render the 'Trabajos destacados' heading when no fixtures are featured"` |
| R19, R20    | `src/app/page.tsx` (CTA + `CTA_CLASS`); `tests/home-page.test.tsx::"renders the 'Ver todos los trabajos →' CTA linking to /work"` |
| R21         | `src/app/page.tsx` (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`); revisión visual del reviewer (cobertura estructural por el test de cards) |
| R22         | `tests/video-embed.test.tsx` (suite entera)                                                          |
| R23         | `tests/project-card.test.tsx` (suite entera)                                                         |
| R24         | `tests/home-page.test.tsx` (suite entera)                                                            |
| R25         | Fixtures bajo `tests/fixtures/content/projects/home-featured-*` con `videoId` de 11 chars válidos    |
| R27         | `./init.sh` PASS al cerrar; documentado en `progress/impl_home_page.md`                              |
| R28         | `src/lib/site-config.ts` (literal `"7e2t2yzacrI"` + `"Moho Animation Reel"`); `tests/home-page.test.tsx` o test de site-config |
| R29         | `next.config.ts` (`images.remotePatterns` con `i.ytimg.com`); validable via `npm run build` PASS    |
| R30         | `content/projects/{correccion-de-color,short-3d-horror-animation,bismarck-sabaton-lyrics-video,transformers-fan-made-intro}.mdx` con frontmatter de la tabla; validable via `getAllProjects()` retornando exactamente 4 proyectos con esos slugs |
