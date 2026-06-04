# scaffold_nextjs — Requirements

> Bootstrap del proyecto Next.js 15 + TypeScript + Tailwind + ESLint + Prettier
> + Vitest. No incluye contenido ni UI propia del portfolio; solo la base
> sobre la que se construirán las features 2-13.

## User Story

Como desarrollador del portfolio de Luciano Oliver, necesito un proyecto
Next.js 15 con App Router, TypeScript estricto, Tailwind, linting y un
runner de tests funcionando, para que las features posteriores puedan
escribirse y verificarse sin reconfigurar el entorno.

---

## Requirements (EARS)

### R1
El sistema DEBE incluir un `package.json` en la raíz del repositorio con el
script `dev` que ejecuta `next dev`.

### R2
El sistema DEBE incluir en `package.json` el script `build` que ejecuta
`next build`.

### R3
El sistema DEBE incluir en `package.json` el script `start` que ejecuta
`next start`.

### R4
El sistema DEBE incluir en `package.json` el script `lint` que ejecuta
`next lint` (o `eslint .` si se usa flat config) y termina con exit code 0
sobre el código del scaffold inicial.

### R5
El sistema DEBE incluir en `package.json` el script `typecheck` que ejecuta
`tsc --noEmit` y termina con exit code 0 sobre el código del scaffold inicial.

### R6
El sistema DEBE incluir en `package.json` el script `test` que ejecuta
`vitest run` y termina con exit code 0 sobre el set de tests del scaffold
inicial.

### R7
El sistema DEBE declarar Next.js `^15.0.0` como dependencia en
`package.json`.

### R8
El sistema DEBE declarar `react` y `react-dom` en versiones compatibles con
Next.js 15 (`^19.0.0`) como dependencias en `package.json`.

### R9
El sistema DEBE declarar TypeScript `^5.0.0` como devDependency en
`package.json`.

### R10
El sistema DEBE incluir un `tsconfig.json` en la raíz con
`"compilerOptions.strict": true`.

### R11
El sistema DEBE incluir en `tsconfig.json` la entrada
`"compilerOptions.paths"` con un alias `"@/*"` resuelto a `"./src/*"`.

### R12
CUANDO un archivo TypeScript importa desde `@/lib/...`, `@/components/...`
o cualquier subruta bajo `@/`, el compilador DEBE resolver el módulo al
directorio correspondiente bajo `./src/`.

### R13
El sistema DEBE incluir un `next.config.ts` (o `next.config.mjs`) en la
raíz que exporte por defecto un objeto de configuración válido de Next.js.

### R14
El sistema NO DEBE habilitar opciones experimentales (`experimental`,
`unstable_*`) en `next.config.ts` en el scaffold inicial.

### R15
El sistema DEBE incluir un `tailwind.config.ts` en la raíz con la propiedad
`content` que cubra al menos `"./src/**/*.{ts,tsx,mdx}"`.

### R16
El sistema DEBE incluir un `postcss.config.mjs` en la raíz que declare
`tailwindcss` y `autoprefixer` como plugins de PostCSS.

### R17
El sistema DEBE incluir un archivo CSS global en `src/styles/globals.css`
con las directivas `@tailwind base;`, `@tailwind components;` y
`@tailwind utilities;`.

### R18
El sistema DEBE incluir una configuración de ESLint (`.eslintrc.json`,
`.eslintrc.js` o `eslint.config.mjs`) que extienda `next/core-web-vitals`
y `next/typescript`.

### R19
El sistema DEBE incluir un archivo `.gitignore` en la raíz que ignore las
rutas `node_modules`, `.next`, `dist` y todo archivo que coincida con
`.env*`.

### R20
El sistema DEBE incluir un archivo `src/app/layout.tsx` que exporte por
defecto un Root Layout con elementos `<html lang="en">` y `<body>` que
renderice `children`.

### R21
El sistema DEBE incluir un archivo `src/app/page.tsx` que exporte por
defecto un componente React server que renderice contenido visible (al
menos un `<main>` con texto no vacío).

### R22
CUANDO se ejecuta `npm run build` en un entorno limpio (post
`npm install`), el comando DEBE terminar con exit code 0.

### R23
CUANDO se ejecuta `npm run typecheck` en un entorno limpio (post
`npm install`), el comando DEBE terminar con exit code 0.

### R24
El sistema DEBE incluir un archivo `prettier` config (`.prettierrc`,
`.prettierrc.json` o `prettier.config.mjs`) con las opciones del estándar
del proyecto: comillas dobles, semicolons, trailing commas multilínea,
ancho de línea 100.

### R25
El sistema DEBE incluir un archivo de configuración de Vitest
(`vitest.config.ts`) que registre `@testing-library/jest-dom` y use
entorno `jsdom`.

### R26
El sistema DEBE incluir al menos un test en `tests/` que valide la
disponibilidad del entorno de testing (smoke test: renderiza
`src/app/page.tsx` o un componente trivial y verifica DOM no vacío) y
que pasa al ejecutarse `npm run test`.

---

## Cobertura del `acceptance` original

| Acceptance criterion (feature_list.json id 1)                                                | Requirement(s) |
|----------------------------------------------------------------------------------------------|----------------|
| Existe `package.json` con scripts: dev, build, start, lint, typecheck, test                  | R1, R2, R3, R4, R5, R6 |
| `tsconfig.json` con `strict: true` y paths configurados (`@/*` → `./src/*`)                  | R10, R11, R12 |
| `next.config.ts` presente y mínimo (sin opciones experimentales)                             | R13, R14 |
| Tailwind CSS configurado (`tailwind.config.ts` + `postcss.config.mjs`)                       | R15, R16, R17 |
| ESLint config extiende `next/core-web-vitals` y `next/typescript`                            | R18 |
| `.gitignore` cubre `node_modules`, `.next`, `dist`, `.env*`                                  | R19 |
| `src/app/layout.tsx` y `src/app/page.tsx` mínimos renderizan sin error                       | R20, R21, R26 |
| `npm run build` y `npm run typecheck` terminan con exit code 0                               | R22, R23 |
