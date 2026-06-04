# Convenciones de código

> Homogeneidad extrema. La IA predice mejor cuando el repositorio se parece
> a sí mismo en todas partes.

## TypeScript

- **Versión:** TypeScript 5.x. `strict: true` no negociable.
- **`any` prohibido.** Si un tipo es desconocido, usa `unknown` y estrecha.
- **`as` solo en bordes.** Casts permitidos al parsear externos (frontmatter, `searchParams`) y solo después de validación.
- **`type` sobre `interface`** para shapes de datos. `interface` solo cuando se necesita merging.
- **Imports tipo-explícitos:** `import type { Foo } from "..."` cuando sólo se usa para tipos.

## Estilo

- **Formato:** Prettier con defaults. Líneas máximo 100 caracteres.
- **Comillas:** dobles `"..."` en JSX y JS. Backticks para interpolación.
- **Semicolons:** sí.
- **Trailing commas:** sí (multilínea).
- **Imports:** orden: builtins → externos → `@/lib` → `@/components` → relativos → CSS. Una línea por módulo. Prettier + `eslint-plugin-import` lo enforcement.

## Nombres

| Tipo                          | Convención     | Ejemplo                  |
|-------------------------------|----------------|--------------------------|
| Componentes React             | `PascalCase`   | `ProjectCard.tsx`        |
| Hooks                         | `useCamelCase` | `useCopyToClipboard.ts`  |
| Módulos en `lib/`             | `kebab-case`   | `content-schema.ts`      |
| Funciones / variables         | `camelCase`    | `getAllProjects`         |
| Constantes globales           | `UPPER_SNAKE`  | `MAX_FEATURED_PROJECTS`  |
| Tipos                         | `PascalCase`   | `Project`, `ProjectMeta` |
| Rutas (carpetas en `app/`)    | `kebab-case`   | `work/[slug]/`           |
| CSS custom properties         | `--kebab-case` | `--color-bg`             |

## Estructura de un componente

```tsx
import type { Project } from "@/lib/content";
import Image from "next/image";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="...">
      ...
    </article>
  );
}
```

Reglas:
- Un componente exportado por archivo (named export, no default — facilita refactors y autoimport).
- Props tipadas con `type Props = ...` declarado encima del componente.
- Sin lógica de fetch / IO dentro del componente: ese trabajo va en `lib/`.

## Cliente vs servidor

- Sin `"use client"` por defecto.
- `"use client"` solo cuando el componente:
  - usa `useState` / `useReducer`,
  - registra event listeners del DOM,
  - usa APIs de browser (`navigator`, `localStorage`, `IntersectionObserver`),
  - es interactivo (filtros, formularios).
- Los componentes server pueden importar y renderizar componentes client, pero no al revés (con datos como props).

## Estilos

- **Tailwind primero.** Si una utility existe, úsala.
- **CSS custom properties** para tokens de diseño (color, espaciado). Tailwind los referencia (`bg-[var(--color-bg)]` o vía `theme.extend`).
- **CSS Modules** solo cuando la lógica de estilo es no expresable en Tailwind (animaciones complejas, scoped queries).
- **Sin `style={{}}` inline** salvo valores dinámicos puros (e.g. `style={{ "--progress": p }}`).
- **Mobile first.** Defaults sin breakpoint, escalado con `sm:` / `md:` / `lg:`.

## Manejo de errores

- **Content layer:** si `content/projects/<slug>.mdx` tiene frontmatter inválido, Zod lanza error y el build falla. Mensaje incluye archivo y campo.
- **Rutas dinámicas:** slug inexistente → `notFound()` de Next, que renderiza `not-found.tsx`.
- **Componentes client:** errores de UX (clipboard falló, etc.) se manejan localmente con estado, no se propagan. Sin `try/catch` decorativos.

## Tests

- **Runner:** Vitest.
- **DOM:** `@testing-library/react` + `@testing-library/jest-dom`.
- **Un archivo por unidad lógica:** `tests/<lib-o-componente>.test.ts(x)`.
- **Naming:** descriptivo en presente — `it("returns null when slug not found", ...)`.
- **No mocks de filesystem.** Para el content loader, los tests apuntan a fixtures reales bajo `tests/fixtures/content/`.
- **No mocks de Next.js.** Si un componente depende de Next runtime, el test renderiza en aislamiento con props directos.

## Comentarios

Por defecto **no** se escriben. Solo se permiten cuando explican un *por qué*
no obvio (workaround documentado, invariante sutil, restricción externa). Los
nombres deben hacer el resto.

Prohibidos: comentarios que describen *qué* hace el código, referencias a
tareas o issues, "added for X flow", "used by Y page".

## Accesibilidad (parte del estilo, no opcional)

- Toda `<img>` o `<Image>` con `alt` explícito (o `alt=""` decorativo justificado).
- Iconos interactivos con `aria-label`.
- Focus visible mantenido (no `outline: none` sin reemplazo).
- Orden de tabulación lógico.
- Contraste mínimo AA (4.5:1 texto normal).
