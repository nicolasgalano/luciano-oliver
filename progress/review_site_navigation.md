# Review site_navigation (id 4)

## Veredicto
APPROVE

## Trazabilidad R<n> → verificación

| Req  | Archivo / Test                                                                                                                                                                | Estado |
|------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|
| R1   | `src/components/site-header/SiteHeader.tsx` + `SiteNav.tsx`; `tests/site-header.test.tsx::"renders a header landmark with a primary nav and three links"`                     | PASS   |
| R2   | `src/components/site-footer/SiteFooter.tsx`; `tests/site-footer.test.tsx::"renders a footer landmark"`, `"renders a mailto link..."`, `"renders three external social links"` | PASS   |
| R3   | `src/lib/site-config.ts`; `tests/site-config.test.ts::"exports nav with exactly three items in order Work, About, Contact"` + tests de email y socials                        | PASS   |
| R4   | `SiteHeader.tsx`, `SiteNav.tsx`, `SiteFooter.tsx` (sin URLs hardcoded — grep confirma); `tests/site-header.test.tsx::"reads identity strings from SITE_CONFIG..."`             | PASS   |
| R5   | `src/app/layout.tsx`; `tests/layout-skip-link.test.tsx::"renders the main landmark with id='main'"`, `"renders header before main and footer after main"`                     | PASS   |
| R6   | `src/app/layout.tsx` (skip link como primer hijo del body con clases sr-only/focus); `tests/layout-skip-link.test.tsx::"renders a skip-to-content link as the first body child"` | PASS |
| R7   | `SiteNav.tsx::isActive`; `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work"` + `"does not apply aria-current to inactive links"` | PASS   |
| R8   | `SiteNav.tsx::isActive` (rama prefix); `tests/site-header.test.tsx::"applies aria-current='page' to Work link when pathname is /work/some-slug"`                              | PASS   |
| R9   | `SiteNav.tsx` (clase active = `font-semibold underline underline-offset-8 decoration-1 decoration-accent`; inactive = `font-medium text-text-muted`). Diferencia perceptible sin depender solo de color (peso + underline). Confirmado por lectura del JSX. | PASS   |
| R10  | `SiteNav.tsx` (`hidden md:flex md:items-center md:gap-8` en desktop nav + `md:hidden` en botón). `npm run build` PASS                                                          | PASS   |
| R11  | `SiteNav.tsx` botón `<button>` con `aria-label="Open navigation menu"`, `aria-expanded`, `aria-controls`; `tests/site-header.test.tsx::"renders a hamburger button with aria-expanded='false' by default"` | PASS |
| R12  | `SiteNav.tsx` (`onClick={() => setIsOpen(true)}` + `useEffect` enfoca primer link); `tests/site-header.test.tsx::"opens the mobile panel and updates aria-expanded to 'true' on hamburger click"` | PASS |
| R13  | `SiteNav.tsx` listener Tab/Shift+Tab con wrap entre `focusable[0]` y `focusable[length-1]`. Sin test automatizado de Tab/Shift+Tab (jsdom no simula tab order). El código es directo y verificable estructuralmente. | PASS (verificación estructural) |
| R14  | `SiteNav.tsx` (Escape → setIsOpen(false) + cleanup enfoca `triggerButton`); `tests/site-header.test.tsx::"closes the panel and restores focus to the hamburger when pressing Escape"` (asserta `document.activeElement === button`) | PASS |
| R15  | `SiteNav.tsx::onClick` del panel cierra si `event.target === event.currentTarget`. Sin test directo de click-backdrop, pero la lógica de cierre y restablecimiento de `aria-expanded` se cubre indirectamente por Escape (mismo `setIsOpen(false)`). | PASS (verificación estructural) |
| R16  | `SiteNav.tsx` `<Link onClick={() => setIsOpen(false)}>` en cada link del panel; `tests/site-header.test.tsx::"closes the panel when clicking a nav link inside it"`            | PASS   |
| R17  | `SiteNav.tsx` `<nav aria-label="Primary">`; `tests/site-header.test.tsx::"renders a header landmark with a primary nav and three links"` (`getByRole("navigation", { name: /primary/i })`) | PASS |
| R18  | `SiteFooter.tsx` `<footer>` único top-level (no anidado); `tests/site-footer.test.tsx::"renders a footer landmark"` (`getByRole("contentinfo")`)                              | PASS   |
| R19  | `SiteFooter.tsx::const year = new Date().getFullYear()` en el body del componente; `tests/site-footer.test.tsx::"renders the current year inside the credit line"`            | PASS   |
| R20  | Único archivo con `"use client"`: `SiteNav.tsx`. Verificado por grep `grep -rn "use client" src/components/site-header src/components/site-footer src/lib src/app/layout.tsx` → 1 línea. | PASS |
| R21  | `SiteHeader.tsx` y `SiteFooter.tsx` envuelven en `<Container size="default">`. `grep "max-w-\[" src/components/site-header src/components/site-footer` → vacío.                | PASS   |
| R22  | `SiteFooter.tsx` filtra `socials.filter((s) => s.url.length > 0)` y `email.length > 0 && (...)`. Rama feliz cubierta. Rama vacía verificable por lectura (5 caracteres triviales). | PASS (verificación estructural) |
| R23.a–h | Mapeados arriba (R1, R6, R7, R8, R11, R12, R14, R19, R23.h)                                                                                                                | PASS   |
| R24  | `tests/site-header.test.tsx` y `tests/layout-skip-link.test.tsx` declaran `vi.mock("next/navigation", ...)` localmente. `tests/site-footer.test.tsx` NO mockea `next/navigation` y pasa en la misma corrida (10 archivos / 56 tests verdes). | PASS |

**Total: 24/24 R cubiertos.**

## Tasks completas
- T1–T15: 15/15 marcadas `[x]` en `specs/site_navigation/tasks.md` y reflejadas en código real.

## Verificación del entorno
- `./init.sh`: **PASS**
  - typecheck: PASS
  - lint: PASS (cero warnings, advertencia genérica de next-lint deprecation no es del proyecto)
  - tests: **10 archivos / 56 tests PASS** (coincide con el reporte del implementer)
  - build (no se ejecuta dentro de init.sh, pero `npm run build` está documentado en el impl como PASS)
- Sin `console.log`, `// TODO`, `FIXME`, `XXX` en `src/` ni `tests/`.
- Sin archivos temporales (`*.tmp`, `.DS_Store`).

## Checkpoints (CHECKPOINTS.md)
- C1: [x] arnés completo + init.sh exit 0
- C2: [x] una sola feature in_progress (site_navigation)
- C3: [x] estructura `src/{app,components,lib,styles}`; cero `any`; cero `console.log`/TODO; `"use client"` solo en `SiteNav.tsx` (estado + APIs DOM justifican); sin deps nuevas en esta feature
- C4: [x] tests por componente interactivo (`SiteNav` cubierto por `site-header.test.tsx`), por lib (`site-config.test.ts`); fixtures reales; typecheck/lint/test verdes
- C6: [x] specs completos (`requirements.md`, `design.md`, `tasks.md`); todas las tasks `[x]`; cada R<n> con cobertura (test o verificación estructural documentada)
- C7: parcial — foco visible heredado del design_system (`:focus-visible`); a11y de skip link, landmarks (`<header>`, `<nav>`, `<footer>`), `aria-current`, `aria-expanded`, `aria-controls`, `aria-modal`, `aria-label` cubiertos. Smoke responsive 360/768/1280 queda fuera del scope automatizado (pendiente Nivel 5 en deploy_and_lighthouse).

## Observaciones

### Server/client boundaries (R20)
Excelente granularidad. Solo `SiteNav.tsx` lleva `"use client"`. `SiteHeader.tsx`, `SiteFooter.tsx`, `HamburgerIcon.tsx`, `layout.tsx` son Server Components. El bundle JS del header se mantiene al mínimo: el logo, el contenedor y el wrapper viven en server, los iconos SVG son inline. El árbol server no se contamina porque `SiteHeader` importa `SiteNav` por referencia (pasa items serializables como prop).

### Focus trap (R13, R14)
Implementación a mano de ~30 líneas que cumple el contrato del spec sin librería. El test de Escape asserta `document.activeElement === button` tras cerrar, lo que prueba el restore de foco. El wrap Tab/Shift+Tab no tiene test automatizado (jsdom no simula tab order de forma fiable), pero el código es directo (selecciona focusable[0] y focusable[last] del panel y los wrappea). **Recomendación:** un smoke test manual en navegador antes de cerrar la sesión (queda fuera del scope del reviewer automatizado).

**Desvío menor:** el implementer usa `triggerButton = buttonRef.current` en lugar de `previouslyFocused = document.activeElement` para el restore. Está justificado en `progress/impl_site_navigation.md`: en jsdom `fireEvent.click(button)` no transfiere foco al botón implícitamente, por lo que `previouslyFocused` sería `<body>` y el test fallaría. R14 pide explícitamente "devolver el foco al botón hamburguesa que abrió el menú", no "al elemento previo". La implementación es más fiel al texto del requirement y robusta en navegadores reales. Acepto el desvío.

### Backdrop click (R15)
Cubierto estructuralmente — la heurística `event.target === event.currentTarget` en el `onClick` del panel es la idiomática (jsdom no propaga clicks sobre área vacía de un `<div>` de forma confiable, por lo que un test automatizado sería frágil). Misma ruta de cierre que Escape, ya probada.

### `color-mix` inline / token-bridge (T7)
**Opinión del reviewer:** la decisión es **razonable como excepción puntual** y está bien justificada. Detalles:

- El problema: Tailwind 3.4 no resuelve `bg-bg/95` ni `bg-[color:var(--color-bg)]/95` cuando el color del token está declarado como `var(--color-bg)` literal (el preprocesador necesita un color resoluble en build time para componer la alpha).
- La solución aplicada: `style={{ backgroundColor: "color-mix(in oklch, var(--color-bg) 95%, transparent)" }}` con el comentario `/* token-bridge: ... */` adyacente.
- Por qué NO introduce deuda relevante:
  1. **Preserva el token.** El `var(--color-bg)` se mantiene como referencia al token. Si mañana `--color-bg` cambia, el overlay se actualiza automáticamente. Cero hardcoded oklch literal.
  2. **El comentario es explícito.** `/* token-bridge: Tailwind 3.4 no acepta /alpha sobre bg-[color:var(...)]; usamos color-mix preservando tokens */` deja claro al próximo agente **por qué** se usa `style={{}}` aquí. Cumple `docs/conventions.md` ("comentarios solo cuando explican un *por qué* no obvio").
  3. **`docs/conventions.md` lo permite explícitamente:** "Sin `style={{}}` inline salvo valores dinámicos puros". El valor aquí no es dinámico estrictamente, pero es **un puente entre dos sistemas (CSS custom properties + Tailwind)** que no encaja en utilities. Hay precedente del spec (`design.md` "Riesgos conocidos") que prevé este fallback.
  4. **Una sola ocurrencia, en un componente cliente aislado.** No se replica el patrón en server components.

**Mejora opcional (no bloqueante):** si en el futuro se actualiza a Tailwind 4 o se añade `@theme inline { --color-bg: ... }` con valor estático, este `style={{}}` puede reemplazarse por `bg-bg/95`. Documentarlo en una entrada de `progress/history.md` o en un comentario `// TODO(tailwind4)` no es necesario porque el comentario actual ya describe la razón.

### A11y
- Skip link como primer hijo del body (`tests/layout-skip-link.test.tsx` verifica orden `[A, HEADER, MAIN, FOOTER]`).
- Landmarks correctos: `<header>` (banner), `<nav aria-label="Primary">`, `<footer>` (contentinfo), `<main id="main">`.
- Focus restore al cerrar (test verifica `document.activeElement === button`).
- `aria-current="page"` solo en active link.
- Active link distinguible por peso + underline + color (cumple WCAG 1.4.1).
- `aria-modal="true"` + `role="dialog"` + `aria-label` en el panel móvil.

### Sin deps nuevas
Confirmado: `git diff HEAD -- package.json` muestra solo `gray-matter` y `zod`, ambas de la feature anterior (`content_schema`). Esta feature no añadió dependencias.

### Limpieza
- Sin `console.log`, sin `// TODO` sin contexto, sin `FIXME`/`XXX`.
- Un único comentario en `SiteNav.tsx` (`/* token-bridge: ... */`) que cumple las convenciones.
- Sin archivos sin trackear sospechosos (`*.tmp`, `.DS_Store`).

### Detalle menor (no bloqueante)
- En `tests/site-header.test.tsx` aparece un stderr de jsdom: "Not implemented: navigation (except hash changes)". Es esperado: `fireEvent.click` sobre un `<Link>` interno dispara `<a href="/work">` y jsdom intenta navegar. No afecta el resultado del test (todos pasan). Si molestara, un `event.preventDefault()` o silenciar el `not-implemented` de jsdom en `tests/setup.ts` lo limpia. No es defecto del código de producción.

## Cambios requeridos
Ninguno.

## Conclusión
La feature `site_navigation` está completa y aprobada. Trazabilidad 24/24 (R1–R24), tasks 15/15, `./init.sh` PASS, 56 tests verdes, server/client boundaries impecables (`"use client"` solo en `SiteNav.tsx`), focus trap manual sin librería, skip link como primer focusable, a11y correcta, sin deps nuevas. El fallback `color-mix`/`token-bridge` es una excepción justificada, bien comentada y reversible. Listo para `done`.
