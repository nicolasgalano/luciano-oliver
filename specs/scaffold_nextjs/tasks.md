# scaffold_nextjs — Tasks

> Checklist secuencial. Cada task es un paso atómico ejecutable por el
> implementer y referencia el/los requirement(s) que cubre.

- [x] T1 — Crear `package.json` en la raíz con:
  - `name`, `private: true`, `engines.node: ">=20"`.
  - `scripts`: `dev`, `build`, `start`, `lint`, `typecheck`, `test` (ver `design.md`).
  - `dependencies`: `next@^15.0.0`, `react@^19.0.0`, `react-dom@^19.0.0`.
  - `devDependencies`: `typescript@^5.4.0`, `@types/react@^19.0.0`, `@types/react-dom@^19.0.0`, `@types/node@^20.0.0`, `tailwindcss@^3.4.0`, `postcss@^8.4.0`, `autoprefixer@^10.4.0`, `eslint@^8.57.0`, `eslint-config-next@^15.0.0`, `prettier@^3.3.0`, `vitest@^2.0.0`, `@testing-library/react@^16.0.0`, `@testing-library/jest-dom@^6.4.0`, `jsdom@^25.0.0`.
  Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] T2 — Ejecutar `npm install` para generar `package-lock.json`. Sin cambios manuales al lockfile. Cubre: R7, R8, R9 (verificación).

- [x] T3 — Crear `tsconfig.json` en la raíz con `compilerOptions.strict: true`, `paths: { "@/*": ["./src/*"] }`, plugin `next`, `include` cubriendo `next-env.d.ts`, `src/**/*`, `tests/**/*`, `.next/types/**/*.ts` (ver firma en `design.md`). Cubre: R10, R11, R12.

- [x] T4 — Crear `next.config.ts` en la raíz exportando por defecto un objeto `NextConfig` vacío (`{}`). Sin claves `experimental` ni `unstable_*`. Cubre: R13, R14.

- [x] T5 — Crear `tailwind.config.ts` en la raíz con `content: ["./src/**/*.{ts,tsx,mdx}"]` y `theme.extend: {}`. Cubre: R15.

- [x] T6 — Crear `postcss.config.mjs` en la raíz declarando `tailwindcss` y `autoprefixer` como plugins. Cubre: R16.

- [x] T7 — Crear `src/styles/globals.css` con las tres directivas `@tailwind base; @tailwind components; @tailwind utilities;`. Cubre: R17.

- [x] T8 — Crear `.eslintrc.json` en la raíz extendiendo `next/core-web-vitals` y `next/typescript`. Cubre: R18.

- [x] T9 — Crear `.prettierrc.json` en la raíz con `semi: true`, `singleQuote: false`, `trailingComma: "all"`, `printWidth: 100`. Cubre: R24.

- [x] T10 — Crear `.gitignore` en la raíz cubriendo `node_modules`, `.next`, `dist`, `.env*`, `coverage`, `*.log`. Cubre: R19.

- [x] T11 — Crear `src/app/layout.tsx` que importa `@/styles/globals.css` y exporta por defecto un Root Layout `<html lang="en"><body>{children}</body></html>`. Cubre: R20.

- [x] T12 — Crear `src/app/page.tsx` que exporta por defecto un Server Component renderizando `<main><h1>Luciano Oliver</h1></main>` (placeholder; será sustituido por la feature 6). Cubre: R21.

- [x] T13 — Crear `vitest.config.ts` en la raíz con `environment: "jsdom"`, `globals: true`, `setupFiles: ["./tests/setup.ts"]` y alias `"@" → ./src`. Cubre: R25.

- [x] T14 — Crear `tests/setup.ts` importando `@testing-library/jest-dom/vitest`. Cubre: R25.

- [x] T15 — Crear `tests/scaffold.test.tsx` con un test `it("renders the scaffold home page with non-empty main")` que monta `HomePage` (import desde `@/app/page`) con `render()` y verifica que `screen.getByRole("main")` existe y contiene texto no vacío. Cubre: R20, R21, R26.

- [x] T16 — Verificación final: ejecutar `npm run lint`, `npm run typecheck`, `npm run build` y `npm run test` en este orden; los cuatro DEBEN terminar con exit code 0. Si alguno falla, **no marcar la feature como done**: documentar el fallo en `progress/impl_scaffold_nextjs.md` y devolver el control al leader. Cubre: R4, R5, R6, R22, R23, R26.
