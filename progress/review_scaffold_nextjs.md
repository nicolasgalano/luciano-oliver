# Review — feature 1 `scaffold_nextjs`

**Veredicto:** APROBADO

## Resumen de verificación

| Comando            | Exit code | Última línea relevante                                                |
|--------------------|-----------|----------------------------------------------------------------------|
| `./init.sh`        | 0         | `[OK]    Entorno listo. Puedes empezar a trabajar.`                  |
| `npm run typecheck`| 0         | `tsc --noEmit` (sin output, sin errores)                              |
| `npm run lint`     | 0         | `✔ No ESLint warnings or errors`                                      |
| `npm run test`     | 0         | `Test Files  1 passed (1) | Tests  1 passed (1)`                      |
| `npm run build`    | 0         | `✓ Generating static pages (4/4)` — 2 rutas (`/`, `/_not-found`)      |

> Nota: `next lint` emite aviso de deprecación informativo (será reemplazado en Next 16). Documentado como riesgo conocido en `specs/scaffold_nextjs/design.md` §Riesgos. No bloquea (exit 0).

> Nota: `npm run build` emite warning informativo de Tailwind `No utility classes were detected` — esperado para el scaffold (será resuelto en feature 2 `design_system`). No es error y CHECKPOINTS C4 lo permite porque el exit code de build es 0.

## Trazabilidad requirements ↔ verificación

Convención: los requirements de configuración (R1..R19, R22..R25) se verifican por *inspección directa del archivo + toolchain command que pasa exit 0*. Los requirements de runtime (R20, R21, R26) se verifican por test concreto en `tests/scaffold.test.tsx`. CHECKPOINTS C6 admite este patrón ("smoke test documentado en `progress/impl_<feature>.md`") y la trazabilidad está consignada explícitamente en `progress/impl_scaffold_nextjs.md`.

| R    | Verificación                                                                                                          | Estado |
|------|------------------------------------------------------------------------------------------------------------------------|--------|
| R1   | `package.json:9` define `"dev": "next dev"`                                                                            | ✅     |
| R2   | `package.json:10` define `"build": "next build"`; `npm run build` exit 0                                               | ✅     |
| R3   | `package.json:11` define `"start": "next start"`                                                                       | ✅     |
| R4   | `package.json:12` define `"lint": "next lint"`; `npm run lint` exit 0 + `✔ No ESLint warnings or errors`               | ✅     |
| R5   | `package.json:13` define `"typecheck": "tsc --noEmit"`; `npm run typecheck` exit 0                                     | ✅     |
| R6   | `package.json:14` define `"test": "vitest run"`; `npm run test` exit 0, 1/1 passed                                     | ✅     |
| R7   | `package.json:17` `"next": "^15.0.0"` (resuelto a 15.5.19 vía `npm install`)                                           | ✅     |
| R8   | `package.json:18-19` `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`                                                    | ✅     |
| R9   | `package.json:34` `"typescript": "^5.4.0"`                                                                             | ✅     |
| R10  | `tsconfig.json:7` `"strict": true`; typecheck exit 0                                                                   | ✅     |
| R11  | `tsconfig.json:17` `"paths": { "@/*": ["./src/*"] }`                                                                   | ✅     |
| R12  | `tests/scaffold.test.tsx:3` `import HomePage from "@/app/page"` resuelve; typecheck + test exit 0                      | ✅     |
| R13  | `next.config.ts:1-5` exporta `NextConfig`; build exit 0                                                                | ✅     |
| R14  | `next.config.ts:3` `const nextConfig: NextConfig = {};` — sin `experimental` ni `unstable_*` (inspección directa)      | ✅     |
| R15  | `tailwind.config.ts:4` `content: ["./src/**/*.{ts,tsx,mdx}"]`                                                          | ✅     |
| R16  | `postcss.config.mjs:2` declara `tailwindcss` y `autoprefixer`; build exit 0                                            | ✅     |
| R17  | `src/styles/globals.css:1-3` `@tailwind base/components/utilities`                                                     | ✅     |
| R18  | `.eslintrc.json` `{ "extends": ["next/core-web-vitals", "next/typescript"] }`; lint exit 0                             | ✅     |
| R19  | `.gitignore` cubre `node_modules/`, `.next/`, `dist/`, `.env*`                                                         | ✅     |
| R20  | `src/app/layout.tsx:6-7` `<html lang="en"><body>{children}</body></html>`; cubierto por `tests/scaffold.test.tsx`      | ✅     |
| R21  | `src/app/page.tsx:1-7` `<main><h1>Luciano Oliver</h1></main>`; cubierto por `tests/scaffold.test.tsx`                   | ✅     |
| R22  | `npm run build` exit 0 sobre entorno limpio                                                                            | ✅     |
| R23  | `npm run typecheck` exit 0 sobre entorno limpio                                                                        | ✅     |
| R24  | `.prettierrc.json` `semi: true, singleQuote: false, trailingComma: "all", printWidth: 100`                             | ✅     |
| R25  | `vitest.config.ts:9-11` `environment: "jsdom"`, `globals: true`, `setupFiles: ["./tests/setup.ts"]`; `tests/setup.ts:1` importa `@testing-library/jest-dom/vitest`; test exit 0 | ✅ |
| R26  | `tests/scaffold.test.tsx` monta `HomePage`, verifica `getByRole("main")` con texto no vacío; test exit 0               | ✅     |

Cobertura: **26/26 requirements** cubiertos.

## Tasks completas

Todas las tasks de `specs/scaffold_nextjs/tasks.md` están marcadas `[x]`:

- T1 ✅ `package.json` con scripts/deps/devDeps
- T2 ✅ `npm install` ejecutado, `package-lock.json` generado
- T3 ✅ `tsconfig.json` con strict + paths + plugin next
- T4 ✅ `next.config.ts` vacío
- T5 ✅ `tailwind.config.ts` con `content`
- T6 ✅ `postcss.config.mjs` con plugins
- T7 ✅ `src/styles/globals.css` con directivas `@tailwind`
- T8 ✅ `.eslintrc.json` extendiendo presets de Next
- T9 ✅ `.prettierrc.json` con opciones del proyecto
- T10 ✅ `.gitignore` cubre las rutas exigidas
- T11 ✅ `src/app/layout.tsx` (RootLayout)
- T12 ✅ `src/app/page.tsx` (HomePage placeholder)
- T13 ✅ `vitest.config.ts` (con `esbuild.jsx: "automatic"` añadido — justificado en `impl_scaffold_nextjs.md` §Notas)
- T14 ✅ `tests/setup.ts` con jest-dom
- T15 ✅ `tests/scaffold.test.tsx` con smoke test
- T16 ✅ Verificación final (lint, typecheck, build, test exit 0)

Confirmación: **16/16 tasks `[x]`**. Cero pendientes.

## Checkpoints (CHECKPOINTS.md, aplicables a esta feature)

- C1 — Arnés completo
  - [x] Archivos base presentes (`AGENTS.md`, `init.sh`, `feature_list.json`, `progress/current.md`)
  - [x] Docs presentes (`docs/{architecture,conventions,specs,verification}.md`)
  - [x] `./init.sh` exit 0
- C2 — Estado coherente
  - [x] Solo una feature en `in_progress` (id 1 — la que se revisa)
  - [x] `progress/current.md` describe la sesión activa
- C3 — Código respeta arquitectura
  - [x] `src/` solo contiene `app/` y `styles/` (subset legítimo de lo previsto; `components/` y `lib/` los introducen features 2 y 3 — explícito en `design.md` §Frontera)
  - [x] Cero `any`
  - [x] Cero `console.log` / `// TODO` (verificado en `src/app/layout.tsx`, `src/app/page.tsx`, `next.config.ts`, `tailwind.config.ts`, `vitest.config.ts`, `tests/scaffold.test.tsx`)
  - [x] Cero `"use client"` injustificado (no hay ninguno)
  - [x] Dependencias añadidas están todas previstas en `design.md` §Versiones fijadas
- C4 — Verificación real
  - [x] `npm run typecheck` exit 0
  - [x] `npm run lint` exit 0, cero warnings ESLint (warning informativo de `next lint` deprecation no cuenta — no es del linter)
  - [x] `npm test` > 0 tests (1) y todos verdes
  - [x] `npm run build` exit 0
  - [x] Tests usan fixtures reales / no mocks de filesystem (N/A — esta feature no tiene loader de contenido)
- C6 — SDD
  - [x] `specs/scaffold_nextjs/{requirements,design,tasks}.md` presentes
  - [x] `requirements.md` en EARS
  - [x] Tasks 16/16 `[x]`
  - [x] Cada `R<n>` cubierto por test concreto (R20/R21/R26) o smoke documentado en `progress/impl_scaffold_nextjs.md` (resto)

Checkpoints no aplicables a esta feature: C5 (cierre de sesión — lo gestiona el leader, no el reviewer), C7 (calidad UI — no hay UI propia aún, llega con features 2/4/6/7).

## Hallazgos

Cero bloqueantes. Cero menores.

Observaciones informativas (no son hallazgos, solo contexto):

- `vitest.config.ts` incluye `esbuild: { jsx: "automatic" }` no previsto literalmente en el design pero documentado por el implementer en `progress/impl_scaffold_nextjs.md` §Notas como ajuste técnico necesario para alinear el runtime JSX de Vitest con React 19 (sin él, el smoke test rompe con `ReferenceError: React is not defined`). No altera ningún requirement ni decisión arquitectónica. Acepto la desviación.
- `tsconfig.json` incluye `"allowJs": true` no listado en el design literal pero documentado por el implementer (Next 15 lo añade automáticamente en el primer build). Acepto.
- Warning de `next lint deprecation`: explícitamente aceptado en `design.md` §Riesgos conocidos.
- Warning de Tailwind "No utility classes": esperado para el scaffold (será resuelto en feature 2). No bloqueante.

## Recomendación al leader

**Marcar `scaffold_nextjs` (id 1) como `done` en `feature_list.json` y pasar a la feature 2 `design_system`** siguiendo el flujo SDD: lanzar `spec_author` para redactar `specs/design_system/{requirements,design,tasks}.md` y parar en la puerta de aprobación humana antes de implementar.
