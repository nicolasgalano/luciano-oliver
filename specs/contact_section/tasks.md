# Tasks — contact_section

Feature id: 11

Orden de ejecución: de T1 a T9. Cada task es atómica y referencia los
requirements que cubre. El implementer marca `[x]` al completar cada una
y no avanza a la siguiente sin haber dejado verde el subset relevante.

---

- [x] T1 — Crear `src/components/contact/CopyEmailButton.tsx` como Client
  Component (`"use client"` al tope). Props: `{ email: string }`. Estado
  interno `status: "idle" | "ok" | "error"` con `useState`. Manejador
  `handleClick`:
    - Limpia cualquier `setTimeout` pendiente almacenado en `useRef`.
    - Verifica que `navigator` y `navigator.clipboard.writeText` existen;
      si no, marca `status = "error"`.
    - Si existen, `await navigator.clipboard.writeText(email)` dentro de
      `try/catch`. Éxito → `status = "ok"`. Rechazo → `status = "error"`.
    - Arranca un nuevo `setTimeout(2000)` que setea `status = "idle"`.
  Render: `<div className="flex items-center gap-4">` con un
  `<button type="button">Copiar email</button>` y un `<span role="status"
  aria-live="polite" aria-atomic="true">` cuyo contenido depende de
  `status` (vacío en `idle`, `"¡Copiado!"` en `ok`, mensaje de fallback
  completo en `error`). Cleanup en `useEffect` que limpia el timeout al
  desmontar.
  Cubre: R5, R6, R7, R8, R9, R10, R11, R20.

- [x] T2 — Crear `src/app/contact/page.tsx` como Server Component (sin
  `"use client"`). Exporta `generateMetadata` con `title: "Contacto —
  Luciano Oliver"` y `description` que incluye `SITE_CONFIG.email` y
  menciona Instagram/Vimeo/LinkedIn (forma exacta en design.md §8).
  Exporta `default function ContactPage()` que retorna el JSX descrito
  en design.md §10:
    - `<div id="main-content">` envolviendo todo.
    - `<Container size="default">` con margen superior `mt-12 md:mt-16` y
      padding inferior `pb-16 md:pb-24`.
    - `<Stack gap="12">` separando las dos `<section>`.
    - `<section aria-label="Contacto">` con `<h1>` "Escribime", `<a
      href="mailto:${SITE_CONFIG.email}">` con tipografía display grande,
      y `<CopyEmailButton email={SITE_CONFIG.email} />`.
    - `<section aria-label="Redes sociales">` con kicker "También en" y
      `<ul>` de tres `<li><a>` (Instagram, Vimeo, LinkedIn) construido a
      partir de `SITE_CONFIG.social` siguiendo el patrón del `SiteFooter`
      (mismos `aria-label` con formato `"{Label} — {handle}"`,
      `target="_blank"`, `rel="noopener noreferrer"`).
  Sin hardcoded strings de email/handles/URLs en el JSX (todo viene de
  `SITE_CONFIG`).
  Cubre: R1, R2, R3, R4, R12, R13, R14, R15, R16, R17, R19.

- [x] T3 — Crear `tests/contact-page.test.tsx` que importe la función
  `ContactPage` desde `@/app/contact/page` y `SITE_CONFIG` desde
  `@/lib/site-config`. Tests:
    (a) `<h1>` contiene `"Escribime"` (verificación con
        `screen.getByRole("heading", { level: 1, name: "Escribime" })`).
    (b) El texto del email visible en el documento coincide con
        `SITE_CONFIG.email` (`screen.getByText(SITE_CONFIG.email)`).
    (c) Existe un `<a>` cuyo `href` es `mailto:${SITE_CONFIG.email}`.
    (d) Existen tres `<a>` con texto `"Instagram"`, `"Vimeo"`,
        `"LinkedIn"` cuyo `href` coincide con
        `SITE_CONFIG.social.{instagram,vimeo,linkedin}.url`.
    (e) Cada uno de esos tres links tiene `target="_blank"` y
        `rel` que contiene `"noopener"` y `"noreferrer"`.
    (f) También testear `generateMetadata()` devuelve `title: "Contacto —
        Luciano Oliver"` y `description` no vacío que contiene
        `SITE_CONFIG.email`.
  Cubre: R2, R3, R12, R14, R21.

- [x] T4 — Crear `tests/copy-email-button.test.tsx` con setup que mockee
  `navigator.clipboard`. Patrón sugerido en cada test relevante:

  ```ts
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  ```

  Tests (camino feliz):
    (a) Render con `<CopyEmailButton email="hello@example.com" />` muestra
        un botón cuyo nombre accesible es `"Copiar email"`.
    (b) Click en el botón invoca `writeText` exactamente una vez con
        argumento `"hello@example.com"`.
    (c) Tras click, `await screen.findByText(/copiado/i)` resuelve.
    (d) El contenedor que muestra `"¡Copiado!"` tiene atributo
        `aria-live="polite"` (verificación vía `closest("[aria-live]")`
        o `getByRole("status")` cuyo `getAttribute("aria-live")` es
        `"polite"`).

  Cubre: R5, R6, R7, R9, R22.

- [x] T5 — Agregar al mismo archivo `tests/copy-email-button.test.tsx`
  un test del temporizador con `vi.useFakeTimers()` en `beforeEach` y
  `vi.useRealTimers()` en `afterEach`:
    (a) Render, click, verificar que `"¡Copiado!"` está visible.
    (b) `act(() => { vi.advanceTimersByTime(2000); })`.
    (c) Verificar que `"¡Copiado!"` ya NO está en el DOM
        (`expect(screen.queryByText(/¡copiado!/i)).toBeNull()`).
  Cubre: R8, R24.

- [x] T6 — Agregar al mismo archivo `tests/copy-email-button.test.tsx` el
  test de fallback. Antes del render:

  ```ts
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: undefined,
  });
  ```

  (Alternativa: setear `writeText` que rechaza con
  `vi.fn().mockRejectedValue(new Error("blocked"))`; cubrir ambos casos
  en dos `it` separados refuerza R10).
    (a) Click no lanza excepción al test runner (no hace `throw`).
    (b) `await screen.findByText(/seleccion[áa] el email/i)` resuelve.
    (c) El mensaje aparece dentro del contenedor `aria-live="polite"`.
  Cubre: R10, R23.

- [x] T7 — (Opcional pero recomendado) Agregar test de click múltiple en
  `tests/copy-email-button.test.tsx`:
    (a) Render con clipboard mockeada (resuelve).
    (b) Click, esperar `"¡Copiado!"`, avanzar 1500 ms, click otra vez,
        avanzar 1500 ms más (total 3000 ms desde el primer click) y
        verificar que `"¡Copiado!"` SIGUE presente (porque el segundo
        click reinició el timer).
    (c) Avanzar 600 ms más (2100 ms desde el segundo click) y verificar
        que ya NO está.
    (d) Verificar que la etiqueta del botón sigue siendo `"Copiar email"`
        durante todo el flujo (no muta).
  Cubre: R11.

- [x] T8 — Ejecutar `./init.sh` y dejar todo verde:
    - `npm run typecheck` exit 0.
    - `npm run lint` exit 0.
    - `npm run build` exit 0. Verificar que `/contact` aparece como `○`
      (SSG estática) en el output del build.
    - `npm run test` con todos los tests verdes. Total dentro del rango
      144–148 (baseline 136 + ~8–12 nuevos).
  Si algo falla, diagnosticar y corregir antes de pasar a T9. NO
  introducir dependencias nuevas para resolver problemas (R18); si la
  Clipboard API en jsdom requiere un setup específico, resolverlo con
  `Object.defineProperty` o `vi.stubGlobal` (sin paquete extra).
  Cubre: R18, R25.

- [x] T9 — Documentar trazabilidad en `progress/impl_contact_section.md`:
  tabla `R<n> → archivo::it("...")` con el nombre exacto del test que
  cubre cada requirement. Anotar el número exacto de tests del repo tras
  esta feature y confirmar que cae en el rango 144–148.
  Cubre: todos los R definidos en `requirements.md`.
