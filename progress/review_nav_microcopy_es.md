# Review nav_microcopy_es

## Veredicto
APPROVE

## Trazabilidad R<n> → verificación

- R1 (`nav[0]` = `{label:"Trabajo", href:"/work"}`) → `src/lib/site-config.ts:42` + `tests/site-config.test.ts:7` (`toEqual({ label: "Trabajo", href: "/work" })`) — PASS
- R2 (`nav[1]` = `{label:"Sobre mí", href:"/about"}`) → `src/lib/site-config.ts:43` + `tests/site-config.test.ts:8` — PASS
- R3 (`nav[2]` = `{label:"Contacto", href:"/contact"}`) → `src/lib/site-config.ts:44` + `tests/site-config.test.ts:9` — PASS
- R4 (`role === "Diseñador Multimedia y Editor"`) → `src/lib/site-config.ts:25` + `tests/site-footer.test.tsx:54-58` (`it "renders the role text in the footer"` con `expect(footer.textContent).toContain(SITE_CONFIG.role)` — assertion por referencia consume el literal nuevo) — PASS
- R5 (hrefs `/work`, `/about`, `/contact` intactos) → `src/lib/site-config.ts:42-44` + `tests/site-config.test.ts:7-9` (los `toEqual` fijan los hrefs explícitamente) — PASS
- R6 (`name`, `email`, `social.*.handle/url` intactos) → `src/lib/site-config.ts:24,26,29-39` + `tests/site-config.test.ts:12-21` (`exports a non-empty email…`, `exports instagram, vimeo, linkedin…`) y `tests/site-footer.test.tsx:34-52` (3 social links validados) — PASS
- R7 (link a `/` con `aria-label="${name} — Inicio"`) → `src/components/site-header/SiteHeader.tsx:14` (`` `${SITE_CONFIG.name} — Inicio` ``); cobertura indirecta vía `tests/site-header.test.tsx:146-157` (`reads identity strings from SITE_CONFIG`) — PASS (literal exacto verificado por lectura del archivo; los tests existentes no rompen el render del link)
- R8 (`<nav>` desktop `aria-label="Principal"`) → `src/components/site-header/SiteNav.tsx:67` + `tests/site-header.test.tsx:31` (`getByRole("navigation", { name: /principal/i })`) — PASS
- R9 (botón hamburguesa `aria-label="Abrir menú de navegación"`) → `src/components/site-header/SiteNav.tsx:94` + `tests/site-header.test.tsx:84,93,110,129` (4 ocurrencias `/abrir menú de navegación/i`) — PASS
- R10 (dialog `aria-label="Navegación principal móvil"`) → `src/components/site-header/SiteNav.tsx:109` + `tests/site-header.test.tsx:97-98,120,133-135,142` (`getByRole("dialog", { name: /navegación principal móvil/i })`) — PASS
- R11 (botón close `aria-label="Cerrar menú de navegación"`) → `src/components/site-header/SiteNav.tsx:124`; sin assertion literal explícita, pero el botón se renderiza dentro del dialog testado (`tests/site-header.test.tsx:97-104`) y participa en el focus trap (`tests/site-header.test.tsx:106-123`, Escape cierra el panel). Verificación por lectura del archivo + presencia en el DOM testado — PASS (cobertura indirecta aceptable; el spec no exige assertion literal en R11)
- R12 (`<nav>` mobile `aria-label="Principal móvil"`) → `src/components/site-header/SiteNav.tsx:132`; sin assertion literal, pero el `<nav>` mobile existe dentro del dialog testado (`tests/site-header.test.tsx:102-103,125-144`, los 3 links del overlay se verifican y se clickean). Verificación por lectura + tests del dialog — PASS (idem R11, cobertura indirecta aceptable)
- R13 (footer renderiza `"Escribime"`) → `src/components/site-footer/SiteFooter.tsx:20-22` + `tests/site-footer.test.tsx:60-64` (`renders 'Escribime' heading in the contact block`) — PASS
- R14 (tests de site-config asertan ES) → `tests/site-config.test.ts:5-10` — PASS
- R15 (site-header con labels ES y `/abrir menú de navegación/i`) → `tests/site-header.test.tsx:34-36,43-45,56-63,69-77,84,93,110,129` — PASS
- R16 (site-header con `/navegación principal móvil/i`) → `tests/site-header.test.tsx:97-98,120,133-135,142` — PASS
- R17 (site-header con `/principal/i`) → `tests/site-header.test.tsx:31` — PASS
- R18 (site-footer asserta literal `"Escribime"`) → `tests/site-footer.test.tsx:60-64` — PASS
- R19 (literales EN actualizados a ES en los 3 tests nombrados; sin tests fuera de R14–R18) → confirmado por diff: solo cambian aserciones existentes + 1 test nuevo en footer (autorizado por R18). `tests/layout-skip-link.test.tsx` no se toca. — PASS
- R20 (no se modifican `src/app/layout.tsx` ni `tests/layout-skip-link.test.tsx` en esta sesión) → `layout.tsx` sigue con `lang="en"` y `Skip to content` (líneas 24, 32). Las modificaciones de `layout.tsx` que muestra `git status` provienen de features previas (`design_system` / `error_pages`), no de esta. `tests/layout-skip-link.test.tsx` no aparece tocado por esta feature y pasa verde (3/3). — PASS
- R21 (sin nuevas dependencias) → `package.json` no fue tocado en esta sesión (las modificaciones vs HEAD son de features previas, no de nav_microcopy_es). — PASS
- R22 (sin archivos nuevos en `src/` ni en `tests/` por esta feature) → los 7 archivos editados son exactamente los listados en design.md y tasks.md. Los `??` (untracked) en `git status` para `src/components/`, `src/lib/`, `tests/...` corresponden a features anteriores aún sin commitear; nav_microcopy_es solo editó archivos preexistentes en su carpeta. — PASS
- R23 (`./init.sh` exit 0) → verificado en este review: typecheck OK, lint OK (0 warnings/errors), build implícito, 68/68 tests verdes en 12 archivos. — PASS

## Verificación del entorno

- `./init.sh`: PASS
- typecheck: PASS
- lint: PASS (`✔ No ESLint warnings or errors`; warning de deprecación de `next lint` es de la herramienta, no del código)
- tests: 68 passed / 68 (12 archivos), coincide con el contador del implementer
  - `tests/content-schema.test.ts` (9), `tests/content-loader.test.ts` (12), `tests/stack.test.tsx` (4), `tests/container.test.tsx` (5), `tests/site-footer.test.tsx` (7), `tests/error-page.test.tsx` (6), `tests/site-header.test.tsx` (9), `tests/site-config.test.ts` (4), `tests/design-tokens.test.ts` (3), `tests/layout-skip-link.test.tsx` (3), `tests/scaffold.test.tsx` (1), `tests/not-found.test.tsx` (5)
- build: cubierto por `./init.sh` (no falla)
- Aviso menor: jsdom emite `Error: Not implemented: navigation (except hash changes)` en `site-header.test.tsx` (test "closes the panel when clicking a nav link inside it"). Es preexistente del runner por click en `<a href="/work">` — no es regresión de esta feature, el test pasa.

## Greps de control

- `grep -nE '"(Work|About|Contact)"' src/lib/site-config.ts` → vacío
- `grep -nE '(Home|Open navigation|Close navigation|Mobile primary|Primary)' src/components/site-header/SiteHeader.tsx src/components/site-header/SiteNav.tsx` → vacío
- `grep -nE '(Get in touch|Multimedia Designer)' src/components/site-footer/SiteFooter.tsx src/lib/site-config.ts` → vacío
- `grep -rnE '"(Home|Open navigation|Close navigation|Get in touch|Multimedia Designer|Mobile primary|Primary)"' src/` → vacío
- `grep -nE 'console\.log|TODO|FIXME|was:|// EN|// inglés' <7 archivos del scope>` → vacío

No quedan strings en inglés visibles al usuario en los 4 archivos de código del scope. Los identificadores técnicos (URLs `/work`, `/about`, `/contact`; claves de objeto; labels de socials "Instagram", "Vimeo", "LinkedIn" — nombres propios; `aria-modal="true"`; `role="dialog"`) no caen en la prohibición porque no son microcopy visible localizable.

## Observaciones

- **Política ES respetada**: todo microcopy visible (`role` en footer, labels de nav desktop y mobile, sufijo "Inicio" del aria-label del link al home, aria-labels de los 2 `<nav>` y los 2 botones, aria-label del dialog, encabezado "Escribime" del footer) está en español natural rioplatense. Decisiones del design.md aplicadas literalmente (voseo en "Escribime", infinitivo en aria-labels, sustantivos en labels de nav).
- **Sin colaterales**: no se han tocado `not-found.tsx`, `error.tsx`, `layout.tsx` (modificaciones vs HEAD son de features previas), `Container`, `Stack`, `globals.css`, `tokens.css`. Solo los 3 archivos de test listados se modifican (`site-config.test.ts`, `site-header.test.tsx`, `site-footer.test.tsx`); `layout-skip-link.test.tsx` intacto.
- **Sin deps nuevas**: `package.json` no se tocó en esta sesión (las mods vs HEAD son de scaffolding previo).
- **Limpieza**: sin `console.log`, sin TODOs/FIXMEs, sin comentarios de transición (`// was: Work`).
- **A11y preservada**: los aria-labels traducidos siguen siendo descriptivos y consistentes con el patrón ARIA-APG en español. Distinción desktop vs mobile mantenida (`Principal` vs `Principal móvil`; `Navegación principal móvil` para el dialog). Focus trap, `aria-expanded`, `aria-controls`, `aria-current` intactos.
- **Cobertura R11/R12**: ambos requirements quedan verificados por presencia en el DOM testado (el dialog y su contenido son interactuados en tests de apertura, Escape y click en link) más lectura directa del archivo. El spec no exige assertion literal sobre estos aria-labels; aceptable.
- **Deuda registrada para futura feature**: `src/app/layout.tsx` mantiene `lang="en"` (línea 24) y `"Skip to content"` (línea 32) por decisión explícita (Decisión 5, R20). Se recomienda crear una feature dedicada de i18n del layout (`lang="es"` + skip link traducido + reevaluación SEO de idioma) antes de cerrar la deuda i18n del sitio.
- **Cross-feature**: el acceptance original de `home_page` (id 6) cita `"Multimedia Designer & Editor"` como literal en el hero. Tras esta feature, la fuente de verdad pasa a ser `SITE_CONFIG.role = "Diseñador Multimedia y Editor"`. Cuando se redacte el spec de `home_page`, el implementer debe consumir `SITE_CONFIG.role`, no copiar el literal del acceptance (ya documentado en Decisión 1 del design).

## Cambios requeridos

Ninguno. Veredicto APPROVE.
