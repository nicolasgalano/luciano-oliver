# Sesión actual

> Sin trabajo en curso. Última feature cerrada: #15 `rebrand_oliver_visuals`
> (APPROVED por reviewer, 2026-06-12). Siguiente: **#16 `logo_svg`**.

## Estado global

- **Progreso:** 15/17 features `done` (backlog inicial 14/14 + rebrand #15).
- **Pendientes:** #16 `logo_svg`, #17 `tools_icons_svg`.
- **Sin features en `in_progress` ni `spec_ready`.**
- **Último `./init.sh`:** PASS (typecheck OK, lint OK, **214/214 tests**,
  `npm run build` exit 0).

### Status de rutas en `next build`

- `/` → `○` SSG (con JSON-LD **`Organization`** + founder Person, preconnect, themeColor).
- `/work` → `ƒ` Dynamic.
- `/work/[slug]` → `●` SSG con 4 slugs prerendered.
- `/about` → `○` SSG.
- `/contact` → `○` SSG.
- `/sitemap.xml` → `○` (con URLs `https://olivervisuals.com.ar/...`).
- `/robots.txt` → `○`.
- `/icon.svg` → `○` (favicon — todavía con monograma "LO" de #13; #16 lo reemplaza).

## Cambios recientes del rebrand (#15)

- **Marca:** "Oliver Visuals" (sitio/estudio).
- **Persona:** "Luciano Oliver" (founder, visible en `/about`).
- **Dominio nuevo:** `https://olivervisuals.com.ar` (`SITE_URL` actualizado;
  DNS/Vercel routing fuera de scope del code).
- **`SITE_CONFIG.email`**: preservado intacto como deuda explícita (cambio
  de email es feature aparte coordinada con setup real del mailbox).
- **JSON-LD home**: `Organization` con `founder: Person` nested. `buildPersonJsonLd`
  eliminado, reemplazado por `buildOrganizationJsonLd`.

## Próxima feature: #16 `logo_svg`

Crear el logo SVG monograma "OV" para Oliver Visuals:
- Reemplaza el favicon actual `src/app/icon.svg` (que tiene "LO" de #13).
- Se agrega al `<SiteHeader>` como mark a la izquierda del wordmark "Oliver Visuals".
- Diseño minimalista, legible a 16×16. SVG original (sin imitar logos
  preexistentes).

Después de #16 viene #17 `tools_icons_svg` (iconos monograma para las 6
herramientas en `/about`).

## Flujo obligatorio (no saltar pasos)

1. Leader lanza `spec_author` → `specs/<name>/{requirements,design,tasks}.md`.
2. Feature pasa a `spec_ready`.
3. **Puerta humana:** leader para y pide aprobación.
4. Si humano aprueba: `in_progress` + `implementer`.
5. Implementer termina → leader lanza `reviewer`.
6. Reviewer aprueba: leader cierra (→ `done`, resumen a `history.md`).

## Notas heredadas vigentes

- **Microcopy ES (voseo rioplatense)** en toda UI visible.
- **Server por defecto**; `"use client"` justificado caso por caso.
- **Sin agregar dependencias** sin discutirlo. Componentes Client reciben
  datos como props desde Server.
- **Disciplina de IP para #16 y #17**: logo y iconos son **creaciones
  propias** (monogramas tipográficos en tipografía del sitio + colores del
  design system). NO replicar logos oficiales de marcas terceras.

## Deudas técnicas registradas

- **`i18n_layout`**: `lang="en"` y skip link `"Skip to content"` en inglés.
- **`SITE_URL` en `seo.ts`** (no en `site-config.ts`): deuda heredada de #11.
- **`SITE_CONFIG.email`** sigue del dominio viejo: cambio coordinado con
  setup de mailbox del nuevo dominio.
- **Contenido real del usuario** (foto, summaries reales, body de about,
  tools/clients finales) — el código tolera placeholders, los datos se
  completan modificando `content/` y `public/`.

## Componentes y helpers reusables disponibles

- **Páginas:** `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/sitemap.xml`, `/robots.txt`, `/icon.svg`.
- **Componentes:** `<Container>`, `<Stack>`, `<SiteHeader>`, `<SiteFooter>`,
  `<SiteNav>`, `<VideoEmbed>`, `<ProjectCard>`, `<ProjectsGrid>`,
  `<ProjectDetail>`, `<CategoryFilter>`, `<ToolsGrid>` (con soporte para
  `tool.icon`, los archivos los crea #17), `<ClientsList>`, `<CopyEmailButton>`.
- **Helpers:**
  - `getAllProjects()`, `getProjectBySlug(slug)`, `getAboutContent()` en `src/lib/content.ts`.
  - `resolveActiveCategory(raw)`, `filterProjectsByCategory(...)` en `src/lib/category-filter.ts`.
  - `SITE_URL` (`https://olivervisuals.com.ar`), `DEFAULT_OG_IMAGE`,
    `getCanonicalPath(path)`, `buildOrganizationJsonLd()`,
    `buildVideoObjectJsonLd(project)` en `src/lib/seo.ts`.
  - `SITE_CONFIG` (incluye `founderName: "Luciano Oliver"` desde #15) en `src/lib/site-config.ts`.
  - `CATEGORY_LABELS_ES`, `PROJECT_CATEGORIES` en `src/lib/content-schema.ts`.
- **Scripts:** `scripts/generate-og-default.mjs`, `scripts/lighthouse-audit.mjs`.
