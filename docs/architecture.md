# Arquitectura — Qué significa "hacer un buen trabajo"

> Este documento define el estándar de calidad. Los agentes revisores
> evalúan código contra este archivo. Si no está aquí, no es un requisito.

## Stack

- **Framework:** Next.js 15 con App Router.
- **Lenguaje:** TypeScript estricto (`strict: true`, sin `any` implícito ni explícito sin justificación).
- **Estilos:** Tailwind CSS + CSS custom properties para tokens.
- **Contenido:** archivos locales en `content/` (MDX para proyectos y about), validados con Zod.
- **Video:** embed vía YouTube (`youtube-nocookie.com`) o Vimeo (`player.vimeo.com?dnt=1`). Nunca self-hosting.
- **Deploy:** estático, target Vercel (también compatible con Netlify/Cloudflare Pages).
- **Node:** >= 20 LTS.

## Capas

Tres capas, y solo tres:

1. **`content/`** — contenido editable (MDX/JSON). Sin lógica, solo datos.
2. **`src/lib/`** — capa de dominio: loaders, schemas (Zod), helpers tipados, configuración del sitio. Sin React. Testeable de forma aislada.
3. **`src/app/` + `src/components/`** — UI: páginas (App Router) y componentes. Consume `src/lib/`, nunca lee del filesystem directamente.

No introducir capas adicionales (services, repositories, providers globales) hasta que haya razón documentada en `feature_list.json`.

## Estructura de directorios

```
.
├── content/                    # Contenido editable (no código)
│   ├── projects/<slug>.mdx     # Un proyecto por archivo
│   └── about.mdx
├── public/                     # Assets estáticos (thumbnails, og-images, favicon)
├── src/
│   ├── app/                    # App Router: layouts, pages, route handlers
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Home
│   │   ├── work/
│   │   │   ├── page.tsx        # /work — grid
│   │   │   └── [slug]/page.tsx # /work/[slug] — detalle
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/             # Componentes reutilizables (PascalCase.tsx)
│   ├── lib/                    # Dominio: content loaders, schemas, helpers
│   │   ├── content.ts
│   │   ├── content-schema.ts
│   │   └── site-config.ts
│   └── styles/
│       ├── globals.css
│       └── tokens.css
└── tests/                      # Vitest + Testing Library
```

## Reglas de la arquitectura

1. **Server Components por defecto.** Solo se añade `"use client"` cuando hay estado, eventos o APIs de browser. Cada `"use client"` debe estar justificado por su contenido (interacción, `useState`, `useEffect`, `navigator`, etc.).

2. **El contenido es la fuente de verdad.** Nada de strings hardcoded de proyectos en componentes. Si un dato describe un proyecto, vive en `content/projects/<slug>.mdx`. Si describe el sitio (email, redes), vive en `src/lib/site-config.ts`.

3. **Validación en el borde.** Todo frontmatter pasa por Zod en `src/lib/content-schema.ts`. Si un campo es inválido el **build falla** con mensaje claro. No hay validación silenciosa.

4. **Sin estado global.** No Redux, no Zustand, no Context globales. Estado local en cada componente; estado compartido en URL (`searchParams`) o en el server.

5. **Video privacy-first.** Embeds siempre con dominio privacy-enhanced y `dnt=1`. Respetar `prefers-reduced-motion` para autoplay.

6. **Accesibilidad obligatoria.** Alt text en toda imagen, focus ring visible, contraste AA mínimo, navegación por teclado funcional. Forma parte del checklist del reviewer.

## Flujo de datos

```
content/projects/*.mdx
        │
        ▼  (lectura síncrona en build)
src/lib/content.ts ── valida con ──▶  src/lib/content-schema.ts (Zod)
        │
        ▼  (tipado)
src/app/work/page.tsx  ──▶  <ProjectsGrid> ──▶ <ProjectCard>
src/app/work/[slug]/page.tsx ──▶ <VideoEmbed> + MDX body
```

Todo el contenido se resuelve **en build** (SSG). No hay fetch a APIs externas en runtime salvo el reproductor de video del iframe, que es third-party.

## Qué NO hacer

- ❌ No usar `useEffect` para cargar datos que pueden resolverse en el server.
- ❌ No importar de `content/` o usar `fs` desde Client Components.
- ❌ No agregar dependencias sin discutirlo (estado `blocked` en `feature_list.json`).
- ❌ No introducir un CMS, base de datos o backend. Si se necesita, se replantea el alcance.
- ❌ No usar `next/image` con `unoptimized` salvo razón explícita.
- ❌ No dejar `console.log` ni `// TODO` sin contexto.
- ❌ No mezclar lógica de dominio dentro de componentes JSX.
