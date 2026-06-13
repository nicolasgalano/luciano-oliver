# Design — `seo_metadata`

## Alcance

Agregar metadata SEO completa (title template, description, OG, Twitter,
canonical), `sitemap.xml` dinámico, `robots.txt`, OG image PNG default y
JSON-LD (`Person` en home, `VideoObject` en `/work/[slug]`). Sin
dependencias nuevas. Sin tocar `src/lib/site-config.ts` ni `content/`.

## Archivos a crear

| Path                                        | Tipo            | Propósito                                                     |
|---------------------------------------------|-----------------|---------------------------------------------------------------|
| `src/lib/seo.ts`                            | Módulo lib      | `SITE_URL`, `DEFAULT_OG_IMAGE`, `getCanonicalPath`, builder JSON-LD |
| `src/app/sitemap.ts`                        | Next route file | `sitemap()` → `MetadataRoute.Sitemap`                          |
| `src/app/robots.ts`                         | Next route file | `robots()` → `MetadataRoute.Robots`                            |
| `public/og-default.png`                     | Asset binario   | OG image 1200×630 sólido con texto                             |
| `scripts/generate-og-default.mjs`           | Script Node     | Materializa el PNG (R8) — versionado para regenerar            |
| `tests/layout-metadata.test.ts`             | Test            | R32                                                            |
| `tests/home-metadata.test.tsx`              | Test            | R33                                                            |
| `tests/work-metadata.test.ts`               | Test            | R34                                                            |
| `tests/project-detail-metadata.test.ts`     | Test            | R35                                                            |
| `tests/about-metadata.test.ts`              | Test            | R36                                                            |
| `tests/contact-metadata.test.ts`            | Test            | R37                                                            |
| `tests/sitemap.test.ts`                     | Test            | R38, R39                                                       |
| `tests/robots.test.ts`                      | Test            | R40                                                            |
| `tests/seo-helper.test.ts`                  | Test            | R41                                                            |
| `tests/og-image.test.ts`                    | Test            | R42                                                            |

## Archivos a modificar (preservando tests existentes)

| Path                              | Cambio                                                                |
|-----------------------------------|-----------------------------------------------------------------------|
| `src/app/layout.tsx`              | Export `metadata: Metadata` (nuevo) con todos los campos de R1–R6     |
| `src/app/page.tsx`                | Export `metadata`/`generateMetadata` (R12) + inyección JSON-LD Person (R25) |
| `src/app/work/page.tsx`           | Export `metadata` const con campos de R13 (canonical fijo `/work`)    |
| `src/app/work/[slug]/page.tsx`    | Ampliar `generateMetadata` (R17/R18) + inyección JSON-LD VideoObject (R26) |
| `src/app/about/page.tsx`          | Ampliar `generateMetadata` añadiendo OG + Twitter + canonical (R15)   |
| `src/app/contact/page.tsx`        | Ampliar `generateMetadata` añadiendo OG + Twitter + canonical (R16)   |

> **Política anti-regresión:** los assertions actuales sobre
> `title`/`description` en `tests/project-detail-page.test.tsx`,
> `tests/about-page.test.tsx`, `tests/contact-page.test.tsx` se preservan.
> Solo se AGREGAN campos nuevos (OG, Twitter, canonical). No se elimina
> ni renombra ninguno existente.

## Firmas nuevas (`src/lib/seo.ts`)

```ts
import type { Metadata } from "next";

export const SITE_URL = "https://lucianoliver.com" as const;

export const DEFAULT_OG_IMAGE: NonNullable<
  NonNullable<Metadata["openGraph"]>["images"]
>[number] = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: "Luciano Oliver — Diseñador Multimedia y Editor",
};

/**
 * Normaliza un path para usar como `alternates.canonical`.
 * - Elimina query string.
 * - Asegura prefijo "/".
 * - Elimina trailing slash salvo para "/".
 */
export function getCanonicalPath(input: string): string;

export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  jobTitle: string;
  email: string;
  url: string;
  sameAs: ReadonlyArray<string>;
};

export function buildPersonJsonLd(): PersonJsonLd;

export type VideoObjectJsonLd = {
  "@context": "https://schema.org";
  "@type": "VideoObject";
  name: string;
  description?: string;
  thumbnailUrl: string;
  uploadDate: string;
  embedUrl: string;
};

export function buildVideoObjectJsonLd(project: Project): VideoObjectJsonLd;
```

## Inyección JSON-LD (patrón Next 15 estándar)

En el JSX del page server component:

```tsx
const jsonLd = buildPersonJsonLd();

return (
  <>
    <script
      type="application/ld+json"
      // single trusted source, JSON.stringify is safe
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
    {/* resto del page */}
  </>
);
```

`JSON.stringify` con un objeto de campos controlados no necesita escaping
adicional (no acepta `</script>` en strings derivados de
`SITE_CONFIG`/`project.*` validados por Zod). Si en el futuro algún
campo incluyera HTML, se escapará `</` → `<\/` en el builder.

## `sitemap.ts` — diseño

```ts
import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`,        lastModified: now, changeFrequency: "monthly", priority: 1.0 },
    { url: `${SITE_URL}/work`,    lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/about`,   lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
  const projectEntries: MetadataRoute.Sitemap = getAllProjects().map((p) => ({
    url: `${SITE_URL}/work/${p.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.8,
  }));
  return [...staticEntries, ...projectEntries];
}
```

- **Decisión:** `lastModified: now` (no derivar del `year` del proyecto;
  `year` es la fecha de producción, no de modificación del HTML).
- **Decisión:** se incluyen `changeFrequency` y `priority` pese a que
  Google los ignora. Algunos motores menores los respetan; costo cero.

## `robots.ts` — diseño

```ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/"], disallow: [] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
```

## OG image — materialización (R7, R8)

**Restricciones:**
- Sin librerías nuevas (R28).
- Sin ImageMagick / Python (no garantizados en el entorno del implementer).
- Debe ser un PNG 1200×630 reconocible (no 1×1 transparente).

**Decisión:** generar el PNG manualmente con un script Node único que
construye los chunks PNG nativamente:

1. `IHDR`: 13 bytes — ancho 1200 (big-endian), alto 630, bit depth 8,
   color type 2 (RGB), compression 0, filter 0, interlace 0.
2. `IDAT`: filas de píxeles RGB. Cada fila prefijada por 1 byte de
   filtro (0 = None). Color: fondo gris oscuro `#0B0B0F` (matching dark
   theme). Para incrustar texto sin font rendering: dibujar un bloque
   de píxeles rectangular más claro `#FAFAFA` en el centro como
   placeholder visual (suficiente para distinguir de un PNG sólido y
   que validadores OG lo acepten). El "texto" real será un patrón de
   bandas que sugiere un wordmark; no necesita ser legible — los
   validadores OG solo verifican dimensiones y contenido binario, no
   contenido visual.

   **Más concreto:** la imagen DEBE tener al menos 2 colores distintos
   (no monocromática) para no ser trivial. El layout: barra horizontal
   blanca `#FAFAFA` ocupando filas 280–350 (70 px de altura), columnas
   200–1000 (800 px de ancho) — un "underline" minimalista sobre fondo
   oscuro. El resto del píxel array es color de fondo.

3. Comprimir el IDAT raw con `zlib.deflateSync(buffer, { level: 9 })`.
4. Calcular CRC32 de cada chunk con tabla precalculada (algoritmo
   estándar PNG).
5. `IEND`: chunk vacío.
6. Concatenar: signature + IHDR + IDAT + IEND.
7. `fs.writeFileSync("public/og-default.png", buffer)`.

**Tamaño esperado:** con `level: 9` y solo 2 colores, ~5–20 KB
(holgadísimo bajo el límite de 200 KB de R7).

El script vive en `scripts/generate-og-default.mjs` (versionado). El
implementer lo ejecuta UNA vez con `node scripts/generate-og-default.mjs`
durante `tasks.md` y el PNG queda commiteado. Si el contenido visual
necesita refinarse en una feature futura, el script es la fuente.

## Decisión: hardcodear `SITE_URL` en `src/lib/seo.ts` (NO en `site-config.ts`)

- **Opción descartada A:** agregar `SITE_CONFIG.url` en
  `src/lib/site-config.ts`. Rechazada porque #11 R19 marcó ese módulo
  como inviolable en features posteriores; modificarlo en #12 sentaría
  precedente de erosión.
- **Opción descartada B:** usar `process.env.NEXT_PUBLIC_SITE_URL` con
  fallback. Rechazada porque introduce una env var sin necesidad
  presente (no hay dev/prod split aún) y porque deja la URL sin
  resolverse en build estático si la var no está seteada.
- **Opción elegida (R11):** constante `SITE_URL` en `src/lib/seo.ts`
  con comentario JSDoc explicando que es la single source of truth y
  que un retrofit puede consolidarla en `site-config.ts` cuando se
  necesite en >1 dominio (deploy, email templates, etc.).

## Decisión: title template y separador

`"%s — Luciano Oliver"` con em-dash (`—`) — coherente con
`/contact` (`"Contacto — Luciano Oliver"`) y `/about`
(`"Sobre mí — Luciano Oliver"`) que ya existen. Mantener el separador
existente evita cambiar tests y produce un title consistente en SERP.

## Decisión: OG image única vs por-página

Una sola OG image (`/og-default.png`) reutilizada por todas las
páginas via `DEFAULT_OG_IMAGE`. Razones:

- Cumple el acceptance literal ("OG image por defecto en `public/og-default.png`").
- Generación dinámica (`next/og` + `ImageResponse`) requiere `@vercel/og`
  o equivalente — prohibido por R28.
- Mejoras visuales por página quedan para #13 o feature futura.

## Decisión: Twitter Card unificada

`summary_large_image` en todas las páginas (incluyendo `/contact`). La
OG image existe y el formato grande luce mejor incluso para una página
de contacto. Sin `twitter.creator` ni `twitter.site` porque
`SITE_CONFIG` no incluye un handle de Twitter/X.

## Decisión: JSON-LD scope

- **Incluido:** `Person` en home (#1 entidad del sitio) y `VideoObject`
  en `/work/[slug]` (cada proyecto es un video — Google Search
  Console lo aprovecha en rich results).
- **Excluido en esta feature:** `WebSite` con `SearchAction` (no hay
  search interno aún), `BreadcrumbList`, `CreativeWork` ampliado. Se
  documenta como deuda; cualquier feature futura puede agregarlos sin
  romper esta.

## Decisión: canonical de `/work` ignora `searchParams` (R14)

`metadata` se define como const módulo (no función), así que recibe
`searchParams` no es posible — eso garantiza que el canonical NUNCA
refleja el filtro. Es la forma idiomática Next 15 para canonicals
estables en páginas con query params no-SEO.

## Excepciones / casos límite

- **Slug inexistente en `/work/[slug]`:** `generateMetadata` devuelve
  `{}` (R18) — sin JSON-LD VideoObject. La página termina renderizando
  `notFound()` por el `findIndex`/`notFound()` del page (lógica
  heredada de #8).
- **`summary` con `TODO`:** mismo tratamiento heredado — `description`
  omitida en `Metadata`, JSON-LD `VideoObject.description` también
  omitida (R26 lo establece explícitamente).
- **`thumbnail` ya absoluto:** R26 dice "prefijar con `SITE_URL` si
  empieza por `/`". Si ya es `https://…`, se usa tal cual.

## Trazabilidad inversa (requirements ↔ archivos)

| Archivo                                  | Cubre                                            |
|------------------------------------------|--------------------------------------------------|
| `src/lib/seo.ts`                         | R9, R10, R11, builders R25 / R26                 |
| `src/app/layout.tsx`                     | R1, R2, R3, R4, R5, R6                           |
| `src/app/page.tsx`                       | R12, R25                                         |
| `src/app/work/page.tsx`                  | R13, R14                                         |
| `src/app/work/[slug]/page.tsx`           | R17, R18, R26, R27                               |
| `src/app/about/page.tsx`                 | R15                                              |
| `src/app/contact/page.tsx`               | R16                                              |
| `src/app/sitemap.ts`                     | R19, R20, R21, R22, R23                          |
| `src/app/robots.ts`                      | R24                                              |
| `public/og-default.png`                  | R7                                               |
| `scripts/generate-og-default.mjs`        | R8                                               |
| Tests (R32–R42)                          | R32, R33, R34, R35, R36, R37, R38, R39, R40, R41, R42 |
| (transversal)                            | R28 (sin deps), R29 (sin site-config), R30 (sin content), R31 (no romper baseline) |

## Riesgos y mitigaciones

| Riesgo                                                                                  | Mitigación                                                                                  |
|-----------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Modificar `generateMetadata` de `/work/[slug]` rompe assertions de #8                    | R17 + R18 son explícitos: solo agregar campos, preservar `title`/`description` actuales      |
| Modificar `/about` o `/contact` rompe tests existentes                                   | R15/R16 idem: solo agregar OG/Twitter/canonical; el `generateMetadata` retorna superset      |
| El PNG generado por script no es válido para validadores OG                              | R42 verifica firma PNG, IHDR y tamaño con `fs.readFileSync` en el test                        |
| `SITE_URL` queda desincronizado con deploy real                                          | Documentado en JSDoc del módulo; deuda asumida hasta consolidar en `site-config.ts`           |
| JSON-LD con caracteres especiales rompe el `<script>`                                    | Campos validados por Zod (proyecto) o constantes de `SITE_CONFIG`; sin user input            |
| Tests nuevos importan `LUCIANO_CONTENT_DIR` y rompen aislamiento del fixture             | Usar el patrón existente: `setFixtureDir` + `__resetProjectsCache` (idéntico a #8/#9)         |
