# Design — contact_section

Feature id: 11

---

## 1. Decisión 1 — Granularidad del Client Component

**Decisión: Opción A. La página `/contact/page.tsx` es Server Component.
Solo el botón de copy es Client (`<CopyEmailButton>`).**

Justificación:
- `docs/architecture.md` §1 regla 1: "Server Components por defecto.
  Solo se añade `"use client"` cuando hay estado, eventos o APIs de browser."
- El único elemento que necesita estado + eventos + `navigator` es el
  botón. El heading, el `<a href="mailto:...">` y la lista de links a
  socials son markup estático.
- Aislar el Client Component al botón mantiene la página `/contact`
  como `○` SSG en el build, coherente con `/about` y la home.
- El componente Server pasa el email como prop al Client. Es la dirección
  permitida por la arquitectura (server → client con datos como props).

**Alternativa descartada — Opción B (página entera `"use client"`):**
Promovería innecesariamente todo el árbol (heading, links a socials,
metadata) al bundle de cliente. Va contra la regla de Server por defecto
y agranda el JS shipped sin razón.

---

## 2. Decisión 2 — Fallback de `navigator.clipboard`

**Decisión: Opción (b). Si la Clipboard API no está disponible o
`writeText` rechaza, mostrar un mensaje accesible en el contenedor
`aria-live="polite"`:**

```
"Tu navegador no permite copiar automáticamente. Seleccioná el email y
copialo a mano."
```

Justificación:
- (a) "Silencio" deja al usuario sin retroalimentación: ve que el botón
  no hizo nada visible y no entiende por qué.
- (c) `document.execCommand('copy')` está deprecated y no se introduce
  como fallback nuevo en 2026.
- (b) es honesta, accionable, y mantiene voseo rioplatense. El email ya
  es seleccionable como `<a href="mailto:...">` y como texto, así que la
  acción manual ("seleccioná y copialo") es factible.

**Implementación:**

```ts
const handleClick = async () => {
  try {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      throw new Error("clipboard-unavailable");
    }
    await navigator.clipboard.writeText(email);
    setStatus("ok");
  } catch {
    setStatus("error");
  }
};
```

`status` es un `"idle" | "ok" | "error"`. El render del span feedback
se decide por `status`:

- `"idle"` → no se renderiza el span (sigue existiendo el contenedor
  `aria-live="polite"` vacío para mantener el slot accesible — ver §4
  para detalle).
- `"ok"` → renderiza `"¡Copiado!"`.
- `"error"` → renderiza el mensaje de fallback completo.

---

## 3. Decisión 3 — A11y del feedback

**Decisión: span separado adyacente al botón, con `aria-live="polite"`.
El botón mantiene la etiqueta `"Copiar email"` siempre estable.**

Justificación:
- Cambiar la etiqueta del botón en el click (`Copiar email` → `¡Copiado!`)
  rompe la afordance: el usuario que mira el botón 2 segundos después no
  sabe qué hace ese botón.
- Un span hermano con `aria-live="polite"` es el patrón estándar para
  status messages no críticos. `polite` no interrumpe al SR; `assertive`
  es agresivo y no se justifica acá.
- El contenedor con `aria-live` debe estar presente en el DOM desde el
  primer render para que el SR observe los cambios (ver MDN /
  WAI-ARIA Authoring Practices). Si lo agregamos solo cuando hay mensaje,
  algunos SR no lo anunciarán.

**Markup conceptual:**

```tsx
<div className="flex items-center gap-4">
  <button type="button" onClick={handleClick}>
    Copiar email
  </button>
  <span
    role="status"
    aria-live="polite"
    aria-atomic="true"
    className="text-sm text-text-muted min-h-[1.5rem]"
  >
    {status === "ok" && "¡Copiado!"}
    {status === "error" && "Tu navegador no permite copiar automáticamente. Seleccioná el email y copialo a mano."}
  </span>
</div>
```

`role="status"` refuerza la semántica (implícito en `aria-live="polite"`
pero algunos SR antiguos lo detectan mejor con role explícito).
`aria-atomic="true"` hace que el SR lea el contenido completo del span
en cada cambio, no solo el delta.

`min-h-[1.5rem]` reserva espacio vertical para que la aparición/desaparición
no haga "saltar" el layout.

---

## 4. Decisión 4 — Email como `<a mailto:>` además del botón

**Decisión: el email se renderiza como `<a href="mailto:hello@lucianoliver.com">`
con tipografía display grande. El botón "Copiar email" es adicional, no
sustituto.**

Justificación:
- Patrón estándar: visitantes con cliente de mail nativo prefieren click;
  visitantes con webmail prefieren copiar al portapapeles. Ambas
  audiencias conviven.
- Mantiene la opción "seleccioná y copialo a mano" del fallback (R10)
  como acción factible: el `<a>` se puede seleccionar con triple-click.
- El acceptance literal pide "email destacado" — el destaque es vía
  tipografía (display, grande), no vía elemento HTML. `<a>` permite click;
  el destaque visual se logra con clases.

---

## 5. Decisión 5 — Tipografía del email

**Decisión:**

- `<h1>` "Escribime": `font-display text-4xl md:text-5xl font-semibold
  tracking-tight text-text` (mismo nivel que `/about` `<h1>`).
- Email `<a>`: `font-display text-3xl md:text-5xl font-medium text-text
  hover:text-accent transition-colors duration-base ease-out`.
- Kicker "También en": `text-xs uppercase tracking-wide text-text-muted`
  (mismo patrón que el kicker "Escribime" del `SiteFooter`).
- Links de socials: `text-base text-text-muted hover:text-text
  transition-colors duration-base ease-out` con `underline-offset-4
  hover:underline`.

El email queda visualmente como el elemento más prominente del flujo
después del `<h1>`. El `<h1>` es ligeramente más grande para mantener
jerarquía semántica.

---

## 6. Decisión 6 — Layout responsive

**Decisión: columna única siempre. Sin grid de 2 columnas.**

Justificación: coherente con `/work`, `/about`, `/work/[slug]` que son
todas columna única. La página `/contact` es corta (heading + email +
3 links), una segunda columna se vería forzada y desbalanceada.

Estructura vertical (top → bottom):

```
<h1>Escribime</h1>
<a href="mailto:...">{email}</a>
[Botón "Copiar email"] [span feedback aria-live]
---
"También en"
[Instagram] [Vimeo] [LinkedIn]   (fila horizontal en md:, columna en mobile)
```

Espaciado entre bloques con `<Stack gap="...">` del design system.

---

## 7. Decisión 7 — Iconos vs. texto puro para socials

**Decisión: texto puro. No se introducen SVGs ni librerías de iconos.**

Justificación:
- Regla del proyecto: no agregar dependencias sin discusión documentada
  (no hay entrada `blocked` en `feature_list.json` que la justifique).
- Identidad tipográfica fuerte del sitio (Geist + Inter); iconos de
  redes diluyen esa identidad.
- La estética minimalista refuerza "diseñador editorial" como
  posicionamiento. Iconos en Linktree-style trabajan en contra.
- `SiteFooter` ya renderiza los socials como texto puro; la página de
  contacto mantiene consistencia.

**Alternativa descartada — SVGs inline:**
Requeriría hardcodear paths SVG de cada marca, mantenerlos al día con
los rebrands de Meta/Vimeo/LinkedIn, y resolver versiones dark/light.
Costo de mantenimiento desproporcionado para 3 links.

---

## 8. Decisión 8 — Metadata mínima en esta feature

**Decisión: setear `generateMetadata` con `title` y `description` ahora.
SEO completo (OG image, Twitter Card, canonical, structured data) llega
en #12 `seo_metadata`.**

Justificación:
- Coherente con `/about` (que ya setea `title` + `description` mínimos
  en su `generateMetadata` y deja OG/Twitter para #12).
- Tener `title` correcto en esta feature evita que el tab del browser
  muestre `Luciano Oliver` heredado del layout sin diferenciador.
- `description` aprovecha el email del config sin esfuerzo extra.

Forma:

```ts
export function generateMetadata(): Metadata {
  return {
    title: "Contacto — Luciano Oliver",
    description: `Escribime a ${SITE_CONFIG.email} o encontrame en Instagram, Vimeo y LinkedIn.`,
  };
}
```

---

## 9. Arquitectura — archivos a crear / modificar

| Operación | Archivo                                              | Motivo                                              |
|-----------|------------------------------------------------------|-----------------------------------------------------|
| Crear     | `src/app/contact/page.tsx`                           | Página `/contact` (Server Component)                |
| Crear     | `src/components/contact/CopyEmailButton.tsx`         | Botón Client con clipboard + feedback               |
| Crear     | `tests/contact-page.test.tsx`                        | Tests de render de la página                        |
| Crear     | `tests/copy-email-button.test.tsx`                   | Tests del componente Client (mock de clipboard)     |

**Archivos que NO se tocan:**

- `src/lib/site-config.ts` (fuente de verdad — ya provee todo lo necesario).
- `src/lib/content*.ts`, `content/projects/`, `content/about.mdx`.
- `<SiteHeader>`, `<SiteFooter>`, `<SiteNav>`, `<VideoEmbed>`,
  `<ProjectCard>`, `<ProjectsGrid>`, `<ProjectDetail>`, `<CategoryFilter>`,
  `<Container>`, `<Stack>`, `<ToolsGrid>`, `<ClientsList>`.
- `next.config.ts`, `tailwind.config.ts`, `package.json`.
- `src/styles/`.
- `src/app/layout.tsx` (header + footer ya envuelven globalmente).

---

## 10. Firmas nuevas

### `src/components/contact/CopyEmailButton.tsx`

```ts
"use client";

import { useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "ok" | "error";

export type CopyEmailButtonProps = {
  email: string;
};

export function CopyEmailButton({ email }: CopyEmailButtonProps): JSX.Element;
```

Detalles internos:

- `useState<CopyStatus>("idle")`.
- `useRef<number | null>(null)` para el id del `setTimeout` (permite
  reiniciar al click múltiple — R11).
- `useEffect` con cleanup: al desmontar limpia el timeout pendiente.
- `handleClick`:
  - Si hay timeout pendiente, lo limpia.
  - Intenta `navigator.clipboard.writeText(email)`. Si la API no
    existe o `writeText` rechaza, setea `status = "error"`. Si resuelve,
    setea `status = "ok"`.
  - En ambos casos arranca un `setTimeout(2000)` que vuelve a
    `status = "idle"`.

Cubre R6, R7, R8, R10, R11.

### `src/app/contact/page.tsx`

```ts
import type { Metadata } from "next";
import type { ReactElement } from "react";

import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { CopyEmailButton } from "@/components/contact/CopyEmailButton";
import { SITE_CONFIG } from "@/lib/site-config";

export function generateMetadata(): Metadata;
export default function ContactPage(): ReactElement;
```

Estructura JSX (aproximada):

```tsx
<div id="main-content">
  <Container size="default" className="mt-12 md:mt-16 pb-16 md:pb-24">
    <Stack gap="12">
      <section aria-label="Contacto">
        <Stack gap="6">
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
            Escribime
          </h1>
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="font-display text-3xl md:text-5xl font-medium text-text hover:text-accent transition-colors duration-base ease-out"
          >
            {SITE_CONFIG.email}
          </a>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
            <CopyEmailButton email={SITE_CONFIG.email} />
          </div>
        </Stack>
      </section>

      <section aria-label="Redes sociales">
        <Stack gap="4">
          <span className="text-xs uppercase tracking-wide text-text-muted">
            También en
          </span>
          <ul className="flex flex-col gap-3 md:flex-row md:gap-6 list-none p-0">
            {socials.map((s) => (
              <li key={s.key}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} — ${s.handle}`}
                  className="text-base text-text-muted hover:text-text underline-offset-4 hover:underline transition-colors duration-base ease-out"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Stack>
      </section>
    </Stack>
  </Container>
</div>
```

Donde `socials` se arma localmente, con la misma forma que en
`SiteFooter`:

```ts
const { email, social } = SITE_CONFIG;
const socials = [
  { key: "instagram" as const, label: "Instagram", ...social.instagram },
  { key: "vimeo" as const, label: "Vimeo", ...social.vimeo },
  { key: "linkedin" as const, label: "LinkedIn", ...social.linkedin },
];
```

Cubre R1, R2, R3, R4, R5, R12, R13, R15, R16, R17.

---

## 11. Excepciones reutilizadas / añadidas

No se agregan excepciones nuevas. El componente Client maneja errores de
clipboard internamente con `try/catch` que mapea a `status = "error"`, sin
propagar (coherente con `docs/conventions.md` §Manejo de errores:
"Componentes client: errores de UX (clipboard falló, etc.) se manejan
localmente con estado, no se propagan.").

---

## 12. Tests planeados (resumen)

`tests/contact-page.test.tsx` (~5 casos):

1. `<h1>` contiene `"Escribime"`.
2. El email visible coincide con `SITE_CONFIG.email`.
3. Existe `<a href="mailto:${SITE_CONFIG.email}">`.
4. Existen tres links con texto Instagram/Vimeo/LinkedIn y `href` igual
   a los `SITE_CONFIG.social.*.url`.
5. Cada link social tiene `target="_blank"` y `rel="noopener noreferrer"`.

`tests/copy-email-button.test.tsx` (~6 casos):

1. Renderiza el botón con texto `"Copiar email"`.
2. Click invoca `navigator.clipboard.writeText` con el email pasado por props.
3. Tras click exitoso aparece `"¡Copiado!"` en el DOM.
4. El contenedor del feedback tiene `aria-live="polite"`.
5. Tras 2000 ms el feedback `"¡Copiado!"` desaparece (con `vi.useFakeTimers`).
6. Si `navigator.clipboard` es undefined (o `writeText` rechaza), el
   click no lanza y aparece el mensaje de fallback en el contenedor
   `aria-live="polite"`.

Total esperado: ~11 tests nuevos. Baseline 136 → ~147 post-feature.
Rango aceptado en R25: 144–148.

---

## 13. Riesgos y mitigaciones

| Riesgo                                                                     | Mitigación                                                                                                  |
|----------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| `navigator.clipboard` no existe en jsdom por defecto                       | El test mockea `Object.defineProperty(navigator, "clipboard", ...)` o `vi.stubGlobal`. Documentar en T-tests.|
| `setTimeout` real ralentiza los tests                                      | Usar `vi.useFakeTimers()` + `vi.advanceTimersByTime(2000)`. Restaurar con `vi.useRealTimers()` en `afterEach`. |
| Click múltiple deja el feedback más tiempo que 2s desde el último click    | El `handleClick` limpia el timeout anterior antes de arrancar uno nuevo (R11).                              |
| El span `aria-live` vacío en `idle` podría leerse en algunos SR antiguos   | `aria-atomic="true"` y contenido vacío en idle. Riesgo bajo. Aceptado.                                      |
| Los tests del page renderean un Server Component                           | El page es función `default function ContactPage()` síncrona (no async — no consume `searchParams` ni IO).  |
