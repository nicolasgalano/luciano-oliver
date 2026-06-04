# scaffold_nextjs — Design

> Decisiones técnicas concretas para el bootstrap del proyecto. Esta
> feature toca exclusivamente la raíz del repo y crea la base mínima de
> `src/` y `tests/`. No contiene contenido del portfolio (eso vive en
> features 2-13).

## Alcance

Crear, en la raíz y en `src/`, los archivos imprescindibles para que las
siguientes features puedan escribirse sin reconfigurar nada. No se crea
contenido editable (`content/`), tokens (`src/styles/tokens.css`),
componentes (`src/components/`), ni dominio (`src/lib/`). Esos pertenecen
a las features 2 y 3.

## Versiones fijadas

| Paquete                                | Versión       | Por qué                                                                         |
|----------------------------------------|---------------|---------------------------------------------------------------------------------|
| `next`                                 | `^15.0.0`     | Stack definido en `docs/architecture.md`.                                       |
| `react`                                | `^19.0.0`     | Requisito de Next 15 (App Router con React 19).                                 |
| `react-dom`                            | `^19.0.0`     | Idem.                                                                           |
| `typescript`                           | `^5.4.0`      | `docs/conventions.md` exige TS 5.x.                                             |
| `@types/react`                         | `^19.0.0`     | Match con react 19.                                                             |
| `@types/react-dom`                     | `^19.0.0`     | Idem.                                                                           |
| `@types/node`                          | `^20.0.0`     | Node 20 LTS (architecture.md).                                                  |
| `tailwindcss`                          | `^3.4.0`      | Ver "Decisión: Tailwind v3" abajo.                                              |
| `postcss`                              | `^8.4.0`      | Dep transitiva de Tailwind v3, declarada explícita.                             |
| `autoprefixer`                         | `^10.4.0`     | Plugin estándar PostCSS.                                                        |
| `eslint`                               | `^8.57.0`     | Ver "Decisión: ESLint legacy config" abajo.                                     |
| `eslint-config-next`                   | `^15.0.0`     | Provee `next/core-web-vitals` y `next/typescript`.                              |
| `prettier`                             | `^3.3.0`      | Última estable.                                                                 |
| `vitest`                               | `^2.0.0`      | Runner de tests (`docs/conventions.md`).                                        |
| `@vitest/ui`                           | no se incluye | No requerido por specs; sumar más tarde si se necesita.                         |
| `@testing-library/react`               | `^16.0.0`     | DOM testing.                                                                    |
| `@testing-library/jest-dom`            | `^6.4.0`      | Matchers DOM.                                                                   |
| `jsdom`                                | `^25.0.0`     | Entorno DOM para Vitest.                                                        |

Node engine declarado en `package.json`: `"engines": { "node": ">=20" }`.

## Decisiones (con alternativa descartada)

### Decisión 1: Tailwind v3.4, no v4
- **Elegido:** `tailwindcss@^3.4.0` con `tailwind.config.ts` +
  `postcss.config.mjs` + directivas `@tailwind base/components/utilities`
  en `globals.css`.
- **Descartado:** Tailwind v4 (`@tailwindcss/postcss`, configuración vía
  `@import "tailwindcss"` y `@theme` en CSS).
- **Por qué:** v4 sigue siendo nueva y los `acceptance` mencionan
  explícitamente `tailwind.config.ts + postcss.config.mjs`, que es el
  layout canónico de v3. La feature 2 (`design_system`) define tokens
  vía CSS custom properties y `theme.extend`, patrón nativo de v3.
  Mantenerse en v3 reduce riesgo en el bootstrap; v4 puede evaluarse en
  el futuro como feature aparte.

### Decisión 2: ESLint con `.eslintrc.json` (legacy), no flat config
- **Elegido:** `.eslintrc.json` con `"extends": ["next/core-web-vitals",
  "next/typescript"]` y `eslint@^8.57`.
- **Descartado:** `eslint.config.mjs` flat config con eslint v9.
- **Por qué:** El acceptance pide literalmente *"ESLint config extiende
  `next/core-web-vitals` y `next/typescript`"*. `eslint-config-next` v15
  expone estos presets en formato legacy de forma estable; el equivalente
  flat aún requiere `FlatCompat` y workarounds que el scaffold no debería
  pagar. El script `lint` será `next lint`, que detecta `.eslintrc.json`
  automáticamente.

### Decisión 3: `next.config.ts` (TypeScript), no `.mjs`
- **Elegido:** `next.config.ts` exportando por defecto un objeto
  `NextConfig` tipado, sin opciones experimentales.
- **Descartado:** `next.config.mjs`.
- **Por qué:** Next 15 soporta config en TS nativamente y el acceptance
  lo nombra explícitamente. Mantiene la coherencia "todo TS" del repo.

### Decisión 4: Vitest, no Jest
- **Elegido:** `vitest` con `jsdom` y `@testing-library/jest-dom` via
  `tests/setup.ts`.
- **Descartado:** Jest + ts-jest.
- **Por qué:** `docs/conventions.md` fija Vitest. Menos configuración con
  TS/ESM y mejor integración con Next 15.

### Decisión 5: Sin `src/lib`, `src/components`, `content/` en este scaffold
- **Elegido:** Crear solo `src/app/{layout,page}.tsx`, `src/styles/globals.css`
  y `tests/setup.ts` + `tests/scaffold.test.tsx`.
- **Descartado:** Pre-crear carpetas vacías o stubs de `src/lib` y
  `content/`.
- **Por qué:** Cada feature posterior tiene su propio spec y crea su
  estructura. Pre-crear stubs vacíos genera ruido y posibles fallos de
  lint por imports no usados.

## Estructura resultante (post-feature)

```
.
├── .eslintrc.json
├── .gitignore
├── .prettierrc.json
├── next.config.ts
├── next-env.d.ts                # Generado por `next`. Comprobado en .gitignore-allowlist.
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── styles/
│       └── globals.css
└── tests/
    ├── setup.ts
    └── scaffold.test.tsx
```

## Firmas / contratos clave

### `package.json` (extracto relevante)
```jsonc
{
  "name": "luciano-oliver-portfolio",
  "private": true,
  "engines": { "node": ">=20" },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

### `tsconfig.json` (puntos críticos)
```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "jsx": "preserve",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "src/**/*", "tests/**/*", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### `next.config.ts`
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```
(Sin `experimental`, sin `unstable_*`. R14.)

### `tailwind.config.ts`
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: { extend: {} },
  plugins: [],
};

export default config;
```

### `postcss.config.mjs`
```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

### `.eslintrc.json`
```json
{ "extends": ["next/core-web-vitals", "next/typescript"] }
```

### `.gitignore` (cubre R19)
Incluye al menos: `node_modules`, `.next`, `dist`, `.env*`, `coverage`,
`*.log`.

### `.prettierrc.json` (R24)
```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100
}
```

### `vitest.config.ts` (R25)
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

### `tests/setup.ts`
```ts
import "@testing-library/jest-dom/vitest";
```

### `src/app/layout.tsx` (firma mínima)
```tsx
import "@/styles/globals.css";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

### `src/app/page.tsx` (firma mínima)
```tsx
export default function HomePage() {
  return (
    <main>
      <h1>Luciano Oliver</h1>
    </main>
  );
}
```
(Texto placeholder; será sustituido por la feature 6 `home_page`.)

### `tests/scaffold.test.tsx`
- `it("renders the scaffold home page with non-empty main")` — importa
  `HomePage`, lo monta con `render()`, verifica que `screen.getByRole("main")`
  contiene texto no vacío. Cubre R20, R21, R26.

## Excepciones añadidas

Ninguna. Esta feature no introduce manejo de errores propio: cualquier
fallo del build de Next o de `tsc` se propaga tal cual al exit code del
script.

## Frontera con `docs/architecture.md`

- No se crean las tres capas (`content/`, `src/lib/`, `src/app + components/`)
  completas. Solo se crea `src/app/` mínima. La feature 3
  (`content_schema`) introducirá `content/` y `src/lib/`; la feature 2
  (`design_system`) introducirá `src/components/`.
- `src/app/page.tsx` se considera **placeholder** y será reemplazado por la
  feature 6.

## Riesgos conocidos

- **Versiones de React 19 + Testing Library:** `@testing-library/react@^16`
  es la primera serie compatible con React 19. Si surge un peerDep mismatch
  durante `npm install`, el implementer debe documentarlo en
  `progress/impl_scaffold_nextjs.md` antes de bumpear.
- **`next lint` deprecation:** en versiones futuras de Next, `next lint`
  podría delegarse a `eslint` directamente. Aceptable mientras Next 15 lo
  siga soportando.
