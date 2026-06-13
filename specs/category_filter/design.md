# category_filter — Design

> Decisiones técnicas y visuales del filtro por categoría en `/work`.
> **Compone sobre** los componentes ya construidos: `<ProjectsGrid>` y
> `<ProjectCard>` (#6/#7), `<Container>` (#2), `getAllProjects()` y el
> mapeo `CATEGORY_LABELS_ES` (#3). Esta feature **no** introduce
> tokens, **no** agrega dependencias, **no** toca `next.config.ts` y
> **no** modifica `<ProjectCard>` ni el schema de contenido. El único
> componente preexistente que se modifica es `<ProjectsGrid>`, y solo
> de manera aditiva (props opcionales nuevas).
>
> La intención del diseño parte del dominio: **`/work` es la "pared"
> del portfolio (catálogo, no editorial)**, y el filtro por categoría
> es una herramienta de **escaneo**, no de "descubrimiento gamificado".
> Por eso los chips son discretos, server-rendered, sin animación,
> sin contadores ("Videoclip (2)"), y la URL es la fuente de verdad
> del estado para que el visitante pueda compartir un link a "los
> videoclips de Luciano" como si fuera una página propia.

---

## Filosofía de diseño (dominio → decisiones)

1. **URL como estado, no como detalle.** El parámetro `category` no
   es un setting de UI ("preferencia del usuario"); es **parte de
   la dirección del recurso** que se está mirando. `/work` y
   `/work?category=music-video` son, conceptualmente, dos vistas
   distintas del mismo catálogo. Eso justifica que el filtro se
   resuelva en el server (la URL determina el render) y que los
   chips sean `<a>` server-rendered, no `<button>` con `useState`.

2. **El enum manda, no el contenido actual.** Los 5 chips se
   derivan de `PROJECT_CATEGORIES` (+ "Todas"). Esto produce un
   tablero **estable**: el visitante no ve más o menos opciones
   según qué subió Luciano hoy. Si una categoría está vacía, el
   chip está, el click lleva al estado vacío específico, y se
   comunica honestamente "todavía no hay piezas en esta categoría"
   (mejor narrativa que "esta categoría no existe").

3. **El chip activo es contraste invertido, no acento.** El color
   `--color-accent` está reservado para los CTAs (botón "Próximo
   proyecto", underline del nav activo). Mezclar accent en los
   chips diluiría la jerarquía: el visitante dejaría de saber qué
   significa accent (¿"hacé click acá ahora" o "estás acá"?). Por
   eso el chip activo usa contraste **invertido** (texto sobre
   fondo claro contra el fondo oscuro del sitio): es una marca de
   estado, no una invitación.

4. **Sin animación entre filtros.** Cuando el visitante hace click
   en un chip, la página re-renderiza vía Next router; la grid
   "salta" instantáneamente. No hay fade in/out, no hay shimmer,
   no hay skeleton. Razones: (a) Server Component + Tailwind static
   significa cero JS extra para una animación que duraría 200ms,
   (b) el visitante de un portfolio escanea, no contempla
   transiciones, (c) animar requiere `"use client"` y rompe la
   regla R23.

5. **Sin contadores de proyectos por categoría.** No mostramos
   "Videoclip (2)" en el chip. Razones: (a) revela el inventario
   parcial del portfolio antes de hacer click, lo que es ruido
   cuando lo que importa es la pieza, no su cantidad, (b)
   reintroduce dependencia de los chips con el contenido actual
   (el orden o el tamaño de los chips cambiaría con cada proyecto
   nuevo), (c) si una categoría tiene 0 proyectos, el chip seguiría
   teniendo "(0)" lo cual contradice la idea de "el enum manda".
   Si en el futuro Luciano pide los counts, se abre una feature
   nueva.

6. **Estado vacío específico, no genérico.** Cuando el filtro está
   activo y no hay matches, el mensaje "No hay proyectos en esta
   categoría todavía." comunica con precisión que el catálogo
   global existe, pero la rebanada actual está vacía. Eso es
   distinto de "Todavía no hay proyectos publicados. Volvé pronto.",
   que se reserva para el caso global (0 proyectos en todo el
   sitio). La distinción es importante porque le da al visitante
   una acción clara: volver a "Todas" desde un click, no esperar a
   que Luciano suba algo nuevo.

---

## Alcance — archivos creados / modificados

```
src/
├── app/
│   └── work/
│       └── page.tsx                                  (MODIFICADO — añade searchParams, llama helpers)
├── components/
│   ├── category-filter/
│   │   └── CategoryFilter.tsx                        (NUEVO — Server Component)
│   └── projects-grid/
│       └── ProjectsGrid.tsx                          (MODIFICADO — añade props emptyMessage y filter, aditivo)
└── lib/
    └── category-filter.ts                            (NUEVO — helpers puros)

tests/
├── category-filter.test.ts                           (NUEVO — helpers)
├── category-filter-ui.test.tsx                       (NUEVO — render de <CategoryFilter>)
├── work-category-filter.test.tsx                     (NUEVO — integración /work con searchParams)
└── fixtures/
    └── content/
        └── projects/
            └── category-mixed/                       (NUEVO subset — 4 fixtures válidos)
                ├── mvi-2025-a.mdx                    (music-video)
                ├── mvi-2024-b.mdx                    (music-video)
                ├── cmm-2023-c.mdx                    (commercial)
                └── nar-2022-d.mdx                    (narrative)
```

**NO se modifican:**
- `content/projects/*.mdx` (los 4 fixtures de producción).
- `<ProjectCard>` (`src/components/project-card/ProjectCard.tsx`).
- `<VideoEmbed>` (`src/components/video-embed/`).
- `<ProjectDetail>` (`src/components/project-detail/`).
- `<Container>` (`src/components/Container.tsx`).
- `<Stack>` (`src/components/Stack.tsx`).
- `<SiteHeader>` y `<SiteFooter>`.
- `src/lib/content.ts` y `src/lib/content-schema.ts`.
- `src/lib/site-config.ts`.
- `src/styles/tokens.css` y `src/styles/globals.css`.
- `tailwind.config.ts`, `next.config.ts`, `package.json`.
- `tests/projects-grid.test.tsx` (debe seguir pasando como está).

**Dentro de scope:**
- Helper puro `resolveActiveCategory` y `filterProjectsByCategory`
  en `src/lib/category-filter.ts`.
- Componente `<CategoryFilter>` en
  `src/components/category-filter/CategoryFilter.tsx`.
- Cambio aditivo en `<ProjectsGrid>` (props `emptyMessage?` y
  `filter?`).
- Cambio en `/work/page.tsx` para consumir `searchParams` y
  orquestar el filtro.
- Fixture set `category-mixed/` y tres archivos de test.

**Fuera de scope (explícito):**
- Filtros combinables (`?category=a&tag=b`).
- Paginación.
- Búsqueda por texto.
- Sort selector ("ordenar por año / por título").
- Contadores en los chips ("Videoclip (2)").
- Animaciones de transición entre filtros.
- Persistencia en `localStorage` del último filtro elegido.
- Metadata SEO dinámica que refleje el filtro (eso queda para #12).

---

## Decisión 1 — Server-side vs client-side filtering

**Elegida: Opción A (server-side con `searchParams`).**

### Trade-offs evaluados

| Aspecto | A: Server + `searchParams` | B: Client + `useSearchParams` |
|---|---|---|
| **Render inicial con `?category=...`** | Cumple R22 naturalmente: el HTML del server ya viene filtrado. | Requiere `"use client"` + hidratación. El primer paint tiene los 4 proyectos, después se filtra. Flicker visible. |
| **Estaticidad de `/work`** | Pasa de `○` a `λ` (dinámica). | Se mantiene `○` (estática). |
| **JS shipping al cliente** | Cero JS extra (solo el bundle base de Next). | Bundle del Client Component + suscripción a `useSearchParams`. |
| **Compartir URL** | URL = estado, naturalmente shareable. | URL = estado, naturalmente shareable (en ambas). |
| **Alineación con el resto del proyecto** | Idéntica a `/work/[slug]` y al resto del sitio: server-first. | Introduce el primer Server Component que delega a un Client wrapper sin necesidad de interactividad real (no hay estado local, no hay drag, no hay form). |
| **Complejidad** | 1 lugar de resolución (`resolveActiveCategory`), 1 lugar de render (la página). | 2 lugares: el server hace SSR de un componente client que después lee `useSearchParams`. Más mental overhead. |
| **A11y del chip activo** | `aria-current="page"` (semántica correcta para "estás en esta vista"). | `aria-pressed="true"` (semántica de toggle, menos precisa). |
| **Bloqueo de la build estática** | `/work` deja de ser `○`. Aceptable: el costo de SSR es trivial (lee filesystem una vez, filtra in-memory). | Mantiene `/work` estática. |

### Decisión y justificación

Se elige **Opción A**. Razones:

1. **Cumplimiento natural de R22** ("render inicial con HTML ya
   filtrado"). El criterio de acceptance "cargar la página con
   `?category=music-video` aplica el filtro al render inicial" se
   satisface sin trucos: el server lee el param, filtra, envía HTML.
   Opción B introduce un flicker (todos los proyectos en el primer
   paint, después la lista filtrada) que técnicamente cumple
   "aplica el filtro" pero rompe la experiencia.

2. **Coherencia arquitectónica.** Todo el resto del sitio es
   server-first (no hay un solo Client Component que no esté
   justificado por interactividad real — `SiteNav` por el mobile
   menu, `error.tsx` por `reset()`, `VideoEmbed` solo si decide
   leer `prefers-reduced-motion`). Introducir un Client Component
   en `/work` para un filtro que no necesita estado local es ir
   contra la regla de `docs/architecture.md` §1: "Server Components
   por defecto. Solo se añade `'use client'` cuando hay estado,
   eventos o APIs de browser". Los chips son `<a>` con `href`; no
   hay estado, no hay eventos, no hay API de browser.

3. **El costo de perder estaticidad es marginal.** `/work` lee 4–20
   proyectos de filesystem (ya cacheado por `getAllProjects()` con
   `cache: Project[] | null`), filtra in-memory y renderiza. En
   Vercel/Node 20 esto es < 10ms por request. El visitante no nota
   diferencia. La ganancia de estaticidad no compensa la complejidad
   de B.

4. **El detalle `/work/[slug]` sigue estático.** Esta feature no
   afecta `generateStaticParams` ni `/work/[slug]/page.tsx`. Los
   4 slugs de producción siguen prerendered en build.

### Opción C descartada (force-static + unstable_noStore)

No se usa `dynamic = "force-static"` combinado con `unstable_noStore`
o trucos similares. Razones: (a) complica la mental model (la página
"parece" estática en code pero se re-evalúa por request), (b) el
output de `next build` se vuelve confuso para alguien que audite la
build, (c) no aporta beneficio real sobre A.

---

## Decisión 2 — Resolución de `searchParams` centralizada en un helper

**Elegida:** un helper puro `resolveActiveCategory(raw)` en
`src/lib/category-filter.ts`, separado del componente y de la página.

### Alternativa descartada

**Inline en `page.tsx`:** hacer la validación dentro de
`src/app/work/page.tsx`:
```ts
const isValid = PROJECT_CATEGORIES.includes(category as ProjectCategory);
const activeCategory = isValid ? (category as ProjectCategory) : null;
```

Esto funciona, pero:

1. **Duplicación si en el futuro otra ruta necesita el mismo
   cómputo.** Por ejemplo, si `/about` o un widget de "categorías
   destacadas" en `/` quisieran linkear a `/work?category=...`,
   necesitarían el mismo enum check.
2. **Test aislado más caro.** Para testear "qué pasa cuando
   `category` es `string[]`" tendrías que renderizar la página
   completa (jsdom, async, fixtures). Con el helper, es un test de
   función pura: 5 líneas, sin renderer.
3. **El helper también encapsula el cast `as ProjectCategory`.**
   El único lugar del codebase donde se hace `as ProjectCategory`
   (un cast desde un `string` no validado) vive en el helper, donde
   está rodeado de validación contra el enum. Esto respeta
   `docs/conventions.md` §TypeScript: "`as` solo en bordes (...) y
   solo después de validación".

### Firma del helper

```ts
// src/lib/category-filter.ts
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/content-schema";
import type { Project } from "@/lib/content";

export function resolveActiveCategory(
  raw: string | string[] | undefined,
): ProjectCategory | null {
  if (raw === undefined || raw === "") return null;
  if (Array.isArray(raw)) return null;
  if ((PROJECT_CATEGORIES as ReadonlyArray<string>).includes(raw)) {
    return raw as ProjectCategory;
  }
  return null;
}

export function filterProjectsByCategory(
  projects: ReadonlyArray<Project>,
  category: ProjectCategory | null,
): ReadonlyArray<Project> {
  if (category === null) return projects;
  return projects.filter((p) => p.category === category);
}
```

Notas:
- El `(PROJECT_CATEGORIES as ReadonlyArray<string>)` es porque
  `PROJECT_CATEGORIES` está tipado como tuple `readonly ["commercial",
  "music-video", "narrative", "motion-graphics"]`, y `.includes` con
  un tuple readonly restringe el argumento al union de literales. El
  cast a `ReadonlyArray<string>` ensancha el tipo para permitir
  cualquier `string`. Es el único cast del helper y está justificado
  por la mecánica del type system, no por validación faltante.
- El cast `raw as ProjectCategory` después del `.includes` es seguro
  por el invariante del check anterior. TypeScript no estrecha
  automáticamente con `.includes` sobre tuple readonly, por eso es
  necesario.

---

## Decisión 3 — Categorías estáticas (enum) vs dinámicas (presentes en contenido)

**Elegida:** chips estáticos desde el enum (Opción 1 del briefing).

### Alternativa descartada

**Chips dinámicos**: solo mostrar chips cuya categoría tiene al
menos un proyecto en `getAllProjects()`. Lógica:
```ts
const presentCategories = new Set(allProjects.map((p) => p.category));
const chips = PROJECT_CATEGORIES.filter((c) => presentCategories.has(c));
```

Razones por las que se descarta:

1. **Layout inestable.** El visitante que vuelve al sitio mañana ve
   un número distinto de chips si Luciano subió un proyecto de
   `narrative` por primera vez. Para una "pared" del portfolio, la
   estabilidad de la oferta es parte de la identidad.
2. **El enum es la fuente de verdad del dominio.** Decir "Luciano
   trabaja en publicidad, videoclip, narrativa y motion graphics"
   es una afirmación del portfolio, no un hecho derivado de cuántos
   proyectos hay en cada uno. Ocultar `motion-graphics` cuando no
   hay proyectos publicados es comunicar "no hago motion graphics"
   y eso es mentira.
3. **El chip vacío comunica honestidad.** Hacer click en
   "Narrativa" cuando no hay proyectos lleva al estado vacío
   específico: "No hay proyectos en esta categoría todavía." Eso le
   dice al visitante "esta categoría es parte de mi trabajo, todavía
   no publiqué piezas pero podés volver" — narrativa mucho más
   positiva que ocultar el chip.
4. **Implementación más simple.** Sin `Set`, sin filtro, sin
   recomputar al cargar. El componente recibe `activeCategory` y
   renderiza los 5 chips desde el enum.

---

## Decisión 4 — Inyección del filtro como `ReactNode` (`filter?: ReactNode`)

**Elegida:** `<ProjectsGrid>` recibe el filtro como `filter?: ReactNode`
y lo renderiza entre el `<h1>` y el grid. El filtro NO es una prop
abstracta del estilo `activeCategory: ProjectCategory | null` ni un
slot tipado fuertemente.

### Alternativa descartada (A)

**`<ProjectsGrid>` se hace consciente del filtro:** pasarle directamente
`activeCategory: ProjectCategory | null` y dejar que el componente
renderice internamente `<CategoryFilter>`. Lógica:
```ts
type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  activeCategory?: ProjectCategory | null;
  emptyMessage?: string;
};
```

Descartada porque:

1. **Acopla `<ProjectsGrid>` a la feature #9 para siempre.** Mañana
   #10 podría agregar un filtro por `tag` o `year`. Cualquier filtro
   nuevo requeriría modificar `<ProjectsGrid>` otra vez. El componente
   dejaría de ser un "renderizador de grid" para convertirse en un
   "renderizador de grid + sistema de filtros".
2. **`<ProjectsGrid>` ya tiene una responsabilidad clara:** renderizar
   un encabezado + grid o estado vacío. Sumarle "saber qué filtro
   está activo" rompe la single-responsibility.

### Alternativa descartada (B)

**No tocar `<ProjectsGrid>`:** dejar que `/work/page.tsx` ponga el
`<CategoryFilter>` antes del `<ProjectsGrid>` como hermano:
```tsx
<>
  <CategoryFilter activeCategory={activeCategory} />
  <ProjectsGrid projects={visibleProjects} emptyMessage={...} />
</>
```

Esto evita modificar el componente pero rompe la estructura
visualmente: el `<nav>` quedaría **arriba** del `<h1>"Trabajo"`, no
entre el `<h1>` y la grid. El briefing pide explícitamente que los
chips aparezcan "**sobre la grid**" (entre encabezado y grid). Para
que eso quede bien jerárquicamente (h1 → filtros → grid), el filtro
tiene que vivir dentro del componente que renderiza el h1.

Descartada porque viola la jerarquía visual y obligaría a duplicar
la estructura `<section>` + `<h1>` en el page.tsx.

### Por qué `ReactNode` y no un slot más estructurado

Podríamos definir una prop más fuerte como
`filter?: { node: ReactNode; "aria-label": string }` o un componente
slot. Pero:

1. Tenemos exactamente UN consumidor: `<CategoryFilter>`. Sobre-
   ingeniería.
2. El `aria-label` del `<nav>` ya vive dentro de `<CategoryFilter>`,
   no necesita propagarse vía la prop.
3. `ReactNode` es el tipo más permisivo de React; cualquier futuro
   filtro distinto (un dropdown, un input) puede entrar en el mismo
   slot sin cambiar `<ProjectsGrid>`.

### Renderizado dentro de `<ProjectsGrid>`

```tsx
// src/components/projects-grid/ProjectsGrid.tsx
import type { ReactNode } from "react";
import { ProjectCard } from "@/components/project-card/ProjectCard";
import type { Project } from "@/lib/content";

type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  emptyMessage?: string;
  filter?: ReactNode;
};

const DEFAULT_EMPTY_MESSAGE =
  "Todavía no hay proyectos publicados. Volvé pronto.";

export function ProjectsGrid({
  projects,
  emptyMessage,
  filter,
}: ProjectsGridProps) {
  const message = emptyMessage ?? DEFAULT_EMPTY_MESSAGE;
  return (
    <section>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight text-text">
        Trabajo
      </h1>

      {filter !== undefined && <div className="mt-8">{filter}</div>}

      {projects.length === 0 ? (
        <p
          className={[
            "font-body text-base md:text-lg text-text-muted",
            filter !== undefined ? "mt-6" : "mt-8",
          ].join(" ")}
        >
          {message}
        </p>
      ) : (
        <div
          data-testid="projects-grid"
          className={[
            "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-8",
            filter !== undefined ? "mt-8" : "mt-10",
          ].join(" ")}
        >
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
```

Notas:
- `DEFAULT_EMPTY_MESSAGE` es una `const` de módulo. NO se exporta
  (es detalle de implementación del componente). El reviewer
  verifica que el string literal coincida exactamente con el de
  `tests/projects-grid.test.tsx` (regex
  `/todavía no hay proyectos publicados\. volvé pronto\./i`).
- El margen superior del grid (`mt-10`) se ajusta a `mt-8` cuando
  hay filtro, para que la separación visual entre filtros y grid
  sea consistente con la separación entre `<h1>` y filtros (`mt-8`
  + altura del nav).
- Backwards compat: si `filter` es `undefined` (como pasa en todos
  los tests existentes y en cualquier otro caller hipotético), el
  `<nav>` no se renderiza y los márgenes vuelven al estado actual
  (`mt-10` para el grid, `mt-8` para el mensaje vacío). Los tests
  de #7 siguen pasando sin tocarse.

---

## Decisión 5 — Microcopy "Todas" (femenino, plural)

**Elegida:** `"Todas"` (no `"Todos"`, no `"Todo"`, no `"All"`).

### Justificación lingüística

El chip "Todas" actúa como elipsis de **"Todas las categorías"**.
"Categoría" es femenino. Por concordancia: "todas las categorías"
→ chip "Todas". Es el mismo razonamiento que hace `"Trabajo"` en
vez de `"Work"`: hablar como un nativo rioplatense.

### Alternativas descartadas

- `"Todos"`: implicaría "todos los proyectos", pero el contraste
  semántico con los otros chips (que son categorías) sería raro
  ("Todos / Publicidad / Videoclip" mezcla un sustantivo masculino
  con sustantivos femeninos).
- `"Todo"`: muy informal, casi colloquial.
- `"Ver todo"` / `"Sin filtro"`: añade un verbo o niega el dominio,
  rompe paralelismo con los otros chips (que son sustantivos).
- `"All"`: rompe la regla de microcopy 100% ES.

---

## Decisión 6 — Microcopy del estado vacío específico

**Elegida:** `"No hay proyectos en esta categoría todavía."`

### Justificación

El "todavía" es el componente clave: comunica que la categoría
existe como parte del trabajo de Luciano y que es legítimo
volver. Sin el "todavía", el mensaje "No hay proyectos en esta
categoría." suena más definitivo y menos invitante.

El final con punto (`.`) es consistente con el otro mensaje vacío
del sitio (`"Todavía no hay proyectos publicados. Volvé pronto."`)
y con el mensaje de 404. Sin el punto rompería paralelismo.

### Alternativas descartadas

- `"Esta categoría está vacía."`: técnicamente correcto pero
  impersonal y un poco frío.
- `"No tengo proyectos en esta categoría todavía."`: pasa a primera
  persona. Inconsistente con el resto del sitio, que usa tercera
  persona impersonal en el chrome y voz directa (voseo) en los
  CTAs ("Escribime", "Volvé pronto"). El estado vacío es chrome,
  no CTA.
- `"Sin proyectos en esta categoría todavía."`: telegráfico. Menos
  natural en español rioplatense.
- `"Probá con otra categoría."`: agrega una sugerencia/CTA. Bueno
  pero potencialmente redundante (los chips ya están visibles
  arriba). Se descarta por simplicidad; si en un futuro Luciano
  pide más guidance, se agrega como párrafo adicional.

---

## Decisión 7 — `aria-current="page"` vs `aria-pressed`

**Elegida:** `aria-current="page"` (en los `<a>` server-rendered).

### Justificación

`aria-current="page"` significa "el visitante está actualmente en
esta vista". Es semánticamente correcto porque cada `(category)` es
una vista distinta del catálogo (la URL cambia, el contenido
cambia). Es el mismo patrón ya en uso en `<SiteNav>` para el link
activo (`/work` en `<a href="/work">` cuando estás en `/work`).
Mantener el mismo patrón ARIA entre nav principal y nav de filtros
hace el sitio más consistente para lectores de pantalla.

### Alternativa descartada

`aria-pressed="true"` se usa para **toggles** (botones que
mantienen un estado on/off). Es la semántica que correspondería si
los chips fueran `<button>` con `onClick` que toggle el filtro sin
cambiar la URL (Opción B descartada en Decisión 1). Como los chips
son `<a>` y cada click es una navegación, `aria-current` es el
término correcto.

---

## Decisión 8 — Estilo visual del chip activo

**Elegida:** contraste invertido (texto sobre fondo claro contra
fondo oscuro del sitio).

### Tokens usados

```css
/* Chip activo */
background: var(--color-text);          /* claro */
color:      var(--color-bg);            /* oscuro */
border:     1px solid var(--color-text);

/* Chip inactivo, estado normal */
background: transparent;
color:      var(--color-text-muted);
border:     1px solid var(--color-border);

/* Chip inactivo, hover/focus-visible */
color:      var(--color-text);
border:     1px solid var(--color-text-muted);
```

### En clases Tailwind (referenciando tokens vía `tailwind.config.ts`)

```tsx
// Chip activo:
className="px-3 md:px-4 py-1.5 rounded-full text-sm border border-text bg-text text-bg transition-colors duration-base ease-out"

// Chip inactivo:
className="px-3 md:px-4 py-1.5 rounded-full text-sm border border-border text-text-muted bg-transparent hover:text-text hover:border-text-muted focus-visible:text-text focus-visible:border-text-muted transition-colors duration-base ease-out"
```

Nota: Tailwind no necesita reglas custom para `focus-visible`; el
`:focus-visible` global del design_system
(`outline: 2px solid var(--color-focus)`) sigue aplicando. Las
clases `focus-visible:text-text` y `focus-visible:border-text-muted`
son refuerzos visuales que añaden contraste de texto/borde al ring
de focus.

### Alternativas descartadas

- **Accent como fondo** (`bg-accent`): el accent (`oklch(0.78 0.14
  65)`, naranja cálido) es CTA color (botón "Próximo proyecto",
  underline del nav). Mezclar accent en los chips diluiría su
  significado. Reservar el accent para "hacé algo nuevo", no para
  "estás acá".
- **Solo underline activo** (estilo nav): probado mentalmente; el
  underline funciona en una fila horizontal con espacios generosos
  como el nav del header, pero en chips compactos con
  `rounded-full` queda visualmente raro (subraya texto adentro de
  una píldora). El contraste invertido es más limpio.
- **Fondo accent muted** (`bg-elevated` o `bg-surface`): probado
  mentalmente; demasiado sutil, no comunica claramente "este es el
  activo". El contraste invertido del texto sobre fondo claro
  contra el dark mode del sitio es contundente.

---

## Decisión 9 — Tipo de `searchParams` en Next 15

`src/app/work/page.tsx` declara la prop como:

```ts
type WorkPageProps = {
  searchParams: Promise<{ category?: string | string[] }>;
};

export default async function WorkPage({
  searchParams,
}: WorkPageProps) {
  const sp = await searchParams;
  const activeCategory = resolveActiveCategory(sp.category);
  // ...
}
```

### Por qué `Promise<...>`

Desde Next 15 (App Router), `searchParams` que recibe una page
Server Component **es** una `Promise`. No es un objeto plano. Esta
es la misma convención ya en uso en
`src/app/work/[slug]/page.tsx` para `params: Promise<{ slug: string }>`
(ver líneas 10 y 40 del archivo actual). Mantenemos la consistencia
y no introducimos magia.

### Por qué `category?: string | string[]`

Next 15 permite que un mismo param aparezca múltiples veces en la
URL (`?category=a&category=b` lo entrega como `string[]`). Aunque
nuestra UI no genera esos links, un visitante podría escribirlo a
mano o un crawler podría producirlo. El tipo refleja la realidad
de la API.

### Por qué la página es `async`

`await searchParams` requiere `async`. La función pasa de
`export default function WorkPage()` (síncrona) a
`export default async function WorkPage()`. No hay otros cambios en
el contrato de la page.

---

## Decisión 10 — Fixture set `category-mixed/` (composición)

4 archivos `.mdx` válidos según `ProjectFrontmatterSchema`, distribuidos:

| Slug         | Year | Categoría        | `featured` | `videoId`     |
|--------------|------|------------------|------------|---------------|
| `mvi-2025-a` | 2025 | `music-video`    | `true`     | `mvi202501a`  |
| `mvi-2024-b` | 2024 | `music-video`    | `false`    | `mvi202401b`  |
| `cmm-2023-c` | 2023 | `commercial`     | `false`    | `cmm202301c`  |
| `nar-2022-d` | 2022 | `narrative`      | `false`    | `nar202201d`  |

Notas del fixture set:
- `motion-graphics` intencionalmente NO tiene proyectos (categoría
  vacía → ejercita R15).
- Los `videoId` son strings alfanuméricos de 11 caracteres (formato
  válido de YouTube, mismo patrón que `work-three/` usa
  `abcdefghij1..3`). Son ficticios; los embeds en jsdom no se
  reproducen.
- Los slugs siguen el patrón kebab-case del schema. Los prefijos
  (`mvi-`, `cmm-`, `nar-`) son etiquetas humanas para distinguirlos
  en los tests; no tienen significado para el loader.
- Años distintos para forzar orden determinista tras
  `getAllProjects()`: `[mvi-2025-a, mvi-2024-b, cmm-2023-c,
  nar-2022-d]`.
- Frontmatter completo de cada fixture, con `thumbnail`, `tags`,
  `role`, `client`, `summary` válidos. El bookkeeping exacto vive
  en `tasks.md` §"Fixtures de test" para que el implementer no
  tenga que inventarlo.

---

## Decisión 11 — Localización del componente `<CategoryFilter>`

**Elegida:** `src/components/category-filter/CategoryFilter.tsx`
(sub-carpeta `kebab-case` + archivo `PascalCase`).

### Justificación

Es la convención ya establecida por `project-card/ProjectCard.tsx`,
`projects-grid/ProjectsGrid.tsx`, `site-header/SiteHeader.tsx`,
`site-footer/SiteFooter.tsx`, `video-embed/VideoEmbed.tsx`,
`project-detail/ProjectDetail.tsx`. Hacer otro caso especial sería
romper la homogeneidad que `docs/conventions.md` exige.

NO se permite un archivo suelto `CategoryFilter.tsx` directamente
bajo `src/components/`. El reviewer rechaza si aparece así.

---

## Firmas / contratos clave

### `src/lib/category-filter.ts`

```ts
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/content-schema";
import type { Project } from "@/lib/content";

export function resolveActiveCategory(
  raw: string | string[] | undefined,
): ProjectCategory | null;

export function filterProjectsByCategory(
  projects: ReadonlyArray<Project>,
  category: ProjectCategory | null,
): ReadonlyArray<Project>;
```

### `src/components/category-filter/CategoryFilter.tsx`

```ts
import type { ProjectCategory } from "@/lib/content-schema";

type CategoryFilterProps = {
  activeCategory: ProjectCategory | null;
};

export function CategoryFilter({ activeCategory }: CategoryFilterProps): JSX.Element;
```

Comportamiento:
- Renderiza un `<nav aria-label="Filtros de categoría">` con 5
  `<Link>`.
- El primer `<Link>` es "Todas" → `href="/work"`. Activo si
  `activeCategory === null`.
- Los siguientes 4 son `PROJECT_CATEGORIES.map(...)` →
  `href="/work?category=<slug>"`, label `CATEGORY_LABELS_ES[slug]`.
  Activo si `activeCategory === slug`.
- Clases según Decisión 8.
- `aria-current="page"` en el chip activo.

### `src/components/projects-grid/ProjectsGrid.tsx`

```ts
import type { ReactNode } from "react";
import type { Project } from "@/lib/content";

type ProjectsGridProps = {
  projects: ReadonlyArray<Project>;
  emptyMessage?: string;
  filter?: ReactNode;
};

export function ProjectsGrid(props: ProjectsGridProps): JSX.Element;
```

(Implementación según Decisión 4.)

### `src/app/work/page.tsx`

```ts
import type { ReactElement } from "react";

import { Container } from "@/components/Container";
import { CategoryFilter } from "@/components/category-filter/CategoryFilter";
import { ProjectsGrid } from "@/components/projects-grid/ProjectsGrid";
import { getAllProjects } from "@/lib/content";
import {
  filterProjectsByCategory,
  resolveActiveCategory,
} from "@/lib/category-filter";

type WorkPageProps = {
  searchParams: Promise<{ category?: string | string[] }>;
};

const EMPTY_CATEGORY_MESSAGE =
  "No hay proyectos en esta categoría todavía.";

export default async function WorkPage({
  searchParams,
}: WorkPageProps): Promise<ReactElement> {
  const sp = await searchParams;
  const activeCategory = resolveActiveCategory(sp.category);
  const allProjects = getAllProjects();
  const visibleProjects = filterProjectsByCategory(
    allProjects,
    activeCategory,
  );
  const emptyMessage =
    activeCategory !== null ? EMPTY_CATEGORY_MESSAGE : undefined;

  return (
    <Container size="default" as="section" className="mt-12 md:mt-16">
      <ProjectsGrid
        projects={visibleProjects}
        emptyMessage={emptyMessage}
        filter={<CategoryFilter activeCategory={activeCategory} />}
      />
    </Container>
  );
}
```

Notas:
- `EMPTY_CATEGORY_MESSAGE` es `const` de módulo (no exportada). El
  string literal vive aquí, en el orquestador, no en
  `<ProjectsGrid>` ni en `<CategoryFilter>`. Razón: el mensaje es
  específico de **esta página** (`/work` con filtro activo), no del
  componente grid genérico (que ya tiene su propio default).
- La página es ahora `async`. `WorkPage` retorna
  `Promise<ReactElement>`. Esto cambia el contrato implícito del
  default export, pero Next 15 lo soporta nativamente.

---

## Fixtures de test (`tests/fixtures/content/projects/category-mixed/*.mdx`)

Cada archivo es un `.mdx` con frontmatter válido + un body
"Body.". El frontmatter exacto:

### `mvi-2025-a.mdx`

```yaml
---
slug: "mvi-2025-a"
title: "MVI 2025 A"
year: 2025
role: "Editor"
client: "Test"
category: "music-video"
videoProvider: "youtube"
videoId: "mvi202501a"
thumbnail: "/thumbnails/mvi-a.jpg"
tags: ["test"]
featured: true
summary: "Music video fixture A for category filter."
---

Body.
```

### `mvi-2024-b.mdx`

```yaml
---
slug: "mvi-2024-b"
title: "MVI 2024 B"
year: 2024
role: "Editor"
client: "Test"
category: "music-video"
videoProvider: "youtube"
videoId: "mvi202401b"
thumbnail: "/thumbnails/mvi-b.jpg"
tags: ["test"]
featured: false
summary: "Music video fixture B for category filter."
---

Body.
```

### `cmm-2023-c.mdx`

```yaml
---
slug: "cmm-2023-c"
title: "CMM 2023 C"
year: 2023
role: "Editor"
client: "Test"
category: "commercial"
videoProvider: "youtube"
videoId: "cmm202301c"
thumbnail: "/thumbnails/cmm-c.jpg"
tags: ["test"]
featured: false
summary: "Commercial fixture C for category filter."
---

Body.
```

### `nar-2022-d.mdx`

```yaml
---
slug: "nar-2022-d"
title: "NAR 2022 D"
year: 2022
role: "Editor"
client: "Test"
category: "narrative"
videoProvider: "youtube"
videoId: "nar202201d"
thumbnail: "/thumbnails/nar-d.jpg"
tags: ["test"]
featured: false
summary: "Narrative fixture D for category filter."
---

Body.
```

**Orden determinista esperado tras `getAllProjects()`** (apuntando
`LUCIANO_CONTENT_DIR` a `category-mixed/`):
```
[mvi-2025-a, mvi-2024-b, cmm-2023-c, nar-2022-d]
```
(year desc, slug asc en empate; no hay empates aquí).

---

## Estructura de tests (mapeo R<n> → archivo::test)

### `tests/category-filter.test.ts` (helpers puros)

| R<n> | Test                                                                |
|------|---------------------------------------------------------------------|
| R17  | `resolveActiveCategory(undefined)` → `null`                          |
| R17  | `resolveActiveCategory("")` → `null`                                 |
| R17  | `resolveActiveCategory("music-video")` → `"music-video"`             |
| R5, R17 | `resolveActiveCategory("foo")` → `null`                            |
| R6, R17 | `resolveActiveCategory(["music-video", "commercial"])` → `null`    |
| R5, R17 | `resolveActiveCategory("Music-Video")` → `null` (case sensitive)   |
| R18  | `filterProjectsByCategory(projects, null)` → `projects`             |
| R18  | `filterProjectsByCategory(projects, "music-video")` → solo mv        |
| R18  | `filterProjectsByCategory(projects, "motion-graphics")` → `[]`       |

~9 tests en este archivo.

### `tests/category-filter-ui.test.tsx` (render de `<CategoryFilter>`)

| R<n>         | Test                                                                          |
|--------------|-------------------------------------------------------------------------------|
| R7, R8, R12, R21 | `it("renders five chips with Spanish labels in enum order")`              |
| R9           | `it("renders hrefs derived from the enum")`                                   |
| R10          | `it("marks 'Todas' as active when activeCategory is null")`                   |
| R10          | `it("marks the matching chip as active when activeCategory is set")`          |

~4 tests en este archivo.

### `tests/work-category-filter.test.tsx` (integración `/work` con `searchParams`)

| R<n>                     | Test                                                                                         |
|--------------------------|----------------------------------------------------------------------------------------------|
| R3, R10, R19             | `it("renders all four projects when no category param is provided")`                          |
| R4, R10, R19, R22        | `it("filters to music-video when ?category=music-video")`                                     |
| R5, R10, R19             | `it("falls back to all when ?category=foo (unknown slug)")`                                   |
| R6, R10, R19             | `it("falls back to all when ?category is provided multiple times (string[])")`                |
| R10, R15, R19            | `it("renders the category-specific empty state when ?category=motion-graphics has no projects")` |

~5 tests en este archivo.

### Helper para invocar `<WorkPage />` con `searchParams: Promise`

En `tests/work-category-filter.test.tsx`, como `WorkPage` es un
async Server Component que recibe `searchParams: Promise<...>`, el
test usa el patrón `await WorkPage({ searchParams: Promise.resolve(sp) })`
para obtener el `ReactElement` y después `render(element)`:

```ts
import WorkPage from "@/app/work/page";
// ...
const element = await WorkPage({
  searchParams: Promise.resolve({ category: "music-video" }),
});
render(element);
```

Esto bypassa el wrapper de Next (que en jsdom no está montado) y
ejerce directamente la función async del page. Patrón estándar para
testear Server Components asíncronos en Vitest + Testing Library.

### Resumen de conteo de tests

- 9 en `tests/category-filter.test.ts`.
- 4 en `tests/category-filter-ui.test.tsx`.
- 5 en `tests/work-category-filter.test.tsx`.
- **Total nuevo: ~18 tests.**
- **Baseline post-#8: 98 tests.**
- **Esperado tras #9: ~116 tests** (98 + 18). El número exacto se
  fija en `tasks.md` T-final y queda registrado en
  `progress/impl_category_filter.md` cuando se cierre. Si la
  cuenta final está entre **110 y 120**, R32 se considera
  cumplido.

---

## Cobertura de criterios de aceptación → tests

| Acceptance criterion (feature_list.json id 9)                                                                  | Test(s)                                                                                                                              |
|----------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Sobre la grid aparecen chips de categoría (incluido 'All')                                                     | `category-filter-ui.test.tsx::renders five chips with Spanish labels in enum order`                                                  |
| Click en chip actualiza `?category=<slug>` en la URL y filtra la grid                                          | `category-filter-ui.test.tsx::renders hrefs derived from the enum` (estructural) + integración `work-category-filter.test.tsx::filters to music-video` |
| Cargar la página con `?category=music-video` aplica el filtro al render inicial                                | `work-category-filter.test.tsx::filters to music-video when ?category=music-video`                                                   |
| 'All' (sin param) muestra todos los proyectos                                                                  | `work-category-filter.test.tsx::renders all four projects when no category param is provided`                                        |
| Si la categoría no tiene proyectos, muestra estado vacío                                                       | `work-category-filter.test.tsx::renders the category-specific empty state when ?category=motion-graphics has no projects`           |
| Tests: filtro 'music-video' con 2 fixtures de esa categoría muestra solo esas 2                                | `work-category-filter.test.tsx::filters to music-video when ?category=music-video` (asertea 2 cards exactas)                         |
| Tests: URL inválida fallback a 'All'                                                                           | `work-category-filter.test.tsx::falls back to all when ?category=foo (unknown slug)` + `falls back to all when ?category is provided multiple times` |

---

## Riesgos y mitigaciones

1. **Riesgo: hidratación de Next 15 con `searchParams: Promise`
   en jsdom.** Como ya pasó en #8 con `params: Promise<{slug}>`, el
   patrón `await Component({ searchParams: Promise.resolve(...) })`
   ya está probado en la base de tests. No se espera fricción.

2. **Riesgo: cache de `getAllProjects()` contamina tests.** El
   loader cachea en una variable de módulo. La función
   `__resetProjectsCache()` ya existe (`src/lib/content.ts`
   línea 119) y se llama en `afterEach` de los tests existentes.
   El nuevo archivo `tests/work-category-filter.test.tsx` debe
   usar el mismo `afterEach` para evitar cross-contamination con
   `tests/projects-grid.test.tsx`.

3. **Riesgo: `/work` deja de ser estática y rompe la build.** No
   debería: Next 15 soporta `searchParams` con rutas dinámicas
   nativamente. R32 lo valida explícitamente vía el output de
   `next build` (`/work` esperada como `λ`). Si la build falla por
   este motivo, hay un error de configuración (probablemente
   `output: "export"` en `next.config.ts` — verificar). Si así
   fuera, el implementer **bloquea** y escala, no fuerza la
   estaticidad con trucos.

4. **Riesgo: el helper `resolveActiveCategory` tiene un cast `as
   ProjectCategory` que el linter podría rechazar.** El cast está
   justificado y es local. Si el `eslint-plugin-typescript` se
   queja, se puede silenciar puntualmente con un comentario
   (`// eslint-disable-next-line @typescript-eslint/no-unsafe-cast`)
   pero solo en esa línea. Es la única excepción admisible.

5. **Riesgo: los chips se ven mal con la fuente actual del
   design_system en mobile.** Improbable pero posible. Si el
   reviewer detecta overflow horizontal con 5 chips en una
   pantalla de 360px, abrir un retrofit (no resolver en #9):
   posibles soluciones son `flex flex-wrap gap-2` (lo más probable
   que ya esté así en el diseño propuesto) o scroll horizontal con
   `overflow-x-auto`. Probar visualmente en `npm run dev` antes
   de cerrar.

---

## Smoke test final (manual, post-tests verdes)

1. `npm run dev`.
2. Abrir `http://localhost:3000/work`. Verificar:
   - 5 chips visibles, "Todas" activo (contraste invertido).
   - 4 cards de producción (los proyectos reales).
3. Click en "Videoclip". Verificar:
   - URL pasa a `/work?category=music-video`.
   - "Videoclip" activo, "Todas" inactivo.
   - Solo cards con `category: "music-video"` visibles.
4. Click en "Motion graphics". Verificar:
   - URL pasa a `/work?category=motion-graphics`.
   - Si hay proyectos productivos con esa categoría, se muestran;
     si no, se muestra el mensaje "No hay proyectos en esta
     categoría todavía.".
5. Escribir a mano `?category=zzz`. Verificar:
   - 4 cards visibles, "Todas" activo, URL sin cambio.
6. Volver a `/work` sin param. Verificar todo como en (2).
7. `npm run build`. Verificar en el output:
   - `/work` marcada como `λ` (dinámica).
   - `/work/[slug]` marcada como `●` (SSG, 4 slugs prerendered).
   - Exit code 0, sin warnings.

El smoke manual NO es parte del test suite automatizado; vive en
`tasks.md` T-final como verificación pre-cierre.
