# CHECKPOINTS — Evaluación del estado final

> En sistemas multi-agente no se evalúa el camino, se evalúa el destino.
> Estos son los checkpoints objetivos que un juez (humano o IA) puede usar
> para decidir si el proyecto está sano.

## C1 — El arnés está completo

- [ ] Existen los 4 archivos base: `AGENTS.md`, `init.sh`, `feature_list.json`,
      `progress/current.md`.
- [ ] Existen los 4 docs: `docs/architecture.md`, `docs/conventions.md`,
      `docs/specs.md`, `docs/verification.md`.
- [ ] `./init.sh` termina con exit code 0.

## C2 — El estado es coherente

- [ ] Como mucho una feature en `in_progress` en `feature_list.json`.
- [ ] Toda feature `done` tiene tests asociados que pasan.
- [ ] `progress/current.md` está vacío o describe la sesión activa
      (no contiene basura de sesiones anteriores).

## C3 — El código respeta la arquitectura

- [ ] `src/` solo contiene los módulos previstos en `docs/architecture.md`
      (`app/`, `components/`, `lib/`, `styles/`).
- [ ] Cero `any` sin justificación en comentario.
- [ ] Cero `console.log` ni `// TODO` sin contexto.
- [ ] Cero `"use client"` sin razón observable (estado, evento, API browser).
- [ ] No hay dependencias añadidas al `package.json` sin discusión documentada
      (estado `blocked` previo).

## C4 — La verificación es real

- [ ] `tests/` tiene al menos un test por módulo no-trivial en `src/lib/`
      y al menos uno por componente interactivo en `src/components/`.
- [ ] Los tests usan **fixtures reales** en `tests/fixtures/`, no mocks de
      filesystem.
- [ ] `npm run typecheck` termina con exit code 0 y cero warnings.
- [ ] `npm run lint` termina con exit code 0 y cero warnings.
- [ ] `npm test` muestra > 0 tests y todos verdes.
- [ ] `npm run build` termina con exit code 0 y cero warnings de Next.

## C5 — La sesión se cerró bien

- [ ] No hay archivos sin trackear sospechosos (`*.tmp`, `.DS_Store`,
      `next/` fuera del `.gitignore`).
- [ ] `progress/history.md` tiene una entrada por la última sesión.
- [ ] La última feature trabajada está reflejada en su estado correcto.

## C6 — Spec Driven Development

- [ ] Toda feature con `"sdd": true` en estado `spec_ready`, `in_progress`
      o `done` tiene su carpeta `specs/<name>/` con los 3 archivos:
      `requirements.md`, `design.md`, `tasks.md`.
- [ ] `requirements.md` usa EARS estricto (ver `docs/specs.md`).
- [ ] Toda feature `done` con `"sdd": true` tiene todas sus tasks marcadas
      `[x]` en `tasks.md`.
- [ ] Cada `R<n>` de `requirements.md` está cubierto por al menos un test
      concreto en `tests/` o un smoke test documentado en
      `progress/impl_<feature>.md`.

## C7 — Calidad de UI (específico de este proyecto)

- [ ] Foco visible en todos los elementos interactivos.
- [ ] Alt text en toda imagen no decorativa.
- [ ] Sin errores ni warnings en consola del browser en producción.
- [ ] Responsive verificado en 360px, 768px, 1280px (documentado en smoke test).
- [ ] Contraste AA mínimo en todo texto.
- [ ] `prefers-reduced-motion` respetado (autoplay de video desactivado).

---

**Cómo usar este archivo:** un agente revisor (`.claude/agents/reviewer.md`)
recorre cada checkbox, marca `[x]` o `[ ]`, y rechaza el cierre de sesión
si quedan boxes vacíos en C1-C7.
