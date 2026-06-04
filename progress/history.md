# Bitácora histórica (append-only)

> Cada vez que se cierra una sesión, su resumen se añade aquí.
> No edites entradas anteriores. Solo añades al final.

---

## 2026-06-03 — Repurpose del repositorio

- **Agente:** leader (Claude Opus 4.7)
- **De:** template didáctico `notes-cli` (Python).
- **A:** `luciano-oliver-portfolio` (Next.js 15 + TypeScript + App Router, Tailwind, contenido MDX local, embeds YouTube/Vimeo).
- **Cambios:**
  - **Wipeados:** `specs/cli_recent/`, todos los `progress/*.md` específicos del template (explore_*, impl_*, review_*), `.DS_Store`.
  - **Reescritos:** `feature_list.json`, `README.md`, `init.sh` (Python → Node 20+ con typecheck/lint/test), `docs/architecture.md`, `docs/conventions.md`, `docs/verification.md`, `CHECKPOINTS.md`.
  - **Actualizados:** `docs/specs.md` (ejemplos EARS y tasks ahora apuntan a `/work` y `<ProjectsGrid>`), `.claude/settings.json` (hooks y permisos para npm/Next).
  - **Conservados intactos:** `.claude/agents/*.md` (procesos stack-agnósticos), `CLAUDE.md`, `AGENTS.md`.
- **Decisiones de stack** tomadas con el humano vía AskUserQuestion:
  - Framework: Next.js + TypeScript.
  - Video: embed YouTube/Vimeo (no self-hosting).
  - Contenido: archivos locales (MDX en `content/`).
- **Refinamiento post-review del feature_list** (mismo día, segunda iteración):
  - Resolución de inconsistencia home vs `/work`: home = hero + showreel + selected work (consume `featured: true`); `/work` = grid completa. Feature 5 `home_hero_reel` renombrada a feature 6 `home_page` con scope ampliado.
  - Insertada feature 5 `error_pages` (404 + runtime error con diseño consistente, dentro del shell del sitio).
  - Renumeración mecánica de 5→6, 6→7, ..., 12→13.
- **Estado al cerrar:** 13 features en `pending`, todas con `sdd: true`. La feature 1 (`scaffold_nextjs`) está lista para entrar en SDD. `./init.sh` verde (con dos warnings esperados sobre `package.json` que desaparecen al implementar feature 1).
- **Siguiente sesión:** abrir Claude Code en este repo y decir «implementa la siguiente feature pendiente». El leader lanzará `spec_author` para feature 1 y se detendrá en `spec_ready` esperando aprobación humana del spec.

---

## 2026-06-04 — scaffold_nextjs (id 1)

- **Agentes:** leader (Claude Opus 4.7), spec_author, implementer, reviewer.
- **Flujo SDD completo:** spec_author redactó `specs/scaffold_nextjs/{requirements,design,tasks}.md` (26 requisitos EARS, 16 tasks); humano aprobó el spec; implementer ejecutó T1..T16; reviewer aprobó la entrega y recomendó marcar `done`.
- **Entregables principales:** `package.json` (Next 15 + React 19 + TypeScript 5 estricto), `tsconfig.json` (strict + alias `@/* → ./src/*`), `next.config.ts` mínimo, Tailwind v3.4 (`tailwind.config.ts` + `postcss.config.mjs` + `src/styles/globals.css`), ESLint legacy (`.eslintrc.json` con `next/core-web-vitals` + `next/typescript`), Prettier, `src/app/layout.tsx` (RootLayout) y `src/app/page.tsx` (placeholder), Vitest + jsdom + jest-dom y smoke test `tests/scaffold.test.tsx`.
- **Trazabilidad:** 26/26 requirements cubiertos (R20/R21/R26 por test concreto; R1..R19 y R22..R25 por inspección + comandos toolchain con exit 0). Detalle en `progress/impl_scaffold_nextjs.md` §Trazabilidad y en `progress/review_scaffold_nextjs.md`.
- **Checks finales (todos verdes, exit 0):** `./init.sh` (`[OK] Entorno listo`), `npm run typecheck`, `npm run lint` (`✔ No ESLint warnings or errors`), `npm run test` (1/1 passed), `npm run build` (4 páginas estáticas generadas).
- **Informes:** `progress/impl_scaffold_nextjs.md` (implementación) y `progress/review_scaffold_nextjs.md` (review — veredicto APROBADO, cero bloqueantes, cero menores).
- **Estado al cerrar:** feature 1 `scaffold_nextjs` → `done`. Siguiente: feature 2 `design_system` (en `pending`, requiere flujo SDD).
