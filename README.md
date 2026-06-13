# Luciano Oliver — Portfolio

Sitio portfolio de **Luciano Oliver**, diseñador multimedia y editor de
video. Vitrina de proyectos audiovisuales con descripciones, créditos y
reproducción embebida (YouTube / Vimeo).

> Este repositorio combina dos cosas: el **producto** (un portfolio web)
> y un **arnés de ingeniería con IA** (Spec Driven Development con
> subagentes leader / spec_author / implementer / reviewer). El arnés
> garantiza que la implementación es verificable y reproducible.

## Stack

| Pieza        | Decisión                                             |
|--------------|------------------------------------------------------|
| Framework    | Next.js 15 + App Router                              |
| Lenguaje     | TypeScript estricto                                  |
| Estilos      | Tailwind CSS + CSS custom properties                 |
| Contenido    | Archivos locales `.mdx` en `content/`, validados Zod |
| Video        | Embed YouTube (nocookie) o Vimeo (DNT)               |
| Tests        | Vitest + Testing Library                             |
| Deploy       | Vercel (estático)                                    |
| Node         | >= 20 LTS                                            |

Ver `docs/architecture.md` para detalles de la arquitectura.

## Para empezar

```bash
./init.sh
```

`init.sh` verifica el entorno (Node 20+, archivos base del arnés,
validación de `feature_list.json` y specs, typecheck, lint, tests).
Si todo está verde, abre `AGENTS.md` y sigue desde ahí.

Hasta que la feature `scaffold_nextjs` (id 1) se implemente, `init.sh`
emitirá warnings indicando que `package.json` aún no existe — eso es
esperado.

## Para usar la app (cuando esté lista)

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Editar contenido (Luciano u otra persona no técnica)

Cada proyecto vive en su propio archivo:

```
content/projects/<slug>.mdx
```

Con frontmatter del tipo:

```yaml
---
slug: client-x-summer-campaign
title: "Client X — Summer Campaign"
year: 2026
role: "Director & Editor"
client: "Client X"
category: "commercial"
videoProvider: "vimeo"
videoId: "123456789"
thumbnail: "/thumbnails/client-x.jpg"
tags: ["editing", "color", "motion"]
featured: true
summary: "30s ad shot in Buenos Aires, edited in DaVinci."
---

Cuerpo del proyecto en MDX. Aquí va la descripción larga, créditos,
behind-the-scenes, etc.
```

Para añadir un proyecto: copiar un `.mdx` existente, renombrar, ajustar
el frontmatter, escribir el cuerpo, commit, push. El deploy de Vercel
se dispara solo.

## El arnés de ingeniería

Este repo usa **Spec Driven Development** (Kiro-style) con orquestación
multi-agente. El flujo es:

```
pending → [spec_author] → spec_ready → ⏸ HUMANO → in_progress → [implementer → reviewer] → done
```

| Pilar                                  | Manifestación                                                                  |
|----------------------------------------|--------------------------------------------------------------------------------|
| **1. El repositorio ES el sistema**    | `AGENTS.md`, `init.sh`, `feature_list.json`, `specs/`, `progress/`, `docs/`    |
| **2. Orquestación multi-agente**       | `.claude/agents/leader.md`, `spec_author.md`, `implementer.md`, `reviewer.md`  |
| **3. Spec Driven Development**         | `docs/specs.md`, EARS notation, puerta de aprobación humana en `spec_ready`    |
| **4. Supervisión y mejora**            | `CHECKPOINTS.md`, hooks en `.claude/settings.json`, `tests/`                   |

### Cómo trabajar con Claude Code

1. `./init.sh` — debe terminar verde (o con los warnings esperados si todavía
   no hay `package.json`).
2. Abre Claude Code en la raíz del repo: `claude`. `CLAUDE.md` fuerza al
   modelo a actuar como `leader` (orquesta, no edita código).
3. Pídele: **«implementa la siguiente feature pendiente»**.

Lo que ocurre, en dos fases:

**Fase 1 — Spec.** El `leader` lanza un `spec_author` que escribe
`specs/<feature>/{requirements.md, design.md, tasks.md}` y deja la feature
en `spec_ready`. Luego **para y pide aprobación**.

Tú lees los tres archivos:

- `requirements.md` — qué debe hacer la feature, en EARS estricto.
- `design.md` — decisiones técnicas antes de escribir código.
- `tasks.md` — checklist de pasos discretos a ejecutar.

Cuando estés conforme, dices al chat «aprobado» (o pides cambios).

**Fase 2 — Código.** El `leader` transiciona la feature a `in_progress` y
lanza `implementer` (sigue las tasks una a una marcándolas `[x]`) y
después `reviewer` (verifica trazabilidad `R<n>` ↔ test y todas las tasks
completas).

| Archivo                                  | Quién lo escribe   | Qué contiene                                                  |
|------------------------------------------|--------------------|---------------------------------------------------------------|
| `specs/<feature>/requirements.md`        | spec_author        | EARS requirements numeradas `R1`, `R2`, ...                   |
| `specs/<feature>/design.md`              | spec_author        | Decisiones técnicas + alternativa descartada                  |
| `specs/<feature>/tasks.md`               | spec_author        | Checklist; el implementer la va marcando `[x]`                |
| `progress/current.md`                    | leader             | Plan vivo de la sesión                                        |
| `progress/impl_<feature>.md`             | implementer        | Archivos tocados + mapa `R<n> → test` + output de los tests   |
| `progress/review_<feature>.md`           | reviewer           | Checklist contra `docs/`, `specs/<feature>/` y `CHECKPOINTS.md` |
| `feature_list.json`                      | leader/implementer | `pending` → `spec_ready` → `in_progress` → `done`             |
| `progress/history.md`                    | leader             | Resumen append-only al cerrar la sesión                       |

## Estructura

```
.
├── AGENTS.md              # Mapa para agentes (divulgación progresiva)
├── CLAUDE.md              # Carga inicial — fija el rol leader
├── CHECKPOINTS.md         # Criterios de "estado final correcto"
├── feature_list.json      # Alcance: una feature a la vez
├── init.sh                # Verificación e inicialización
├── content/               # Contenido editable (proyectos, about)
│   ├── projects/<slug>.mdx
│   └── about.mdx
├── public/                # Assets estáticos
├── src/
│   ├── app/               # App Router (pages, layouts, sitemap)
│   ├── components/        # Componentes reutilizables
│   ├── lib/               # Loaders, schemas, helpers
│   └── styles/            # Tokens y globals
├── tests/                 # Vitest + Testing Library
├── specs/<feature>/       # Spec por feature (Kiro-style)
│   ├── requirements.md    # EARS notation
│   ├── design.md          # Decisiones técnicas
│   └── tasks.md           # Checklist de implementación
├── progress/
│   ├── current.md         # Sesión activa
│   └── history.md         # Bitácora append-only
├── docs/
│   ├── architecture.md    # Qué significa "buen trabajo"
│   ├── conventions.md     # Estilo, nombres, errores
│   ├── specs.md           # Proceso SDD
│   └── verification.md    # Cómo demostrar que funciona
└── .claude/
    ├── agents/            # leader, spec_author, implementer, reviewer
    └── settings.json      # Hooks que automatizan la verificación
```

## Deploy

El proyecto está pensado para Vercel.

**Verificación local previa al deploy:** correr `npm run build` (y opcionalmente
`npm start`) en la rama que se va a desplegar. Solo se publica una build que
termina con exit 0.

Pasos en Vercel:

1. Conectar el repo a Vercel.
2. Framework preset: Next.js (autodetectado).
3. Build command: `npm run build` (default).
4. Output directory: `.next` (default).
5. Sin variables de entorno necesarias.

### Variables de entorno requeridas

| Variable | Propósito | Estado |
|----------|-----------|--------|
| _(ninguna actualmente)_ | — | Sin variables de entorno necesarias |

Cuando se introduzcan variables (por ejemplo, claves de analytics o un endpoint
de formulario), agregarlas en esta tabla y en el dashboard de Vercel.

Para custom domain, configurar en Vercel y apuntar DNS.

### Auditoría Lighthouse

La auditoría Lighthouse de cierre se ejecuta localmente contra el build de
producción (`npm run build && npm start`). El script de orquestación vive en
`scripts/lighthouse-audit.mjs` y no requiere instalar dependencias adicionales
(usa `npx --yes lighthouse@latest`).

```bash
npm run build
node scripts/lighthouse-audit.mjs
```

Prerequisitos:

- Google Chrome instalado localmente (Lighthouse arranca un Chrome headless).
- Puerto 3000 libre.

El script escribe el resumen en `progress/lighthouse-results.json` (versionado,
≈ 1 KB) y guarda los reportes Lighthouse crudos en
`progress/lighthouse-raw-*.json` (ignorados por `.gitignore`).

**Nota sobre scores locales vs Vercel real.** El threshold mínimo de
Performance en local es ≥ 90 (en Vercel real se alcanza ≥ 95 fácilmente gracias
al CDN y la compresión Brotli). El resto de scores (Accessibility, Best
Practices, SEO) exigen ≥ 95 en ambos entornos.

## Feature list actual

Las features (ver `feature_list.json` para detalles) son, en orden:

1. **scaffold_nextjs** — Next.js + TS + Tailwind
2. **design_system** — tokens, tipografía
3. **content_schema** — loader + Zod
4. **site_navigation** — header + footer
5. **error_pages** — `not-found.tsx` + `error.tsx`
6. **home_page** — hero + showreel + selected work
7. **projects_grid** — `/work` (grid completa)
8. **project_detail_page** — `/work/[slug]`
9. **category_filter** — filtro por categoría
10. **about_page** — `/about`
11. **contact_section** — `/contact`
12. **seo_metadata** — OG, sitemap, robots
13. **deploy_and_lighthouse** — auditoría final
