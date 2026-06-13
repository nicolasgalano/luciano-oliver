# Design — `rebrand_oliver_visuals`

> Esta feature reasigna la identidad del sitio. **Marca** ("Oliver Visuals")
> y **persona** ("Luciano Oliver") se separan en dos identidades distintas
> consumidas desde un mismo `SITE_CONFIG`. El cambio toca metadata,
> microcopy, JSON-LD y tests; no toca lógica de render, ni capa de
> contenido (`content/projects/*.mdx`), ni assets binarios.

## Decisión 1 — Separación marca vs persona en `SITE_CONFIG`

Se agrega un nuevo campo a `SITE_CONFIG`: `founderName: "Luciano Oliver"`.
El campo `name` pasa a ser **el nombre de la marca** (`"Oliver Visuals"`).
`role` se preserva como `"Diseñador Multimedia y Editor"` (describe a la
persona/founder; coincide con la subtítulo de la marca por construcción).

**Por qué no agregar `founderRole`**: hoy `role` solo se renderiza en
contextos donde describe a la persona detrás del estudio (hero de home,
footer secundario, alt-text de OG). No hay un "rol de la marca" distinto
del rol del founder. Si en una feature futura el sitio quiere mostrar
`brandTagline` (ej. `"Diseño multimedia para marcas y artistas"`), se
agrega ese campo aparte sin romper esta separación.

**Alternativa descartada**: añadir un segundo módulo
`src/lib/brand.ts` con `BRAND = { name, tagline }` separado de
`SITE_CONFIG`. Se descarta: dos fuentes de identidad confunden y
`SITE_CONFIG` ya está cementado como la única fuente de identidad del
sitio (R19 de #11, "centralizadas en `src/lib/site-config.ts`").

### Forma final de `SiteConfig`

```ts
export type SiteConfig = {
  readonly name: string;          // brand: "Oliver Visuals"
  readonly founderName: string;   // person: "Luciano Oliver" (NEW)
  readonly role: string;          // "Diseñador Multimedia y Editor"
  readonly email: string;
  readonly social: { /* unchanged */ };
  readonly nav: ReadonlyArray<SiteNavItem>;
  readonly showreel: SiteShowreel;
};
```

## Decisión 2 — JSON-LD en home pasa de `Person` a `Organization` con `founder` nested

La función `buildPersonJsonLd()` se **elimina**. Se reemplaza por
`buildOrganizationJsonLd()` en `src/lib/seo.ts` con la forma:

```ts
export type OrganizationJsonLd = {
  readonly "@context": "https://schema.org";
  readonly "@type": "Organization";
  readonly name: string;
  readonly url: string;
  readonly sameAs: ReadonlyArray<string>;
  readonly founder: {
    readonly "@type": "Person";
    readonly name: string;
    readonly jobTitle: string;
    readonly email: string;
  };
};

export function buildOrganizationJsonLd(): OrganizationJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_URL,
    sameAs: [
      SITE_CONFIG.social.instagram.url,
      SITE_CONFIG.social.vimeo.url,
      SITE_CONFIG.social.linkedin.url,
    ],
    founder: {
      "@type": "Person",
      name: SITE_CONFIG.founderName,
      jobTitle: SITE_CONFIG.role,
      email: `mailto:${SITE_CONFIG.email}`,
    },
  };
}
```

`src/app/page.tsx` reemplaza `buildPersonJsonLd` por
`buildOrganizationJsonLd`. El `<script type="application/ld+json">` sigue
emitiéndose una sola vez en home; el shape interno es el único cambio
visible.

**Alternativa descartada (1)**: mantener `Person` en home y añadir
`Organization` como segundo `<script>`. Se descarta: duplica entidades,
schema.org recomienda una entidad primaria por página, y la marca/estudio
es la entidad correcta de `/`.

**Alternativa descartada (2)**: añadir un JSON-LD `Person` nuevo en
`/about` además del `Organization` de home. Esto es **deseable** pero
amplía scope (toca `<AboutPage>`, agrega un nuevo `buildPersonJsonLd`
distinto, agrega tests). **Se difiere a una feature futura
(`about_person_jsonld`)**. Esta feature solo mueve la entidad de home;
`/about` queda igual respecto a JSON-LD (no tiene script schema.org).

## Decisión 3 — `title.default` global

Valor elegido: `"Oliver Visuals — Diseñador Multimedia y Editor"`.

**Por qué**: preserva el patrón actual (`"<sujeto> — <subtítulo>"`) y
mantiene el subtítulo descriptivo para users que llegan a la home directa
desde búsqueda. La opción `"Oliver Visuals — Portfolio de Luciano Oliver"`
queda descartada porque mezcla marca + persona en el mismo string y es
redundante con el `<h1>` del hero.

## Decisión 4 — `description` global

Valor elegido:
`"Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`.

**Por qué**: las descripciones SEO son la única superficie textual donde
explicitar la dualidad marca/persona en pocas palabras. El paréntesis
deja claro que `Oliver Visuals` es la marca de `Luciano Oliver`, sin
duplicar `Luciano` en otras partes del HTML.

Esta misma descripción se replica en `metadata.description` de
`src/app/page.tsx` (home) y en `metadata.openGraph.description` /
`twitter.description` correspondientes.

## Decisión 5 — `description` de `/work`

Valor elegido:
`"Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics."`.

Mismo patrón: `Oliver Visuals (Luciano Oliver)` para preservar la dualidad
y no romper el paralelismo con la descripción global.

## Decisión 6 — Title de `/about`

`generateMetadata` devuelve `title: "Sobre Luciano Oliver"` (sin sufijo
de marca). El `title.template` global (R6) compone automáticamente
`"Sobre Luciano Oliver — Oliver Visuals"` en el `<title>` del browser.

`openGraph.title` y `twitter.title` deben ser strings completos (no
participan del template), así que se setean explícitamente como
`"Sobre Luciano Oliver — Oliver Visuals"`.

**Por qué cambiar el segmento de `"Sobre mí — Luciano Oliver"` a
`"Sobre Luciano Oliver"`**: el segmento previo asumía que la marca era la
persona y por eso decía `"— Luciano Oliver"`. Ahora la marca es
`Oliver Visuals`, y `Luciano Oliver` es el sujeto de `/about`. Decir
`"Sobre Luciano Oliver — Oliver Visuals"` es coherente con el resto del
sitio (formato `"<page subject> — <brand>"`).

**Por qué no `"Sobre mí — Oliver Visuals"`**: rompe el principio de que
los `<title>` del browser deben identificar el sujeto de la página de
forma autosuficiente. "Sobre mí" requiere contexto humano; "Sobre
Luciano Oliver" no.

## Decisión 7 — Title de `/contact`

`generateMetadata` devuelve `title: "Contacto — Oliver Visuals"` (string
completo, sin template). Mantiene el patrón previo `"<page> — <brand>"`.
La descripción no menciona ni a la marca ni a la persona explícitamente
(solo el email y "Instagram, Vimeo, LinkedIn"), por lo que no requiere
cambio.

## Decisión 8 — Title de `/work`

La `metadata` de `src/app/work/page.tsx` es una constante (no función),
así que `title: "Trabajo"` queda igual y el template global compone
`"Trabajo — Oliver Visuals"`. `openGraph.title` y `twitter.title` pasan
de `"Trabajo — Luciano Oliver"` a `"Trabajo — Oliver Visuals"`.

## Decisión 9 — Title de home

La `metadata` de `src/app/page.tsx` mantiene `title: "Inicio"`. El template
compone `"Inicio — Oliver Visuals"`. `openGraph.title` y `twitter.title`
pasan de `"Inicio — Luciano Oliver"` a `"Inicio — Oliver Visuals"`.

## Decisión 10 — Title de `/work/[slug]`

Sin cambio. El `title` del proyecto sigue siendo `project.title`; el
template compone `"<Title> — Oliver Visuals"` automáticamente. El fallback
de descripción cuando `summary` empieza con "TODO" deja de hardcodear el
literal `"Luciano Oliver"` y lo deriva de `SITE_CONFIG.founderName`. El
**string resultante final no cambia** (`"... de Luciano Oliver."`),
solo su origen.

## Decisión 11 — `<SiteHeader>` aria-label

Hoy: `aria-label={`${SITE_CONFIG.name} — Inicio`}` → `"Luciano Oliver — Inicio"`.
Tras la feature: `"Oliver Visuals — Inicio"` (sin cambio de código en el
componente; el aria-label deriva de `SITE_CONFIG.name`, que sí cambia).

No se introduce logo SVG ni mark adicional: el header sigue mostrando
**solo texto** `"Oliver Visuals"` (esto es scope de #16).

## Decisión 12 — `<SiteFooter>` copyright

Hoy: `© ${year} ${name}` donde `name = SITE_CONFIG.name`.
Tras la feature: `© ${year} Oliver Visuals` automáticamente (sin cambio
de código).

## Decisión 13 — OG image alt-text

`DEFAULT_OG_IMAGE.alt` pasa de `"Luciano Oliver — Diseñador Multimedia y Editor"`
a `"Oliver Visuals — Diseñador Multimedia y Editor"`. El binario PNG
en `public/og-default.png` **no se regenera** en esta feature
(el binario actual ya es un placeholder genérico; rebranding del binario
es scope futuro opcional, no parte del backlog).

## Decisión 14 — `/about` página

- Heading (`<h1>`): sin cambio. Sigue siendo `name` del frontmatter,
  o sea `"Luciano Oliver"`. La página describe a la persona.
- `photoAlt`: sin cambio. Sigue siendo
  `"Luciano Oliver, diseñador multimedia y editor"`.
- Frontmatter: sin cambio. `name: "Luciano Oliver"`.
- JSON-LD `Person` en `/about`: **no se agrega** (decisión 2, diferido a
  feature futura).

## Decisión 15 — `content/about.mdx`

Sin cambio. La página describe a la persona. Esto preserva tests:
`about-content.test.ts::"returns name as a non-empty string"`,
`about-page.test.tsx::"renders h1 with the author name"`,
`about-page.test.tsx::"renders the author photo with a non-empty alt attribute"`.

## Decisión 16 — Tests: regla de actualización

Regla léxica para el implementer al editar tests:

- Un literal `"Luciano Oliver"` que validaba **metadata del sitio**
  (header brand, footer copyright, OG image alt, layout title.default,
  layout title.template, openGraph.siteName, contact title, JSON-LD
  `name` de home, work description, layout description) **se actualiza
  a `"Oliver Visuals"`** (o al string completo nuevo).
- Un literal `"Luciano Oliver"` que validaba **a la persona** (h1 de
  `/about`, alt-text de la foto, frontmatter `name`, fallback sintético
  de `/work/[slug]` que dice "de Luciano Oliver.") **se preserva**.
- Tests que asertan a través de `SITE_CONFIG.name` (sin literal
  hardcoded) **no se tocan**: pasan automáticamente porque
  `SITE_CONFIG.name` ahora vale `"Oliver Visuals"`.
- Un literal `"https://lucianoliver.com"` (con o sin trailing slash, con
  o sin path) en cualquier test **se actualiza a
  `"https://olivervisuals.com.ar"`** con el mismo path/slash original
  preservado. Lista exhaustiva en R42 y en la tabla "Archivos a
  modificar".
- El literal `"hello@lucianoliver.com"` (en `SITE_CONFIG.email` y en
  tests que lo asertan a través de `SITE_CONFIG.email`) **se preserva**
  (R12b). Esto significa que tras la feature, el JSON-LD founder.email
  y el `mailto:` de `/contact` siguen apuntando al dominio viejo. Es
  deuda documentada.

## Decisión 17 — ~~No tocar el dominio~~ (SUPERSEDIDA por Decisión 18)

Reservado. La intención original era diferir el cambio de dominio a una
feature futura. Tras la aprobación humana del spec, el dominio se cambia
**en esta misma feature** (ver Decisión 18). Esta sección queda como
nota histórica para que el reviewer entienda el cambio de alcance.

## Decisión 18 — Cambio de dominio a `olivervisuals.com.ar`

`SITE_URL` en `src/lib/seo.ts` pasa de `"https://lucianoliver.com"` a
`"https://olivervisuals.com.ar"` (sin trailing slash; el `URL`
constructor agrega la barra final en `metadataBase.href` automáticamente).

**Por qué incluir el cambio de dominio en esta feature**:

- Es coherente con el rebrand marca/persona. Si la marca ahora es
  `Oliver Visuals`, su dominio canónico debe reflejarlo. Tener
  `name: "Oliver Visuals"` apuntando a un canonical
  `https://lucianoliver.com` confunde a crawlers y a usuarios.
- El cambio es **mecánicamente barato**: una sola constante en
  `src/lib/seo.ts`. Todos los consumidores (`metadataBase`,
  `sitemap.ts`, `robots.ts`, `buildOrganizationJsonLd`,
  `buildVideoObjectJsonLd.thumbnailUrl`) ya derivan de `SITE_URL` sin
  literales (R20 de la feature #12 lo dejó así). El costo de
  implementación es esencialmente actualizar las constantes y los
  tests que las asertaban.
- **DNS / Vercel routing** del nuevo dominio (`olivervisuals.com.ar`):
  fuera del scope del repositorio. El usuario configura el custom
  domain en el dashboard de Vercel; el código no asume nada sobre
  rutas, redirects 301 desde el dominio viejo o certificados TLS.

**Email — deuda explícita**: `SITE_CONFIG.email` sigue siendo
`hello@lucianoliver.com`. Cambiarlo a `hello@olivervisuals.com.ar`
implica setear un mailbox real (o forwarding) en el nuevo dominio,
lo cual es decisión operativa del usuario, no de código. Se difiere a
una feature futura (`email_domain_migration`) que se acoplará al
setup real del mailbox. Esto significa que tras la feature, el
JSON-LD `Organization.founder.email`, el link `mailto:` de
`/contact`, y los tests que asertan el email seguirán mostrando
`hello@lucianoliver.com`. Esta inconsistencia es **deliberada** y
está documentada en R12b.

**Lighthouse**: el script `scripts/lighthouse-audit.mjs` audita
`localhost:3000`, no el dominio real, por lo que los scores en
`progress/lighthouse-results.json` no deberían moverse con este
cambio. El implementer puede re-correr el script al cierre como
sanity check; no es obligatorio para esta feature (ver R43).

**Alternativa descartada**: aplicar **redirects 301** desde
`lucianoliver.com` hacia `olivervisuals.com.ar` desde código (p. ej.
`next.config.ts redirects()`). Se descarta: los redirects entre
dominios distintos se manejan en la capa de routing del proveedor
(Vercel domain settings → "Redirect to primary"), no en el código de
la app. Si el usuario decide preservar el dominio viejo y redirigir,
lo configura en Vercel; el código no necesita cambios. Si decide
soltar el dominio viejo, también está bien.

## Archivos a modificar

| Archivo                              | Cambio                                                                        | Cubre                |
|--------------------------------------|--------------------------------------------------------------------------------|----------------------|
| `src/lib/site-config.ts`             | Cambiar `name`, agregar `founderName`, agregar `founderName` al type           | R1, R2, R3, R4       |
| `src/lib/seo.ts`                     | `DEFAULT_OG_IMAGE.alt`, **actualizar `SITE_URL` a `"https://olivervisuals.com.ar"`**, eliminar `buildPersonJsonLd` + `PersonJsonLd`, agregar `buildOrganizationJsonLd` + `OrganizationJsonLd`, `buildVideoObjectJsonLd` deriva de `SITE_CONFIG.founderName` | R11, R12, R19, R20, R34 |
| `src/app/layout.tsx`                 | `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, template, `openGraph.siteName/title`, `twitter.title` | R5–R10               |
| `src/app/page.tsx`                   | `HOME_DESCRIPTION`, `openGraph.title`, `twitter.title`, JSON-LD: usar `buildOrganizationJsonLd` | R13–R18, R25, R26    |
| `src/app/work/page.tsx`              | `WORK_DESCRIPTION`, `openGraph.title`, `twitter.title`                          | R27, R28             |
| `src/app/about/page.tsx`             | `generateMetadata`: `title`, `openGraph.title`, `twitter.title`                | R29, R30             |
| `src/app/contact/page.tsx`           | `generateMetadata`: `title`, `openGraph.title`, `twitter.title`                | R31, R32             |
| `src/app/work/[slug]/page.tsx`       | Fallback de descripción usa `SITE_CONFIG.founderName`                          | R33                  |
| `tests/site-config.test.ts`          | Agregar aserción de `founderName`; actualizar test de "name no vacío" sigue OK | R1, R3               |
| `tests/layout-metadata.test.ts`      | Actualizar literales a `"Oliver Visuals"`                                      | R5, R6, R7           |
| `tests/home-metadata.test.tsx`       | Cambiar `@type: "Person"` → `"Organization"`, `name` → `"Oliver Visuals"`, agregar founder | R13–R18              |
| `tests/seo-helper.test.ts`           | Eliminar `describe("buildPersonJsonLd")`, agregar `describe("buildOrganizationJsonLd")`; actualizar `DEFAULT_OG_IMAGE.alt` | R11, R19             |
| `tests/site-header.test.tsx`         | Si algún literal "Luciano Oliver" estaba hardcoded → reemplazar; lo demás pasa por `SITE_CONFIG` | R21, R22             |
| `tests/site-footer.test.tsx`         | Pasa por `SITE_CONFIG.name` (no requiere cambio textual)                       | R23, R24             |
| `tests/work-metadata.test.ts`        | Actualizar literal de `description`                                            | R27, R28             |
| `tests/contact-page.test.tsx`        | Cambiar `"Contacto — Luciano Oliver"` → `"Contacto — Oliver Visuals"`          | R31                  |
| `tests/about-page.test.tsx`          | Cambiar el literal de `metadata.title` que contenía `"Luciano Oliver"` → `"Sobre Luciano Oliver"` (el sujeto sigue siendo la persona pero el formato cambia); preservar h1 y alt-text | R29, R30, R36 (preserva R40) |
| `tests/project-detail-page.test.tsx` | Preserva `"Lima 2026 — Narrativa de Luciano Oliver."` (fallback sintético sigue mencionando a la persona) | R33, R40             |
| `tests/layout-metadata.test.ts`      | Actualizar `metadataBase.href` literal: `"https://lucianoliver.com/"` → `"https://olivervisuals.com.ar/"` | R12, R12a, R42       |
| `tests/seo-helper.test.ts`           | Actualizar `expect(SITE_URL).toBe(...)`: `"https://lucianoliver.com"` → `"https://olivervisuals.com.ar"` | R12, R42             |
| `tests/sitemap.test.ts`              | Actualizar ~13 literales con prefijo `https://lucianoliver.com` (rutas estáticas + fixtures `detail-three` + `work-empty`) al nuevo dominio | R12, R42             |
| `tests/robots.test.ts`               | Actualizar `data.sitemap` (`.../sitemap.xml`) y `data.host` al nuevo dominio                       | R12, R42             |

## Archivos a NO modificar (regla dura)

- `content/projects/*.mdx` — fixtures de producción (R37).
- `content/about.mdx` — describe a la persona (R35).
- `tests/fixtures/content/about.mdx` y `about-empty-arrays.mdx` —
  fixtures: el `name` apunta a la persona (preserva R40).
- `tests/about-content.test.ts` — asertos sobre el frontmatter
  `name: "Luciano Oliver"` y `role` son sobre la persona (R40).
- `src/components/site-header/SiteHeader.tsx` — código no cambia; solo
  los datos que consume (`SITE_CONFIG.name`) cambian (R21, R22).
- `src/components/site-footer/SiteFooter.tsx` — idem.
- `src/app/icon.svg`, `public/og-default.png` — assets binarios (R38).
- `src/lib/site-config.ts` línea `email: "hello@lucianoliver.com"` —
  deuda explícita; el cambio de email se difiere a una feature futura
  (R12b, Decisión 18).
- `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx`
  (línea `metadataBase: new URL(SITE_URL)`) — derivan de `SITE_URL`
  sin literales; el cambio de dominio se propaga automáticamente al
  actualizar `SITE_URL` en `src/lib/seo.ts` (R12, R12a).
- `README.md` — la sección "Deploy" menciona "custom domain" de forma
  genérica sin nombrar `lucianoliver.com`. No requiere cambio (un
  `grep -n "lucianoliver" README.md` confirma 0 hits).
- `progress/lighthouse-results.json` — el script audita `localhost:3000`,
  no el dominio real, así que el archivo no se ve afectado por R12.
  Re-correrlo es opcional (R43).

## Firma nueva expuesta por `src/lib/seo.ts`

```ts
export type OrganizationJsonLd = { /* ver Decisión 2 */ };
export function buildOrganizationJsonLd(): OrganizationJsonLd;
```

## Firma eliminada

```ts
// ESTAS DEJAN DE EXISTIR (R20):
export type PersonJsonLd = { ... };
export function buildPersonJsonLd(): PersonJsonLd;
```

Cualquier import externo de `buildPersonJsonLd` provocará error de
typecheck (regression test gratis: el typecheck del build atrapa
referencias huérfanas). El único consumer hoy es `src/app/page.tsx`,
que se actualiza en la misma feature.

## Excepciones / Errores

No se introducen ni se eliminan excepciones nuevas. La validación Zod
de `content/about.mdx` sigue exigiendo `name: string` sin cambio.

## Trazabilidad de tests existentes (resumen)

| Test                                                                      | Estado tras la feature |
|---------------------------------------------------------------------------|------------------------|
| `tests/site-config.test.ts::"exports a non-empty name and role"`          | PASA sin cambio        |
| `tests/site-config.test.ts::(nuevo) "exports founderName 'Luciano Oliver'"`| AGREGADO (R3)          |
| `tests/layout-metadata.test.ts::"declares the title template"`            | ACTUALIZADO (R5, R6)   |
| `tests/layout-metadata.test.ts::"declares the global description"`        | ACTUALIZADO (R7)       |
| `tests/home-metadata.test.tsx::"injects a single Person JSON-LD ..."`     | REESCRITO → Organization + founder (R13–R18) |
| `tests/seo-helper.test.ts::"DEFAULT_OG_IMAGE matches the expected shape"` | ACTUALIZADO (R11)      |
| `tests/seo-helper.test.ts::describe("buildPersonJsonLd")`                 | ELIMINADO; reemplazado por `describe("buildOrganizationJsonLd")` (R19) |
| `tests/site-header.test.tsx::"reads identity strings from SITE_CONFIG"`   | PASA sin cambio (usa `SITE_CONFIG.name`) |
| `tests/site-footer.test.tsx::"renders the author name in the credit line"`| PASA sin cambio (usa `SITE_CONFIG.name`) |
| `tests/home-page.test.tsx::"renders the hero with 'Luciano Oliver' ..."`  | **REVISAR**: el `<h1>` ahora muestra `"Oliver Visuals"` porque viene de `SITE_CONFIG.name`. Actualizar literal de aserción y nombre del test. Ver T11 de tasks.md. |
| `tests/work-metadata.test.ts::"uses the work-specific description"`       | ACTUALIZADO (R28)      |
| `tests/contact-page.test.tsx::"generateMetadata returns title 'Contacto — Luciano Oliver' ..."` | ACTUALIZADO a `"Contacto — Oliver Visuals"` (R31) |
| `tests/about-page.test.tsx::"renders h1 with the author name"`            | PASA sin cambio (h1 = `"Luciano Oliver"`, persona) — preserva R40 |
| `tests/about-page.test.tsx::"renders the author photo with non-empty alt"`| PASA sin cambio (alt = `"Luciano Oliver, ..."`) — preserva R40 |
| `tests/about-page.test.tsx::"generateMetadata ... 'Sobre mí' and 'Luciano Oliver'"` | ACTUALIZADO: ahora aserta `"Sobre Luciano Oliver"` (R29, R30); el assertion `.toContain("Luciano Oliver")` sigue válido pero el `.toContain("Sobre mí")` cambia a `.toContain("Sobre Luciano Oliver")` (o se simplifica a verificar el literal completo) |
| `tests/about-content.test.ts::"returns name as a non-empty string"`       | PASA sin cambio (R35, R40) |
| `tests/project-detail-page.test.tsx::"...synthetic description fallback when summary starts with TODO"` | PASA sin cambio (string final idéntico, derivado de `SITE_CONFIG.founderName`) — R33, R40 |

Nota crítica: `tests/home-page.test.tsx::"renders the hero with 'Luciano Oliver' ..."` es el único test del componente de render (no metadata) cuyo literal "Luciano Oliver" se valida sobre el `<h1>` de home. Como `src/app/page.tsx` renderiza `{SITE_CONFIG.name}` en el `<h1>`, tras el cambio el `<h1>` muestra `"Oliver Visuals"`. El test debe actualizarse: literal del aserto y nombre del `it(...)`. Esto está en `tasks.md` como T11.

## Riesgos y mitigaciones

- **Riesgo**: olvidar un literal `"Luciano Oliver"` en algún componente o
  test que debería ser `"Oliver Visuals"`. **Mitigación**: el implementer
  ejecuta `grep -rn '"Luciano Oliver"' src/ tests/` al final y revisa
  caso por caso contra Decisión 16 antes de declarar `done`.
- **Riesgo**: olvidar un literal `"lucianoliver.com"` en algún test que
  debería ser `"olivervisuals.com.ar"`. **Mitigación**: el implementer
  ejecuta `grep -rn 'lucianoliver.com' src/ tests/` al final. El único
  hit aceptable post-feature es el de `SITE_CONFIG.email` y su test
  asociado (deuda explícita, R12b). Cualquier otro hit es un bug.
- **Riesgo**: romper Lighthouse SEO si el `<title>` del browser pierde
  identidad de marca. **Mitigación**: el template global garantiza que
  toda página tiene sufijo `" — Oliver Visuals"` (excepto home cuyo
  `title.default` ya lo incluye).
- **Riesgo**: el reviewer rechaza por cobertura insuficiente del JSON-LD
  Organization. **Mitigación**: R13–R18 son seis requirements granulares,
  cada uno con su assertion en `tests/home-metadata.test.tsx`.
- **Riesgo**: el nuevo dominio `olivervisuals.com.ar` no resuelve en
  Vercel al momento del deploy (DNS no apuntado). **Mitigación**: fuera
  del scope del repo. El usuario configura el custom domain en el
  dashboard de Vercel. Mientras el dominio no esté activo, el sitio
  responde por el `*.vercel.app` autogenerado; los metadata canónicos
  ya apuntan al nuevo dominio, listos para cuando el DNS se propague.
- **Riesgo**: enviar tráfico al dominio viejo y perder usuarios.
  **Mitigación**: redirect 301 `lucianoliver.com → olivervisuals.com.ar`
  configurado en Vercel (no en código). Decisión operativa del usuario;
  esta feature solo provee el código alineado al dominio nuevo.
