# Verificación — Cómo demostrar que el trabajo funciona

> Regla de oro: **el agente no dice "funciona", lo demuestra**.
> Toda feature termina con evidencia ejecutable, no con afirmaciones.

## Niveles de verificación

### Nivel 1 — Typecheck (obligatorio)

```bash
npm run typecheck
```

Cero errores de TypeScript. `any` sin justificación documentada es un fail
automático. Cero errores de tipos de React (children, props, etc.).

### Nivel 2 — Lint (obligatorio)

```bash
npm run lint
```

ESLint extendido con `next/core-web-vitals` y `next/typescript`. Cero warnings.
Warnings se tratan como errores en este proyecto.

### Nivel 3 — Tests unitarios (obligatorio)

```bash
npm test
```

Toda función pública en `src/lib/` y todo componente en `src/components/` tiene
al menos un test en `tests/` que:

1. Cubre el camino feliz.
2. Cubre al menos un camino de error / estado vacío si aplica.

Stack:
- **Vitest** como runner.
- **@testing-library/react** para componentes.
- **Fixtures reales** bajo `tests/fixtures/content/` para el content layer.
  Nada de mocks del filesystem.

### Nivel 4 — Build de producción (obligatorio antes de cerrar)

```bash
npm run build
```

El build debe completarse sin errores ni warnings. Errores comunes que el
build pesca y el dev no:
- Frontmatter inválido en algún `.mdx`.
- Slug duplicado en `content/projects/`.
- Server Component importando un módulo browser-only.
- `next/image` con dimensiones faltantes.

### Nivel 5 — Smoke test manual (obligatorio para features de UI)

Antes de marcar la feature como `done`:

```bash
npm run build && npm start
```

Abre el browser en la(s) ruta(s) afectada(s) y verifica:
- Render sin errores en la consola.
- Interactividad funciona (filtros, copy-to-clipboard, navegación).
- Responsive: revisar en 360px, 768px, 1280px (DevTools).
- Foco visible al navegar con Tab.

Documenta el smoke test en `progress/impl_<feature>.md`:

```markdown
## Smoke test
- /work — grid renderiza 3 fixtures, filtro 'music-video' filtra a 1.
- /work/[slug] — slug válido muestra embed; slug 'xxx' renderiza 404.
- Foco visible navegando con Tab en mobile (375px) y desktop (1280px).
```

### Nivel 6 — Trazabilidad de requirements (obligatorio para `"sdd": true`)

Cada `R<n>` de `specs/<name>/requirements.md` debe poder mapearse a al
menos un test concreto (Vitest) o smoke test documentado. El reviewer
rechaza si falta cobertura.

El implementer documenta el mapa en `progress/impl_<name>.md`:

```markdown
## Trazabilidad
- R1 → `tests/projects-grid.test.tsx::it("renders one card per fixture")`
- R2 → `tests/projects-grid.test.tsx::it("shows empty state when zero projects")`
- R3 → smoke test: /work resaltado en nav, 3 cards visibles a 1280px
```

## Anti-patrones (no hacer)

- ❌ "He añadido el componente, debería funcionar." → falta test ejecutable o smoke documentado.
- ❌ Test que solo verifica `expect(component).toBeDefined()`. → tiene que comprobar el render concreto o el efecto observable.
- ❌ Mock del filesystem (`vi.mock("fs")`). → usa fixtures reales en `tests/fixtures/`.
- ❌ Mock de `next/image`, `next/link`, MDX. → renderiza con el runtime real o aísla el componente para no depender de él.
- ❌ Marcar la feature como `done` sin pasar `./init.sh`.
- ❌ Marcar la feature como `done` con warnings de lint o typecheck.
- ❌ Suprimir errores con `// @ts-expect-error` o `// eslint-disable` sin justificación en comentario.

## Verificación final antes de cerrar

```bash
./init.sh           # debe terminar con [OK] Entorno listo
```

`./init.sh` corre, en orden: typecheck, lint, tests. Si cualquiera de los tres
falla, el script sale con código != 0.

Si `./init.sh` está rojo, **no** marques nada como `done`. Anota el bloqueo
en `progress/current.md` con estado `blocked` en `feature_list.json`.
