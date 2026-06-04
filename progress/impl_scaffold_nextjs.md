# Implementación — `scaffold_nextjs` (id 1)

> Informe del `implementer`. Spec aprobado en `specs/scaffold_nextjs/`.

## Resumen

- Bootstrap del proyecto Next.js 15 + React 19 + TypeScript estricto creado desde cero (no existía `package.json` previo).
- Configurados Tailwind v3.4 (`tailwind.config.ts` + `postcss.config.mjs` + `globals.css`), ESLint legacy (`.eslintrc.json` extendiendo `next/core-web-vitals` + `next/typescript`), Prettier y `tsconfig.json` con alias `@/* → ./src/*`.
- Creados `src/app/layout.tsx` (RootLayout) y `src/app/page.tsx` (placeholder `<main><h1>Luciano Oliver</h1></main>`).
- Configurado runner de tests: `vitest.config.ts` (jsdom + globals + setup), `tests/setup.ts` (jest-dom matchers) y `tests/scaffold.test.tsx` (smoke test que monta `HomePage`).
- 16/16 tasks completadas. `./init.sh` termina con `[OK] Entorno listo`.

## Tasks completadas

- [x] T1 — `package.json` con scripts, deps y devDeps según `design.md`.
- [x] T2 — `npm install` ejecutado, `package-lock.json` generado (464 paquetes instalados).
- [x] T3 — `tsconfig.json` con `strict: true`, `paths: { "@/*": ["./src/*"] }`, plugin `next`.
- [x] T4 — `next.config.ts` vacío (sin `experimental` ni `unstable_*`).
- [x] T5 — `tailwind.config.ts` con `content: ["./src/**/*.{ts,tsx,mdx}"]`.
- [x] T6 — `postcss.config.mjs` con plugins `tailwindcss` y `autoprefixer`.
- [x] T7 — `src/styles/globals.css` con directivas `@tailwind base/components/utilities`.
- [x] T8 — `.eslintrc.json` extendiendo `next/core-web-vitals` y `next/typescript`.
- [x] T9 — `.prettierrc.json` con `semi`, `singleQuote: false`, `trailingComma: "all"`, `printWidth: 100`.
- [x] T10 — `.gitignore` (ya existía y cubre `node_modules`, `.next`, `dist`, `.env*`, `coverage`, `*.log` — no requirió modificaciones).
- [x] T11 — `src/app/layout.tsx` con `<html lang="en"><body>{children}</body></html>` e import de `@/styles/globals.css`.
- [x] T12 — `src/app/page.tsx` con `<main><h1>Luciano Oliver</h1></main>`.
- [x] T13 — `vitest.config.ts` con jsdom, globals, setupFiles, alias `@`. Añadido `esbuild.jsx: "automatic"` (ver Notas).
- [x] T14 — `tests/setup.ts` importando `@testing-library/jest-dom/vitest`.
- [x] T15 — `tests/scaffold.test.tsx` con test que monta `HomePage` y verifica `<main>` con texto no vacío.
- [x] T16 — Verificación final: `lint`, `typecheck`, `build`, `test` pasan exit 0.

## Trazabilidad R → test / archivo

| Req | Verificación |
|-----|--------------|
| R1  | `package.json` define `"dev": "next dev"`. Verificado por `npm run dev` (script presente). |
| R2  | `package.json` define `"build": "next build"`. Verificado por `npm run build` exit 0. |
| R3  | `package.json` define `"start": "next start"`. |
| R4  | `package.json` define `"lint": "next lint"`. Verificado por `npm run lint` exit 0 sin warnings. |
| R5  | `package.json` define `"typecheck": "tsc --noEmit"`. Verificado por `npm run typecheck` exit 0. |
| R6  | `package.json` define `"test": "vitest run"`. Verificado por `npm run test` exit 0 (1/1 passed). |
| R7  | `dependencies.next: "^15.0.0"` en `package.json`. Resuelto a `15.5.19` por `npm install`. |
| R8  | `dependencies.react` y `react-dom` en `^19.0.0`. |
| R9  | `devDependencies.typescript: "^5.4.0"`. |
| R10 | `tsconfig.json` con `"strict": true`. Verificado por `npm run typecheck` exit 0. |
| R11 | `tsconfig.json` con `"paths": { "@/*": ["./src/*"] }`. |
| R12 | Cubierto por `tests/scaffold.test.tsx` (import `from "@/app/page"` resuelve correctamente) + `npm run typecheck` exit 0. |
| R13 | `next.config.ts` exporta `NextConfig`. Verificado por `npm run build` exit 0. |
| R14 | `next.config.ts` es `{}` literal; sin claves `experimental` ni `unstable_*` (inspección directa). |
| R15 | `tailwind.config.ts` con `content: ["./src/**/*.{ts,tsx,mdx}"]`. |
| R16 | `postcss.config.mjs` declara `tailwindcss` y `autoprefixer` como plugins. Verificado por `npm run build` (CSS procesado sin error). |
| R17 | `src/styles/globals.css` con las tres directivas `@tailwind`. |
| R18 | `.eslintrc.json` extiende `next/core-web-vitals` y `next/typescript`. Verificado por `npm run lint` exit 0. |
| R19 | `.gitignore` cubre `node_modules`, `.next`, `dist`, `.env*`. Inspección directa. |
| R20 | `src/app/layout.tsx` exporta RootLayout con `<html lang="en">` y `<body>{children}</body>`. Cubierto indirectamente por `tests/scaffold.test.tsx` (build de Next valida el layout). |
| R21 | `src/app/page.tsx` exporta `HomePage` Server Component con `<main><h1>Luciano Oliver</h1></main>`. Cubierto por `tests/scaffold.test.tsx::"renders the scaffold home page with non-empty main"`. |
| R22 | `npm run build` exit code 0 sobre entorno limpio (post `npm install`). |
| R23 | `npm run typecheck` exit code 0 sobre entorno limpio. |
| R24 | `.prettierrc.json` con `semi: true`, `singleQuote: false`, `trailingComma: "all"`, `printWidth: 100`. |
| R25 | `vitest.config.ts` con `environment: "jsdom"`, `setupFiles: ["./tests/setup.ts"]`; `tests/setup.ts` importa `@testing-library/jest-dom/vitest`. Verificado por `npm run test` exit 0 (matchers DOM cargados). |
| R26 | `tests/scaffold.test.tsx` monta `HomePage` y verifica `<main>` no vacío. `npm run test` exit 0, 1/1 passed. |

## Salidas de verificación

- `npm run lint` → exit 0. Salida: `✔ No ESLint warnings or errors`. (Aviso informativo: `next lint` será deprecado en Next 16; aceptado por `design.md` riesgo conocido.)
- `npm run typecheck` → exit 0. Sin salida (tsc silencioso).
- `npm run build` → exit 0. Compiló en 2.5s. 4 páginas estáticas generadas (`/`, `/_not-found`). Warning informativo de Tailwind: `No utility classes were detected in your source files` — esperado para el scaffold ya que `globals.css` y los componentes mínimos no usan utilities; será resuelto por la feature 2 (`design_system`).
- `npm run test` → exit 0. `Test Files 1 passed (1) | Tests 1 passed (1)`. Duración ~700ms.
- `./init.sh` → exit 0. Bloque final: `[OK] Entorno listo. Puedes empezar a trabajar.` Todos los chequeos (typecheck, lint, test) verdes.

## Notas / decisiones

- **JSX automatic en Vitest:** el spec define `vitest.config.ts` sin transformación JSX. El primer `npm run test` falló con `ReferenceError: React is not defined` porque Vite/esbuild defaultea a transform clásico (`React.createElement`) y no se importa React 19 explícitamente. Añadí `esbuild: { jsx: "automatic" }` al `vitest.config.ts`. Es un detalle de implementación necesario para alinear el runtime de Vitest con el runtime JSX de Next 15 + React 19 que se usa en `src/app/page.tsx`. No altera ningún requisito ni decisión arquitectónica del spec; el resto de la firma (`environment`, `globals`, `setupFiles`, `alias`) queda intacta. Sin impacto en `next build` (Next usa su propio transform).
- **`.gitignore` preexistente:** el archivo ya existía con cobertura más amplia que la mínima (R19). No requirió cambios. T10 marcada `[x]` por inspección.
- **`tsconfig.allowJs: true`:** Next.js 15 lo añade automáticamente al `tsconfig.json` durante el primer build si no está. Lo dejé incluido desde el inicio para evitar reescrituras del archivo por la toolchain.
- **Warning Tailwind "No utility classes":** esperado. El scaffold no consume utilities aún; la feature 2 (`design_system`) introducirá tokens y componentes que las usen. No es un error.
- **Warning `next lint` deprecation:** documentado en `design.md` como riesgo conocido aceptable mientras Next 15 lo soporte.
- Sin desviaciones materiales del spec. No se inventaron requirements ni decisiones nuevas.

## Estado final

Listo para revisión por `reviewer`. Feature **NO** marcada como `done` (eso lo hace el reviewer tras aprobar). Estado en `feature_list.json` permanece `in_progress`.
