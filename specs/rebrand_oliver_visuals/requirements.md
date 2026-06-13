# Requirements — `rebrand_oliver_visuals`

> Rebrand del sitio a "Oliver Visuals" (marca/estudio) preservando a
> "Luciano Oliver" como la persona (founder) detrás del estudio. Toca
> `SITE_CONFIG`, metadata global, metadata por página, microcopy del
> header y footer, JSON-LD en home y tests existentes que asertan la
> identidad del sitio. **No** crea logo SVG (es scope de #16) ni iconos
> de tools (es scope de #17). **Sí** cambia el dominio canónico
> (`SITE_URL`) a `https://olivervisuals.com.ar`; **no** cambia el email
> de contacto (`SITE_CONFIG.email` queda como `hello@lucianoliver.com`
> — ver R12b).

## Convención léxica (aplica a todos los requirements)

- **"Marca"** = `"Oliver Visuals"`. Aparece en: `SITE_CONFIG.name`,
  metadata global (`title.default`, `title.template`, `description`,
  `openGraph.siteName`, `openGraph.title`, `twitter.title`),
  metadata por página de `/`, `/work`, `/about`, `/contact`,
  `<SiteHeader>` (texto y aria-label), `<SiteFooter>` (copyright),
  JSON-LD `Organization` en home, alt-text del OG image por defecto.
- **"Persona"** = `"Luciano Oliver"`. Aparece en: nuevo campo
  `SITE_CONFIG.founderName`, fallback sintético de descripciones de
  `/work/[slug]`, descripción global y de `/work` (cuando ya
  mencionaban a la persona como sujeto del portfolio), `content/about.mdx`
  frontmatter (`name`, `photoAlt`), render de `/about` (h1, alt-text de
  la foto, descripción de generateMetadata), JSON-LD `Person` nested
  dentro del `Organization` como `founder`.

---

## R1
El sistema DEBE exportar `SITE_CONFIG.name` con el valor literal
`"Oliver Visuals"` en `src/lib/site-config.ts`.

## R2
El sistema DEBE exportar `SITE_CONFIG.role` con el valor literal
`"Diseñador Multimedia y Editor"` en `src/lib/site-config.ts` (sin cambio
respecto al estado previo).

## R3
El sistema DEBE exportar un nuevo campo `SITE_CONFIG.founderName` con el
valor literal `"Luciano Oliver"` en `src/lib/site-config.ts`.

## R4
El sistema DEBE declarar el tipo `SiteConfig` con la propiedad
`founderName: string` (readonly) en `src/lib/site-config.ts`.

## R5
El sistema DEBE exportar `metadata.title.default` con el valor literal
`"Oliver Visuals — Diseñador Multimedia y Editor"` en
`src/app/layout.tsx`.

## R6
El sistema DEBE exportar `metadata.title.template` con el valor literal
`"%s — Oliver Visuals"` en `src/app/layout.tsx`.

## R7
El sistema DEBE exportar `metadata.description` con el valor literal
`"Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`
en `src/app/layout.tsx`.

## R8
El sistema DEBE exportar `metadata.openGraph.siteName` con el valor
literal `"Oliver Visuals"` en `src/app/layout.tsx`.

## R9
El sistema DEBE exportar `metadata.openGraph.title` con el mismo valor
que `metadata.title.default` (es decir,
`"Oliver Visuals — Diseñador Multimedia y Editor"`) en
`src/app/layout.tsx`.

## R10
El sistema DEBE exportar `metadata.twitter.title` con el mismo valor que
`metadata.title.default` (es decir,
`"Oliver Visuals — Diseñador Multimedia y Editor"`) en
`src/app/layout.tsx`.

## R11
El sistema DEBE exportar `DEFAULT_OG_IMAGE.alt` con el valor literal
`"Oliver Visuals — Diseñador Multimedia y Editor"` en `src/lib/seo.ts`.

## R12
El sistema DEBE actualizar la constante exportada `SITE_URL` en
`src/lib/seo.ts` al valor literal `"https://olivervisuals.com.ar"`
(sin trailing slash). Es el único cambio textual necesario para
propagar el nuevo dominio a `metadataBase`, `sitemap.ts`, `robots.ts`
y `buildOrganizationJsonLd()` (todos los consumidores derivan de
`SITE_URL`, no usan literales).

## R12a
CUANDO Next compone `metadata.metadataBase` en `src/app/layout.tsx`
(`new URL(SITE_URL)`), el valor en runtime DEBE ser una `URL` cuya
propiedad `.href` sea exactamente `"https://olivervisuals.com.ar/"`
(con trailing slash, como agrega `URL`). `src/app/layout.tsx` NO
DEBE cambiar su línea `metadataBase: new URL(SITE_URL)` — el cambio
de dominio se hereda automáticamente desde R12.

## R12b
El sistema NO DEBE modificar `SITE_CONFIG.email` en esta feature.
El campo conserva su valor actual (`"hello@lucianoliver.com"`). El
cambio del email a un dominio nuevo (p. ej.
`hello@olivervisuals.com.ar`) requiere coordinación con la
configuración real de Mailbox/forwarding y queda fuera del scope de
esta feature; se difiere a una feature futura (`email_domain_migration`,
acoplada al setup del mailbox real).

## R13
CUANDO se renderiza la página `/`, el sistema DEBE emitir un único
elemento `<script type="application/ld+json">` cuyo JSON parseado
tenga `"@type": "Organization"` y `"name": "Oliver Visuals"`.

## R14
CUANDO se renderiza la página `/`, el JSON-LD `Organization` DEBE incluir
`"url": SITE_URL` (es decir, `"https://olivervisuals.com.ar"` tras R12).

## R15
CUANDO se renderiza la página `/`, el JSON-LD `Organization` DEBE incluir
`"sameAs"` con el array exacto
`[SITE_CONFIG.social.instagram.url, SITE_CONFIG.social.vimeo.url, SITE_CONFIG.social.linkedin.url]`,
en ese orden.

## R16
CUANDO se renderiza la página `/`, el JSON-LD `Organization` DEBE incluir
una propiedad `"founder"` cuyo valor sea un objeto con `"@type": "Person"`
y `"name": "Luciano Oliver"` (derivado de `SITE_CONFIG.founderName`).

## R17
CUANDO se renderiza la página `/`, el `founder` del JSON-LD `Organization`
DEBE incluir `"jobTitle": SITE_CONFIG.role` (es decir,
`"Diseñador Multimedia y Editor"`).

## R18
CUANDO se renderiza la página `/`, el `founder` del JSON-LD `Organization`
DEBE incluir `"email": "mailto:" + SITE_CONFIG.email`.

## R19
El sistema DEBE exponer una función pura `buildOrganizationJsonLd()` en
`src/lib/seo.ts` que devuelva el objeto descrito por R13–R18, derivando
todos los campos de `SITE_CONFIG` y `SITE_URL` (sin literales hardcoded
en su cuerpo más allá de los `@context`/`@type` constantes).

## R20
SI se importa `buildPersonJsonLd` desde `@/lib/seo` ENTONCES el sistema
DEBE provocar un error de typecheck (el símbolo NO DEBE existir tras la
feature). El reemplazo es `buildOrganizationJsonLd`.

## R21
CUANDO se renderiza `<SiteHeader>`, el sistema DEBE exponer un `<Link>`
hacia `/` cuyo texto visible sea exactamente `"Oliver Visuals"` (derivado
de `SITE_CONFIG.name`).

## R22
CUANDO se renderiza `<SiteHeader>`, el `<Link>` hacia `/` DEBE tener un
`aria-label` que contenga exactamente la subcadena `"Oliver Visuals"`.

## R23
CUANDO se renderiza `<SiteFooter>`, el sistema DEBE incluir en la línea
de copyright el texto exacto `"Oliver Visuals"` (derivado de
`SITE_CONFIG.name`).

## R24
CUANDO se renderiza `<SiteFooter>`, el sistema DEBE preservar el rol
visible `"Diseñador Multimedia y Editor"` (derivado de `SITE_CONFIG.role`).

## R25
El sistema DEBE exportar la `metadata` de `src/app/page.tsx` (home) con
`openGraph.title` y `twitter.title` igual a `"Inicio — Oliver Visuals"`.

## R26
El sistema DEBE exportar la `metadata` de `src/app/page.tsx` (home) con
`description` igual a
`"Portfolio de Oliver Visuals (Luciano Oliver) — diseñador multimedia y editor. Publicidad, videoclips, narrativa y motion graphics."`.

## R27
El sistema DEBE exportar la `metadata` de `src/app/work/page.tsx` con
`openGraph.title` y `twitter.title` iguales a `"Trabajo — Oliver Visuals"`.

## R28
El sistema DEBE exportar la `metadata` de `src/app/work/page.tsx` con
`description` igual a
`"Trabajos seleccionados de Oliver Visuals (Luciano Oliver): publicidad, videoclips, narrativa y motion graphics."`.

## R29
CUANDO `generateMetadata` se ejecuta en `src/app/about/page.tsx`, el
sistema DEBE devolver `openGraph.title` y `twitter.title` iguales a
`"Sobre Luciano Oliver — Oliver Visuals"`.

## R30
CUANDO `generateMetadata` se ejecuta en `src/app/about/page.tsx`, el
sistema DEBE devolver `title` igual a `"Sobre Luciano Oliver"` (sin
sufijo de marca; el sufijo lo agrega el template global vía R6).

## R31
CUANDO `generateMetadata` se ejecuta en `src/app/contact/page.tsx`, el
sistema DEBE devolver `title` igual a `"Contacto — Oliver Visuals"`.

## R32
CUANDO `generateMetadata` se ejecuta en `src/app/contact/page.tsx`, el
sistema DEBE devolver `openGraph.title` y `twitter.title` iguales a
`"Contacto — Oliver Visuals"`.

## R33
CUANDO `generateMetadata` se ejecuta en `src/app/work/[slug]/page.tsx`
con un proyecto cuyo `summary` empieza con `"todo"` (case-insensitive),
el sistema DEBE construir el fallback de descripción derivando el sujeto
del portfolio desde `SITE_CONFIG.founderName`. El literal resultante
DEBE ser exactamente
`` `${project.title} — ${CATEGORY_LABELS_ES[project.category]} de ${SITE_CONFIG.founderName}.` ``
(es decir, `"... de Luciano Oliver."`, sin cambios respecto al string
final, pero derivado de `SITE_CONFIG` y no hardcoded).

## R34
CUANDO `buildVideoObjectJsonLd(project)` se ejecuta en `src/lib/seo.ts`
para un proyecto cuyo `summary` empieza con `"todo"`, el sistema DEBE
construir el `description` derivando el sujeto desde
`SITE_CONFIG.founderName` (literal resultante:
`"... de Luciano Oliver."`).

## R35
El sistema DEBE preservar el contenido de `content/about.mdx` con
`name: "Luciano Oliver"` y `photoAlt: "Luciano Oliver, diseñador multimedia y editor"`
sin modificación. La página `/about` describe a la persona.

## R36
CUANDO se renderiza `/about`, el `<h1>` DEBE contener exactamente
`"Luciano Oliver"` (derivado del frontmatter `name`, sin cambio respecto
al estado previo).

## R37
El sistema NO DEBE modificar el contenido de `content/projects/*.mdx`
(los 4 archivos de producción).

## R38
El sistema NO DEBE crear ni modificar archivos en
`public/about/icons/`, `public/og-default.png` (el binario), ni
`src/app/icon.svg`. Esos cambios son scope de #16/#17/futuro branding.

## R39
SI un test existente asertaba el literal `"Luciano Oliver"` como
**marca/sitio** (metadata global, header brand text, footer copyright,
home JSON-LD `name`, OG image alt, contact `<title>`) ENTONCES el test
DEBE actualizarse para asertar `"Oliver Visuals"`.

## R40
SI un test existente asertaba el literal `"Luciano Oliver"` como
**persona** (h1 de `/about`, alt-text de la foto de `/about`,
frontmatter `name` de `content/about.mdx`, fallback sintético de
`/work/[slug]` que dice `"de Luciano Oliver."`) ENTONCES el test DEBE
preservar la aserción (sin cambio).

## R42
SI un test existente asertaba el literal de dominio
`"https://lucianoliver.com"` (o variantes con path), o el literal
`"https://lucianoliver.com/"` (con trailing slash, como produce
`new URL(...).href`) ENTONCES el test DEBE actualizarse al nuevo
dominio `"https://olivervisuals.com.ar"` (o
`"https://olivervisuals.com.ar/"` según corresponda). La lista
mínima exhaustiva de archivos a actualizar es:

- `tests/layout-metadata.test.ts` — assertion
  `metadata.metadataBase?.href === "https://lucianoliver.com/"` →
  cambia a `"https://olivervisuals.com.ar/"`.
- `tests/seo-helper.test.ts` — assertion `expect(SITE_URL).toBe("https://lucianoliver.com")` →
  cambia a `"https://olivervisuals.com.ar"`. La aserción
  `SITE_URL.endsWith("/") === false` queda igual.
- `tests/sitemap.test.ts` — todas las URLs literales con prefijo
  `https://lucianoliver.com` (4 estáticas + N proyectos en dos
  describe blocks distintos: `detail-three` y `work-empty`) →
  cambian al nuevo dominio. Total ≈ 13 literales.
- `tests/robots.test.ts` — `expect(data.sitemap).toBe("https://lucianoliver.com/sitemap.xml")` →
  `"https://olivervisuals.com.ar/sitemap.xml"`; y
  `expect(data.host).toBe("https://lucianoliver.com")` →
  `"https://olivervisuals.com.ar"`.

La aserción de cobertura es: tras la feature,
`grep -rn "lucianoliver.com" tests/ src/` DEBE devolver **solo** los
hits del campo `SITE_CONFIG.email` y test asociado, no más (ver R12b).

## R43
TRAS aplicar la feature, conviene re-correr
`node scripts/lighthouse-audit.mjs` contra el build local
(`npm run build && npm start`) para confirmar que los thresholds
del proyecto (Performance ≥ 90 local, A11y/BP/SEO ≥ 95) siguen
cumpliéndose. Este paso es **opcional** dentro del scope de esta
feature porque el script audita `localhost:3000` (no el dominio
real), por lo que el cambio de dominio NO debería afectar los
scores. Si los scores caen, NO se bloquea esta feature; se abre una
feature de optimización separada. `progress/lighthouse-results.json`
puede regenerarse o quedar como está.

## R41
CUANDO termina la implementación, el sistema DEBE pasar `./init.sh`
(typecheck, lint, build, todos los tests verdes) sin warnings nuevos.
