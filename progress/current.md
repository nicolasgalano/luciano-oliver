# Sesión actual

> **PROYECTO COMPLETO — 17/17 features `done`.** Trío de rebrand
> consolidado: #15 `rebrand_oliver_visuals` + #16 `logo_svg` + #17
> `tools_icons_svg` (APPROVED 2026-06-15).

## Estado global

- **Progreso:** 17/17 features `done`. **Backlog inicial + trío de rebrand cerrados.**
- **Sin features en `in_progress` ni `spec_ready` ni `pending`.**
- **Último `./init.sh`:** PASS (typecheck OK, lint OK, **261/261 tests**, build exit 0).

### Status de rutas en `next build`

- `/` → `○` SSG (JSON-LD `Organization` + founder Person, preconnect, themeColor).
- `/work` → `ƒ` Dynamic (searchParams del filtro #9).
- `/work/[slug]` → `●` SSG con 4 slugs prerendered (JSON-LD `VideoObject`).
- `/about` → `○` SSG (con 6 iconos de herramientas).
- `/contact` → `○` SSG.
- `/sitemap.xml` → `○` (URLs en `olivervisuals.com.ar`).
- `/robots.txt` → `○`.
- `/icon.svg` → `○` (favicon **"OV"**).

## Trío de rebrand consolidado

### #15 `rebrand_oliver_visuals`
- `SITE_CONFIG.name = "Oliver Visuals"` (marca).
- `SITE_CONFIG.founderName = "Luciano Oliver"` (persona, campo nuevo).
- `SITE_URL = "https://olivervisuals.com.ar"`.
- JSON-LD home: `Organization` con `founder: Person` nested.
- Microcopy global, header, footer, OG, Twitter, sitemap actualizados.
- Tests retroactualizados (regla léxica marca/persona).

### #16 `logo_svg`
- Favicon SVG `src/app/icon.svg` reemplazado: monograma "OV" (338 B).
- Nuevo componente `<OliverVisualsLogo>` reusable (Server, props `{className?, size?}`).
- Integrado al `<SiteHeader>`: logo + wordmark "Oliver Visuals" en mismo `<Link>` a `/`.
- Paridad visual estricta favicon ↔ JSX (mismo viewBox, hex literales, `rx`).

### #17 `tools_icons_svg`
- 6 archivos SVG en `public/about/icons/` (total 2006 B):
  `after-effects.svg` (Ae), `premiere.svg` (Pr), `davinci.svg` (Re),
  `cinema4d.svg` (C4D), `moho.svg` (Mo), `audition.svg` (Au).
- Frontmatter `content/about.mdx` completado con `icon:` en Moho y Audition.
- Disciplina IP triple verificada por test (cromática, tipográfica, formal).
- `<ToolsGrid>` los muestra automáticamente vía `<img>` existente.

## Próximos pasos (fuera del backlog cerrado)

### 1. Deploy a Vercel + DNS

- Conectar repo a Vercel.
- Configurar DNS de `olivervisuals.com.ar` apuntando a Vercel.
- Verificar build automático en producción.
- Correr Lighthouse contra la URL pública y comparar con scores locales.

### 2. Email del nuevo dominio ~~PENDIENTE~~ APLICADO 2026-06-15

- ~~`SITE_CONFIG.email` sigue siendo del dominio viejo (deuda explícita de #15).~~
- **APLICADO**: `SITE_CONFIG.email = "lucianooliver.fx@gmail.com"` en `src/lib/site-config.ts`. Se propaga automáticamente a header, footer, contact page, JSON-LD founder, metadata description (todos los tests siguen verdes porque referencian `SITE_CONFIG.email` indirectamente).

### 3. Contenido real del usuario

- **Foto de perfil**: ~~`public/about/luciano-oliver.jpg`~~ APLICADO 2026-06-15: archivo real en `public/profile-pic.jpg`; frontmatter de `content/about.mdx` actualizado a `photo: "/profile-pic.jpg"` (mismo cambio aplicado en `tests/fixtures/content/about.mdx` y `tests/fixtures/content/about-empty-arrays.mdx` para paridad).
- **Summaries de proyectos**: reemplazar `summary: "TODO..."` en los 4 `.mdx` de `content/projects/` por descripciones reales.
- **Metadata de proyectos**: completar `role`, `client`, `tags` en cada `.mdx`.
- **Body de proyectos**: descripción real (texto plano `\n\n` separado).
- **Body de about**: bio final.
- **Tools y clients**: ajustar la lista en `content/about.mdx` si corresponde.
- **OG image**: opcional reemplazar `public/og-default.png` por imagen con branding "Oliver Visuals" real (mantener 1200×630).

### 4. Deudas técnicas registradas

- **`i18n_layout`**: `lang="en"` y skip link `"Skip to content"` en `src/app/layout.tsx`. `/about` y `/contact` ya usan `id="main-content"` listo para el skip link traducido.
- **`SITE_URL` en `seo.ts`** en lugar de `site-config.ts` (deuda heredada de #11, persiste tras #15 que respetó la inviolabilidad de `site-config.ts`).
- **MDX rich**: si los bodies futuros necesitan `### headings`/listas/JSX, abrir feature `mdx_rich_render`.

## Flujo SDD (referencia para futuras features)

1. Leader lanza `spec_author` → `specs/<name>/{requirements,design,tasks}.md`.
2. Feature pasa a `spec_ready`.
3. **Puerta humana:** leader para y pide aprobación.
4. Si humano aprueba: `in_progress` + `implementer`.
5. Implementer termina → leader lanza `reviewer`.
6. Reviewer aprueba: leader cierra (→ `done`, resumen a `history.md`).

## Notas heredadas vigentes

- Microcopy ES (voseo rioplatense) en toda UI visible.
- Server por defecto; `"use client"` justificado caso por caso.
- Sin agregar dependencias sin discutirlo.
- Componentes Client reciben datos como props desde Server.
- Disciplina de IP: si se diseñan más logos/iconos, monogramas tipográficos en
  tipografía sistémica + colores del design system. NO replicar marcas terceras.

## Componentes y helpers reusables disponibles

- **Páginas:** `/`, `/work`, `/work/[slug]`, `/about`, `/contact`,
  `/sitemap.xml`, `/robots.txt`, `/icon.svg`.
- **Componentes:** `<Container>`, `<Stack>`, `<SiteHeader>`, `<SiteFooter>`,
  `<SiteNav>`, `<VideoEmbed>`, `<ProjectCard>`, `<ProjectsGrid>`,
  `<ProjectDetail>`, `<CategoryFilter>`, `<ToolsGrid>`, `<ClientsList>`,
  `<CopyEmailButton>`, `<OliverVisualsLogo>`.
- **Helpers:**
  - `getAllProjects()`, `getProjectBySlug(slug)`, `getAboutContent()` en `src/lib/content.ts`.
  - `resolveActiveCategory(raw)`, `filterProjectsByCategory(...)` en `src/lib/category-filter.ts`.
  - `SITE_URL` (`https://olivervisuals.com.ar`), `DEFAULT_OG_IMAGE`,
    `getCanonicalPath(path)`, `buildOrganizationJsonLd()`,
    `buildVideoObjectJsonLd(project)` en `src/lib/seo.ts`.
  - `SITE_CONFIG` (con `name: "Oliver Visuals"` + `founderName: "Luciano Oliver"`) en `src/lib/site-config.ts`.
  - `CATEGORY_LABELS_ES`, `PROJECT_CATEGORIES` en `src/lib/content-schema.ts`.
- **Scripts:** `scripts/generate-og-default.mjs`, `scripts/lighthouse-audit.mjs`.
- **Assets:** `public/og-default.png` (1200×630), `public/about/icons/*.svg` (6 archivos).
