# Requirements — contact_section

Feature id: 11
Status: spec_ready

---

## Contexto y decisiones de microcopy (voseo rioplatense, ES)

Toda UI visible al usuario está en español, voseo rioplatense, consistente
con `nav_microcopy_es` (#14) y con `SiteFooter` (que ya usa "Escribime"
como kicker sobre el email). El microcopy fijo de esta página es:

| Elemento                                | Texto                                  |
|-----------------------------------------|----------------------------------------|
| `<h1>` de la página                     | `"Escribime"`                          |
| Etiqueta del botón copy                 | `"Copiar email"`                       |
| Feedback tras click exitoso             | `"¡Copiado!"`                          |
| Mensaje si la Clipboard API no disponible | `"Tu navegador no permite copiar automáticamente. Seleccioná el email y copialo a mano."` |
| Kicker sobre los socials                | `"También en"`                         |
| `<title>` de la página                  | `"Contacto — Luciano Oliver"`          |
| `description` de metadata               | `"Escribime a hello@lucianoliver.com o encontrame en Instagram, Vimeo y LinkedIn."` (construido a partir de `SITE_CONFIG.email`; ver R14) |

Justificaciones:

- **`<h1>` "Escribime"**: voseo voluntario, más cálido para portfolio
  personal. Consistente con el kicker que ya usa `SiteFooter`. La ruta
  sigue siendo `/contact` y el link de `SiteNav` sigue siendo "Contacto"
  (acuerdo de #14), pero el heading interno puede ser distinto: la nav
  es señalética (sustantivo neutro), el heading es bienvenida (verbo
  personal).
- **"Copiar email"**: "correo electrónico" suena formal y largo;
  "dirección" es ambiguo. "Email" es el término coloquial de uso real
  en español rioplatense para portfolios.
- **"¡Copiado!"**: con signos de apertura y cierre, sin check ASCII
  (los SR lo leen como "marca de verificación"). El signo de
  exclamación transmite éxito.
- **Mensaje de fallback**: honesto, accionable, en voseo
  ("Seleccioná... copialo"). No promete una solución mágica.
- **`<title>` "Contacto"**: el `<title>` del browser y la metadata SEO
  usan el sustantivo de nav ("Contacto") para que coincida con el link
  desde el que el usuario llegó. El `<h1>` interno usa "Escribime" como
  bienvenida.

## Contexto y decisiones técnicas (resumen, ver design.md)

- La página `/contact/page.tsx` es **Server Component**. Solo el botón
  de copy (`<CopyEmailButton>`) lleva `"use client"`. El resto (heading,
  email destacado, link `mailto:`, lista de socials) es Server.
- El email es a la vez (a) `<a href="mailto:...">` destacado tipográficamente
  y (b) copiable mediante el botón. Las dos opciones conviven.
- `navigator.clipboard.writeText` se usa dentro de `try/catch`. Si la API
  no está disponible o el `writeText` rechaza, se muestra el mensaje de
  fallback en lugar del feedback "¡Copiado!".
- El feedback se anuncia con `aria-live="polite"` en un `<span>` separado
  adyacente al botón. El botón mantiene su etiqueta "Copiar email"
  estable (no muta a "¡Copiado!").
- No se introducen dependencias nuevas. No se usan iconos SVG ni
  librerías de iconos para los socials — texto puro con `<a>` y `aria-label`.
- `src/lib/site-config.ts` NO se modifica: ya provee `email`,
  `social.instagram`, `social.vimeo`, `social.linkedin` (verificado).

---

## R1

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar la página
como Server Component (sin `"use client"` en `src/app/contact/page.tsx`).

## R2

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar un
encabezado `<h1>` con el texto literal `"Escribime"`.

## R3

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar el email
proveniente de `SITE_CONFIG.email` como texto visible en la página, sin
hardcodear el string del email en el JSX. El email DEBE aparecer dentro de
un elemento `<a>` con atributo `href` igual a `mailto:${SITE_CONFIG.email}`.

## R4

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar el email
con tratamiento tipográfico destacado (display, tamaño grande) coherente
con el resto del sitio: clase de tamaño mínimo `text-3xl` en mobile y
escalado en `md:` (ver design.md §5 para clases concretas). El email es el
elemento textual de mayor jerarquía visual de la página después del `<h1>`.

## R5

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar un botón
HTML `<button type="button">` con la etiqueta visible `"Copiar email"`.
El botón DEBE estar adyacente al email en el DOM (mismo bloque visual).

## R6

CUANDO el usuario hace click en el botón `"Copiar email"` y
`navigator.clipboard.writeText` está disponible y resuelve correctamente,
el sistema DEBE invocar `navigator.clipboard.writeText` con el string
exacto del email pasado por props al componente (que proviene de
`SITE_CONFIG.email` en la página).

## R7

CUANDO el usuario hace click en el botón `"Copiar email"` y la copia al
clipboard resuelve correctamente, el sistema DEBE renderizar un mensaje
visible con el texto literal `"¡Copiado!"` adyacente al botón.

## R8

MIENTRAS el mensaje `"¡Copiado!"` está visible, el sistema DEBE mantenerlo
en el DOM durante al menos 2000 ms (2 segundos) desde el momento del
click exitoso. Pasados los 2000 ms, el sistema DEBE remover el mensaje
del DOM (no solo ocultarlo con `visibility: hidden` o `opacity: 0`).

## R9

El contenedor del feedback `"¡Copiado!"` DEBE tener el atributo
`aria-live="polite"` para que lectores de pantalla anuncien el cambio
sin interrumpir al usuario.

## R10

SI `navigator.clipboard` no existe en el browser (`undefined`) o
`navigator.clipboard.writeText` lanza/rechaza, ENTONCES el sistema DEBE
renderizar el mensaje literal `"Tu navegador no permite copiar
automáticamente. Seleccioná el email y copialo a mano."` en el mismo
contenedor `aria-live="polite"` en lugar del feedback de éxito. El
sistema NO DEBE lanzar una excepción visible al usuario ni romper el
render de la página.

## R11

SI el usuario hace click múltiples veces en el botón `"Copiar email"`,
ENTONCES el sistema DEBE reiniciar el temporizador de 2000 ms en cada
click exitoso. La etiqueta del botón NO DEBE cambiar ("Copiar email"
permanece estable como afordance).

## R12

CUANDO el usuario navega a `/contact`, el sistema DEBE renderizar tres
enlaces a redes sociales con los siguientes atributos:

- Un `<a>` con `href` igual a `SITE_CONFIG.social.instagram.url` y texto
  visible `"Instagram"`.
- Un `<a>` con `href` igual a `SITE_CONFIG.social.vimeo.url` y texto
  visible `"Vimeo"`.
- Un `<a>` con `href` igual a `SITE_CONFIG.social.linkedin.url` y texto
  visible `"LinkedIn"`.

Cada `<a>` DEBE incluir `target="_blank"` y `rel="noopener noreferrer"`.
Cada `<a>` DEBE incluir un `aria-label` que incluya tanto el nombre de la
red como el handle (formato `"{Label} — {handle}"`, igual que `SiteFooter`).

## R13

El sistema NO DEBE hardcodear ninguno de los siguientes valores en
`src/app/contact/page.tsx` ni en `src/components/contact/CopyEmailButton.tsx`:

- El string del email.
- Las URLs de Instagram, Vimeo, LinkedIn.
- Los handles de Instagram, Vimeo, LinkedIn.

Todos esos valores DEBEN leerse desde `SITE_CONFIG` (`src/lib/site-config.ts`).

## R14

El sistema DEBE exportar `generateMetadata` (o `metadata` constante) desde
`src/app/contact/page.tsx` con al menos:

- `title`: `"Contacto — Luciano Oliver"` (literal).
- `description`: string no vacío que incluya `SITE_CONFIG.email` y mencione
  al menos uno de los tres canales sociales.

## R15

El sistema DEBE renderizar la página `/contact` dentro del layout global
(header y footer ya provistos por `src/app/layout.tsx`), sin duplicar
`<SiteHeader>` ni `<SiteFooter>` en el page.tsx.

## R16

El sistema DEBE incluir un atributo `id="main-content"` en el elemento
raíz del page (`<div>` o `<section>`) para mantener consistencia con
`/about` y permitir futura compatibilidad con un skip-link que apunte a
`#main-content` (deuda heredada documentada en `progress/current.md`).

## R17

El sistema DEBE usar `<Container>` y `<Stack>` del design system para el
layout, sin introducir wrappers de layout ad-hoc. La columna del contenido
DEBE ser única en todas las viewports (mobile, tablet, desktop). No se
usa grid de 2 columnas.

## R18

El sistema NO DEBE introducir dependencias nuevas en `package.json` para
esta feature (ni `react-icons`, ni `lucide-react`, ni similares). Los
nombres de los socials se renderizan como texto.

## R19

El sistema NO DEBE modificar `src/lib/site-config.ts` en esta feature.

## R20

El componente `<CopyEmailButton>` DEBE recibir el email como prop
(`email: string`) y NO DEBE importar `SITE_CONFIG` directamente. La página
pasa `SITE_CONFIG.email` al componente. Esto mantiene el componente
testeable sin acoplarse a la fuente de verdad.

## R21

El sistema DEBE incluir un test en `tests/contact-page.test.tsx` que:

(a) renderice `src/app/contact/page.tsx` (la función async se invoca y
    se renderiza su `ReactElement` resultante),
(b) verifique que el `<h1>` contiene exactamente el texto `"Escribime"`,
(c) verifique que el email visible coincide con el valor real de
    `SITE_CONFIG.email`,
(d) verifique que existe un `<a href="mailto:${SITE_CONFIG.email}">`,
(e) verifique que existen tres links con texto `"Instagram"`, `"Vimeo"`,
    `"LinkedIn"` cuyos `href` coinciden con los URLs en `SITE_CONFIG.social`,
(f) verifique que cada link social tiene `target="_blank"` y
    `rel="noopener noreferrer"`.

## R22

El sistema DEBE incluir un test en `tests/copy-email-button.test.tsx` que:

(a) mockee `navigator.clipboard.writeText` con `vi.fn()` que resuelve,
(b) renderice `<CopyEmailButton email="test@example.com" />`,
(c) verifique que el botón muestra el texto `"Copiar email"`,
(d) simule click en el botón,
(e) verifique que `navigator.clipboard.writeText` fue llamado exactamente
    una vez con el argumento `"test@example.com"`,
(f) verifique que tras el click aparece el texto `"¡Copiado!"` en el DOM
    (vía `findByText` con regex case-insensitive `/copiado/i`),
(g) verifique que el contenedor del feedback tiene `aria-live="polite"`.

## R23

El sistema DEBE incluir un test (en `tests/copy-email-button.test.tsx` o un
archivo hermano) que verifique el flujo de fallback: SI
`navigator.clipboard` no existe (o `writeText` rechaza), ENTONCES el click
NO debe lanzar excepción y el mensaje `"Tu navegador no permite copiar
automáticamente. Seleccioná el email y copialo a mano."` debe aparecer
en el DOM dentro del contenedor `aria-live="polite"`.

## R24

El sistema DEBE incluir un test que verifique que el mensaje `"¡Copiado!"`
desaparece del DOM transcurridos ~2000 ms del click exitoso. El test usa
`vi.useFakeTimers()` y `vi.advanceTimersByTime(2000)` para evitar esperas
reales.

## R25

El sistema DEBE pasar `./init.sh` (typecheck OK, lint OK, build OK,
todos los tests verdes). El total esperado de tests del repo tras esta
feature está en el rango 144–148 (baseline 136 + ~8–12 nuevos). El número
exacto se documenta en `progress/impl_contact_section.md` durante la
implementación.
