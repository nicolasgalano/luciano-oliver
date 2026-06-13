# Design — about_page

Feature id: 10

---

## 1. Estructura de `content/about.mdx`

### Frontmatter schema propuesto

```yaml
---
name: "Luciano Oliver"
role: "Diseñador Multimedia y Editor"
photo: "/about/luciano-oliver.jpg"
photoAlt: "Luciano Oliver, diseñador multimedia y editor"
summary: "Descripción de una línea para SEO/OG (max 160 caracteres)."
tools:
  - name: "After Effects"
    icon: "/about/icons/after-effects.svg"   # opcional
  - name: "Premiere Pro"
    icon: "/about/icons/premiere.svg"
  - name: "DaVinci Resolve"
    icon: "/about/icons/davinci.svg"
  - name: "Cinema 4D"
    icon: "/about/icons/cinema4d.svg"
  - name: "Moho"
  - name: "Audition"
clients:
  - "Canal+Argentina"
  - "MTV Latino"
  - "Universal Music"
  - "Warner Bros."
---

Párrafo de bio (texto plano, no MDX rico).

Segundo párrafo separado por línea en blanco.
```

Campos del frontmatter:

| Campo      | Tipo                         | Requerido | Notas                                          |
|------------|------------------------------|-----------|------------------------------------------------|
| `name`     | `string` (min 1)             | si        | Nombre completo visible                        |
| `role`     | `string` (min 1)             | si        | Rol visible bajo el nombre                     |
| `photo`    | `string` (ruta `/public/`)   | si        | Path que acepta rutas `/` o URLs absolutas     |
| `photoAlt` | `string` (min 1)             | si        | Alt descriptivo de la foto                     |
| `summary`  | `string` (min 1, max 160)    | si        | Para SEO/OG                                    |
| `tools`    | `Array<ToolItem>`            | si        | Puede ser array vacío; oculta sección si vacío |
| `clients`  | `Array<string>`              | si        | Puede ser array vacío; oculta sección si vacío |

Tipo auxiliar:

```ts
type ToolItem = { name: string; icon?: string };
```

El body (después del frontmatter) es texto plano. Párrafos separados por
`\n\n`. El loader lo devuelve como string; la página lo parte y renderiza `<p>`.

---

## 2. Schema Zod — `AboutFrontmatterSchema`

Nuevo export en `src/lib/content-schema.ts`:

```ts
export const ToolItemSchema = z.object({
  name: z.string().min(1),
  icon: z.string().optional(),
});

export const AboutFrontmatterSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  photo: z.string().min(1).regex(THUMBNAIL_PATTERN, {
    message: "photo must be an absolute URL or a /public path",
  }),
  photoAlt: z.string().min(1),
  summary: z.string().min(1).max(160),
  tools: z.array(ToolItemSchema),
  clients: z.array(z.string()),
});

export type AboutFrontmatter = z.infer<typeof AboutFrontmatterSchema>;
export type ToolItem = z.infer<typeof ToolItemSchema>;
```

Reutiliza `THUMBNAIL_PATTERN` ya definida en el archivo.

---

## 3. Loader — `getAboutContent()` en `src/lib/content.ts`

Nueva función exportada:

```ts
export type AboutContent = AboutFrontmatter & { body: string };

export function getAboutContent(): AboutContent
```

- Lee `content/about.mdx` via `readFileSync` (igual que `loadProjects()`).
- Usa `matter()` de `gray-matter` para separar frontmatter y body.
- Valida con `AboutFrontmatterSchema.safeParse()`. Si falla, lanza Error con
  archivo y campos afectados (mismo patrón que `loadProjects()`).
- Si el archivo no existe, deja que el error de `readFileSync` burbujee; el
  mensaje incluirá el path (`ENOENT`).
- NO cachea: la función se llama una vez en build (SSG), sin overhead.
- Ruta del archivo resuelta con `path.join(process.cwd(), "content", "about.mdx")`.
  Overrideable por `process.env.LUCIANO_ABOUT_FILE` para tests.

---

## 4. Página — `src/app/about/page.tsx`

Server Component (sin `"use client"`).

```ts
// Firma aproximada
export async function generateMetadata(): Promise<Metadata>
export default function AboutPage(): JSX.Element
```

Estructura interna de `AboutPage`:

```
<main id="main-content">
  <Container>
    <Stack gap="16">
      <!-- Sección hero: foto + bio -->
      <section aria-label="Sobre mí">
        <Stack direction="row" gap="10" align="start">
          <Image ... />          <!-- foto -->
          <Stack gap="6">
            <hgroup>
              <h1>{name}</h1>
              <p>{role}</p>
            </hgroup>
            {bio paragraphs}
          </Stack>
        </Stack>
      </section>

      <!-- Sección herramientas (condicional) -->
      {tools.length > 0 && (
        <section aria-label="Herramientas">
          <h2>Herramientas</h2>
          <ToolsGrid tools={tools} />
        </section>
      )}

      <!-- Sección clientes (condicional) -->
      {clients.length > 0 && (
        <section aria-label="Clientes">
          <h2>Clientes</h2>
          <ClientsList clients={clients} />
        </section>
      )}
    </Stack>
  </Container>
</main>
```

En mobile la sección hero pasa a `direction="column"` (foto arriba, bio abajo)
con breakpoint `md:` via className override en el Stack.

---

## 5. Componentes nuevos

### `src/components/about/ToolsGrid.tsx`

```ts
type ToolsGridProps = { tools: ToolItem[] };
export function ToolsGrid({ tools }: ToolsGridProps): JSX.Element
```

- Server Component.
- Grid CSS: 2 columnas en mobile, 3 en `sm:`, 4 en `md:`.
- Cada ítem: `<article>` con icono (`<img alt="">` si existe) + nombre.
- Sin `"use client"`.

### `src/components/about/ClientsList.tsx`

```ts
type ClientsListProps = { clients: string[] };
export function ClientsList({ clients }: ClientsListProps): JSX.Element
```

- Server Component.
- Renderiza `<ul>` con un `<li>` por cliente.
- Texto plano (sin logos de imagen): decisión documentada en §7.
- Layout: lista en 2 columnas con `columns-2 sm:columns-3` o grid.

---

## 6. Microcopy en español (voseo rioplatense)

| Elemento                          | Texto                                          |
|-----------------------------------|------------------------------------------------|
| Heading sección foto+bio          | "Sobre mí" (aria-label de `<section>`)         |
| Heading sección herramientas      | "Herramientas"                                 |
| aria-label sección herramientas   | "Herramientas"                                 |
| Heading sección clientes          | "Clientes"                                     |
| aria-label sección clientes       | "Clientes"                                     |
| `<title>` de la página            | `"Sobre mí — Luciano Oliver"` (via `name` del frontmatter + site name) |
| Alt de la foto                    | Proviene de `photoAlt` en el frontmatter (editable) |

---

## 7. Decisión: logos de clientes — texto vs. imagen

**Decisión: texto plano.**

Justificación: los logos de cada cliente requieren assets de imagen con
permiso de uso, versiones dark/light y tamaños optimizados. Gestionar eso
correctamente escapa al alcance de esta feature y puede resultar en
problemas legales o visuales. Una lista de nombres tipografiada es
suficiente para un portfolio y se mantiene sin dependencias de assets.

Si en el futuro se desea agregar logos, se hace como feature separada
(nueva entrada en `feature_list.json`) una vez que los assets estén
disponibles.

---

## 8. Decisión: MDX rico vs. texto plano para la bio

**Decisión: texto plano con párrafos separados por `\n\n`.**

Ver sección inicial de `requirements.md`. No se instala ninguna nueva
dependencia en esta feature. El loader parte el body por `\n\n` y la página
mapea cada bloque a `<p>`.

**Alternativa descartada:** instalar `next-mdx-remote` para soportar
headings, listas y links dentro de la bio.

Razón del descarte: (a) La bio de un portfolio personal raramente necesita
formato estructurado; (b) `next-mdx-remote` añade complejidad de bundle y
requiere cambios en el loader general de proyectos para ser consistente;
(c) cambiar la estrategia de rendering de MDX para toda la aplicación es
una decisión de mayor alcance que debe tomarse coordinadamente, no dentro de
esta feature.

---

## 9. Archivos a crear / modificar

| Operación  | Archivo                                          | Motivo                                     |
|------------|--------------------------------------------------|--------------------------------------------|
| Crear      | `content/about.mdx`                              | Contenido de la página About               |
| Modificar  | `src/lib/content-schema.ts`                      | Agregar `AboutFrontmatterSchema`, `ToolItemSchema` |
| Modificar  | `src/lib/content.ts`                             | Agregar `getAboutContent()`, `AboutContent` type |
| Crear      | `src/app/about/page.tsx`                         | Página `/about`                            |
| Crear      | `src/components/about/ToolsGrid.tsx`             | Grid de herramientas                       |
| Crear      | `src/components/about/ClientsList.tsx`           | Lista de clientes                          |
| Crear      | `tests/fixtures/content/about.mdx`               | Fixture para tests                         |
| Crear      | `tests/about-page.test.tsx`                      | Tests de la página                         |
| Crear      | `tests/about-content.test.ts`                    | Tests del loader                           |

No se modifica `src/app/layout.tsx` (ya incluye header + footer globalmente).
No se agregan dependencias npm nuevas.
