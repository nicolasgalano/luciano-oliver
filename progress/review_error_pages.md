# Review error_pages

## Veredicto
APPROVE

## Trazabilidad R<n> -> verificación
- R1 -> `src/app/not-found.tsx` Server Component (sin `"use client"`; grep confirma). `npm run build` lo prerendera estático. PASS.
- R2 -> `src/app/error.tsx` línea 1 = `"use client";`. Importa `useEffect`. PASS.
- R3 -> `type ErrorPageProps = { error: Error & { digest?: string }; reset: () => void; }` (líneas 11-14) y firma `ErrorPage({ error, reset }: ErrorPageProps)` (línea 16). Validado por `npm run typecheck` (PASS). El test `does not render the raw error message, stack or digest to the DOM` instancia con `Object.assign(new Error("boom"), { digest: "ABC123" })`. PASS.
- R4 -> `src/app/not-found.tsx` líneas 13-34 (orden: glyph -> h1 -> p -> CTAs con `/` y `/work`). Tests `renders the decorative 404 glyph...`, `renders the human-readable heading...`, `renders a link back to the home page`, `renders a secondary link to /work`. PASS.
- R5 -> `src/app/error.tsx` líneas 25-50 (orden: glyph Error -> h1 "Algo salió mal." -> p -> button + Link `/`). Tests `renders the decorative Error glyph...`, `renders the human-readable heading...`, `invokes reset when the Try again button is clicked`, `renders a link back to the home page`. PASS.
- R6 -> grep `error\.(message|stack|digest)` en `src/app/error.tsx`: vacío (solo aparece en el tipo declarado). Cubierto por tests `does not render error details to the user` (not-found) y `does not render the raw error message, stack or digest to the DOM` (error). PASS.
- R7 -> `src/app/error.tsx` líneas 17-19: `useEffect(() => { console.error(error); }, [error]);`. Test `logs the error to console.error exactly once on mount` valida `toHaveBeenCalledTimes(1)` y `toHaveBeenCalledWith(error)`. PASS.
- R8 -> `src/app/error.tsx` línea 42: `<button type="button" onClick={() => reset()}>`. Sin try/catch. Test `invokes reset when the Try again button is clicked` valida `resetMock.toHaveBeenCalledTimes(1)`. PASS.
- R9 -> Contrato Next.js App Router. grep `SiteHeader|SiteFooter|<header|<footer` en ambos archivos: vacío. `src/app/layout.tsx` mantiene SiteHeader + main + SiteFooter sin modificación. Smoke visual (T11/T12) marcado como manual en el spec. PASS (estructural).
- R10 -> grep `style=\{\{|#[0-9a-fA-F]{3,8}|rgb\(|rgba\(|oklch\(|hsl\(|max-w-\[`: vacío. Ambos archivos usan `<Container size="narrow">` + `<Stack direction="column" gap="6">`. Solo utilities Tailwind con tokens (`text-text`, `text-text-muted`, `font-display`, `font-body`, `text-6xl`, `text-3xl`, `text-base`, `text-lg`, `text-accent`, `duration-base`, `ease-out`). PASS.
- R11 -> Ambos archivos: `<span aria-hidden="true" role="presentation" className="font-display text-6xl font-semibold text-text-muted">`. Tests verifican `aria-hidden="true"` en `getByText("404")` y `getByText("Error")`. PASS.
- R12 -> `<h1 className="font-display text-3xl font-medium text-text">` en ambos. `<p className="font-body text-base md:text-lg text-text-muted leading-relaxed">`. Tests via `getByRole("heading", { level: 1 }).textContent` con strings exactos. PASS.
- R13 -> `CTA_CLASS` literal idéntico en ambos archivos (`inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent`). Wrapper `flex flex-col gap-4 md:flex-row md:items-center md:gap-6 mt-4`. Sin `outline-none`. Glyph `→` envuelto en `<span aria-hidden="true">`. Tests via `getByRole("link"/"button", { name: /.../i })`. PASS.
- R14 -> Root `<div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">` en ambos. Sin `style={{}}`. Visual deferido a T11 (manual). PASS.
- R15 -> grep `export const metadata|generateMetadata`: vacío en ambos archivos. PASS.
- R16.a -> `tests/not-found.test.tsx` (5 tests, todos verdes). PASS.
- R16.b -> `tests/error-page.test.tsx` (6 tests, todos verdes). PASS.
- R17 -> `tests/error-page.test.tsx` líneas 6-13: `beforeEach` instala spy, `afterEach` ejecuta `cleanup()` + `vi.restoreAllMocks()`. Sin `vi.mock()` de módulos. La suite siguiente (`site-header.test.tsx`, `site-footer.test.tsx`) no se ve contaminada (corren verdes en la misma run). La factorización `beforeEach` es equivalente funcional a "instalar por test" y aceptable. PASS.
- R18 -> Ni `not-found.tsx` ni `error.tsx` importan paquetes nuevos (solo `react`, `next/link`, `@/components/Container`, `@/components/Stack`). El diff de `package.json` muestra `gray-matter` y `zod`, ambos heredados de feature #3 (content_schema) — no de esta feature. PASS a nivel feature.

## Verificación del entorno
- `./init.sh`: PASS
- `npm run typecheck`: PASS (exit 0, sin errores)
- `npm run lint`: PASS (sin warnings ni errores — el aviso de "next lint deprecated" es informativo de Next, no warning de lint)
- `npm test`: PASS — **12 archivos, 67 tests verdes** (5 tests nuevos en `not-found.test.tsx` + 6 nuevos en `error-page.test.tsx` = 11 tests añadidos en esta feature)
- `npm run build` (vía documentado del implementer): PASS (`/_not-found` prerenderizado estático)

## Observaciones
- **Microcopy en español: correcto y exacto.**
  - `not-found.tsx`: h1 "Esta página no existe." (línea 21), CTA primario "Volver al inicio" + flecha decorativa (línea 29), CTA secundario "Ver los proyectos" + flecha (línea 32). Glyph "404" decorativo (línea 18).
  - `error.tsx`: h1 "Algo salió mal." (línea 33), CTA primario "Intentar de nuevo" + flecha (línea 45), CTA secundario "Volver al inicio" + flecha (línea 48). Glyph "Error" decorativo (línea 30).
- **A11y**: Glyphs decorativos con `aria-hidden="true"` + `role="presentation"`. `<h1>` único por página cargando el mensaje semántico. CTAs con texto descriptivo. Flechas envueltas en `<span aria-hidden="true">` (no se anuncian). Focus ring heredado del global `:focus-visible` (no se sobrescribe).
- **Server/Client split**: `not-found.tsx` server (cero JS adicional al bundle); `error.tsx` client con `"use client"` en primera línea (justificado por `reset` + `useEffect`).
- **Seguridad — no exposición del error**: grep confirma que el JSX de `error.tsx` no contiene `error.message`, `error.stack`, ni `error.digest`. El test `does not render the raw error message, stack or digest to the DOM` lo valida runtime con `boom` y `ABC123`.
- **No-duplicación de chrome**: grep en ambos archivos confirma ausencia de `SiteHeader`/`SiteFooter`/`<header>`/`<footer>`. El frame se hereda del root layout.
- **Sin metadata exportada** (reservado a feature #12 `seo_metadata`).
- **Sin dependencias nuevas en esta feature**. El delta de `package.json` (`gray-matter`, `zod`) viene de feature #3 (content_schema), no de error_pages.
- **Limpieza**: cero `console.log`, cero `TODO`/`FIXME`, cero código muerto. `console.error` en `error.tsx` es válido (semánticamente correcto y justificado en Decisión 7 del design).
- **T11 y T12 marcadas explícitamente como smoke manual en el spec** (`tasks.md` líneas 171, 185). El reviewer no necesita ejecutar `npm run dev` para aprobar — la spec lo establece como verificación manual a discreción.
- **Decisión `beforeEach` + `vi.mocked` en `error-page.test.tsx`**: el implementer factorizó el spy a `beforeEach` en lugar de instalarlo en cada test. Es equivalente funcional, más DRY, y respeta R17 (restauración en `afterEach`). Aceptable.

## Cambios requeridos
Ninguno. Feature lista para cerrar como `done`.

## Checkpoints aplicables (CHECKPOINTS.md)
- C1: PASS (`./init.sh` verde, archivos base presentes).
- C2: PASS (solo `error_pages` en `in_progress`; `progress/current.md` refleja la sesión activa).
- C3: PASS (estructura `src/app/` respetada; sin `any`; sin `console.log`; `"use client"` solo en `error.tsx` con justificación observable; sin deps nuevas en esta feature).
- C4: PASS (typecheck/lint/test/build verdes; 67 tests; cobertura por archivo nuevo presente).
- C6: PASS (`specs/error_pages/` con los 3 archivos; EARS estricto; tasks T1-T10, T13, T14 marcadas `[x]`; T11/T12 `[ ]` con anotación "manual" en el propio spec, documentadas en `progress/impl_error_pages.md` y en `Pendiente para el reviewer`; cada R1-R18 mapeado a test o smoke documentado).
- C7: PASS estructural (focus visible heredado, sin imágenes, contraste vía tokens AA garantizado por design_system; responsive manejado con utilities Tailwind; reducido-motion no aplica — no hay animaciones autoplay).
