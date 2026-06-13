# nav_microcopy_es — Design

> Esta es una feature de **retrofit / i18n por sustitución directa**.
> No introduce arquitectura nueva, no añade tokens, no toca layout,
> no toca páginas. El trabajo es: cambiar strings en cuatro archivos
> de `src/` y actualizar tres archivos de `tests/` para que las
> aserciones reflejen los nuevos literales.
>
> La feature `site_navigation` (id 4, `done`) introdujo los archivos
> con copy en inglés porque el design system inicial estaba en
> inglés. Tras la feature `error_pages` (id 5) se acordó la política
> "todo microcopy del sitio en español". Esta feature paga la deuda
> contraída en #4 antes de que features ulteriores (home, about,
> contact) la propaguen.

---

## Filosofía / tono

El portfolio es de un autor hispanohablante para un público
hispanohablante; el chrome (header / footer / nav) debe sonar
**natural, cercano y no formal**. Las decisiones de copy siguen
estos principios:

1. **Voseo rioplatense en formas verbales dirigidas al lector.** El
   autor es argentino; "Escribime" lee natural y firma una voz
   personal. Evitamos "Escríbeme" (tuteo neutro pan-hispánico) y
   "Escribir" (impersonal de catálogo) porque diluyen la voz del
   portfolio. El único string visible afectado por esta decisión es
   `"Get in touch"` (ver Decisión 2).
2. **Labels de nav: sustantivos, no acciones.** En inglés los items
   "Work / About / Contact" son sustantivos. En español preservamos
   esa forma con "Trabajo / Sobre mí / Contacto" (no "Ver trabajos"
   ni "Contactar"). Mantiene el peso editorial del header.
3. **aria-labels: descriptivos y completos, en imperativo cuando
   refieren a una acción del usuario.** Los lectores de pantalla en
   español esperan frases tipo "Abrir menú de navegación", no
   abreviaturas tipo "Abrir menú". Cumplimos la convención de
   ARIA-APG en español.
4. **Sin emojis, sin signos de exclamación, sin diminutivos.** El
   tono es editorial-sereno, no marketinero.

---

## Tabla de traducción (inventario exhaustivo)

Las líneas son las del archivo en su estado actual (post-feature 4).
El implementer las re-verifica antes de tocar.

### `src/lib/site-config.ts`

| L  | EN                              | ES                              | Tipo de string         |
|----|---------------------------------|---------------------------------|------------------------|
| 25 | `Multimedia Designer & Editor`  | `Diseñador Multimedia y Editor` | `role` (texto visible) |
| 42 | `Work`                          | `Trabajo`                       | `nav[0].label`         |
| 43 | `About`                         | `Sobre mí`                      | `nav[1].label`         |
| 44 | `Contact`                       | `Contacto`                      | `nav[2].label`         |

Los `href` (`/work`, `/about`, `/contact`) y los campos `name`,
`email`, `social.*.handle`, `social.*.url` permanecen sin cambios
(R5, R6).

### `src/components/site-header/SiteHeader.tsx`

| L  | EN                              | ES                              | Tipo de string         |
|----|---------------------------------|---------------------------------|------------------------|
| 14 | `${SITE_CONFIG.name} — Home`    | `${SITE_CONFIG.name} — Inicio`  | template aria-label    |

Solo cambia el sufijo literal `Home` → `Inicio`. La interpolación
`${SITE_CONFIG.name}` se preserva intacta.

### `src/components/site-header/SiteNav.tsx`

| L   | EN                              | ES                                | Tipo de string |
|-----|---------------------------------|-----------------------------------|----------------|
| 67  | `Primary`                       | `Principal`                       | aria-label de `<nav>` desktop |
| 94  | `Open navigation menu`          | `Abrir menú de navegación`        | aria-label de `<button>` hamburguesa |
| 109 | `Mobile primary navigation`     | `Navegación principal móvil`      | aria-label del `<div role="dialog">` |
| 124 | `Close navigation menu`         | `Cerrar menú de navegación`       | aria-label de `<button>` close |
| 132 | `Mobile primary`                | `Principal móvil`                 | aria-label del `<nav>` dentro del overlay |

No se modifica ningún `className`, ni el `useEffect` (focus trap,
scroll lock), ni la lógica de `isActive`. Solo cinco literales de
atributo.

### `src/components/site-footer/SiteFooter.tsx`

| L  | EN                              | ES                              | Tipo de string |
|----|---------------------------------|---------------------------------|----------------|
| 21 | `Get in touch`                  | `Escribime`                     | encabezado del bloque de contacto |

`role` se renderiza vía `{role}` interpolado desde `SITE_CONFIG`,
así que **no requiere cambio en `SiteFooter.tsx`**: queda cubierto
automáticamente por la actualización de `site-config.ts` (R4).

---

## Decisiones discutibles (con alternativa descartada)

### Decisión 1 — `role`: "Diseñador Multimedia y Editor"
- **Elegido:** `"Diseñador Multimedia y Editor"`.
- **Descartado A:** `"Diseñador y editor multimedia"` (un solo rol
  con dos calificativos).
- **Descartado B:** `"Diseñador Multimedia & Editor"` (preservar el
  `&` del original).
- **Por qué:** El original en inglés enumera dos roles distintos
  ("Multimedia Designer" + "Editor") unidos por `&`. La forma
  elegida preserva esa enumeración con `y` en español (no
  ampersand: el `&` no es convencional en prosa española y rompe
  con la pretensión editorial-serena). Mayúsculas en "Diseñador
  Multimedia" se mantienen porque el original las usa como título
  profesional; "Editor" mayúscula por el mismo motivo. La
  alternativa A ("y editor multimedia") subordina "editor" al
  adjetivo "multimedia", lo que no refleja la realidad de los dos
  oficios separados que el autor practica.
- **Implicación cruzada con feature #6 (`home_page`)**: el
  `acceptance` original de #6 menciona literalmente
  `'Multimedia Designer & Editor'` en el hero. Esa cita del
  acceptance quedará desactualizada respecto al nuevo `role` en
  `site-config.ts`. **No se modifica `feature_list.json` por
  esto.** Cuando se implemente #6, el implementer DEBE consumir el
  `role` desde `SITE_CONFIG.role` (no copiar el literal del
  acceptance) — el `design.md` de #6 dejará registrado esto cuando
  se redacte su spec. La fuente de verdad es siempre
  `site-config.ts`, y esta decisión queda documentada aquí como
  referencia futura.

### Decisión 2 — `"Get in touch"`: "Escribime"
- **Elegido:** `"Escribime"` (imperativo de "escribir" en voseo
  rioplatense, sin tilde — la forma "escribíme" con tilde no
  aplica al imperativo afirmativo).
- **Descartado A:** `"Contacto"` (sustantivo, neutro pan-hispánico).
- **Descartado B:** `"Hablemos"` (primera persona plural inclusiva).
- **Descartado C:** `"Ponte en contacto"` (tuteo neutro).
- **Descartado D:** `"Escribime"` con tilde (`"Escribíme"`).
- **Por qué:**
  - `"Contacto"` (A) es funcional pero ya tenemos un label de nav
    "Contacto" — repetirlo en el footer crea redundancia textual
    sin agregar matiz.
  - `"Hablemos"` (B) suena marketinero de agencia ("¡Hablemos!");
    rompe con el tono editorial-sereno (Principio 4 del tono).
  - `"Ponte en contacto"` (C) es correcto pero largo y formal;
    además el `text-xs uppercase` del estilo del bloque hace que un
    string largo se vuelva ilegible.
  - `"Escribime"` (D con tilde) es ortografía incorrecta: el
    imperativo afirmativo del verbo "escribir" con clítico
    enclítico no lleva tilde en la última sílaba (`escribime`,
    grave terminada en vocal — la regla del clítico enclítico no
    crea esdrújula porque la palabra base es aguda terminada en
    consonante distinta de n/s).
  - `"Escribime"` (elegido): corto, personal, propio del autor
    argentino, lee bien en uppercase tracking-wide (5 letras
    densas). Refuerza la voz del portfolio.

### Decisión 3 — Voseo solo donde hay verbo dirigido al lector
- **Elegido:** Voseo (`Escribime`) en el único string verbal del
  scope. Los demás strings son sustantivos (`Trabajo`, `Contacto`,
  `Inicio`) o frases imperativas de a11y dirigidas a tecnologías
  asistivas (`Abrir menú de navegación`), donde el infinitivo es
  la convención.
- **Descartado:** Voseo en aria-labels (`Abrí el menú de
  navegación`).
- **Por qué:** Los aria-labels son consumidos por screen readers
  que los enuncian como descripción del control. La convención de
  ARIA-APG (Accessibility-APG) en español es **infinitivo** ("Abrir
  menú", "Cerrar diálogo"), no imperativo personal — el screen
  reader ya añade la marca de control ("botón"). Usar voseo en
  aria-labels rompería la expectativa de los usuarios de
  tecnologías asistivas hispanohablantes. El voseo se reserva al
  copy editorial visible (Decisión 2).

### Decisión 4 — `aria-labels` para el dialog y los `<nav>`
- **Elegido:**
  - `<nav>` desktop: `"Principal"`.
  - `<nav>` mobile: `"Principal móvil"`.
  - `role="dialog"` mobile: `"Navegación principal móvil"`.
  - `<button>` open: `"Abrir menú de navegación"`.
  - `<button>` close: `"Cerrar menú de navegación"`.
- **Descartado A:** `"Navegación primaria"` (calco de "primary").
- **Descartado B:** Una sola variante neutra (`"Navegación"`).
- **Por qué:**
  - "Principal" es la traducción natural de "primary" en el
    contexto de ARIA-APG en español; "primaria" es un calco poco
    idiomático (en español "primaria" suele referir a educación
    primaria).
  - Distinguir desktop vs mobile en el aria-label es necesario
    porque ambos `<nav>` coexisten en el DOM cuando el panel móvil
    está abierto en un viewport intermedio; sin nombre único, los
    screen readers reportarían dos landmarks "Principal"
    ambiguos. El sufijo "móvil" desambigua.

### Decisión 5 — Skip link y `lang="en"` quedan FUERA de scope
- **Elegido:** No se modifica `src/app/layout.tsx`. El skip link
  (`"Skip to content"`) y el atributo `<html lang="en">` quedan en
  inglés en esta feature.
- **Descartado:** Traducir "Skip to content" → "Saltar al
  contenido" y cambiar `lang="en"` → `lang="es"` aquí.
- **Por qué:** El alcance pactado con el usuario es estrictamente
  `site-config.ts` + header + nav + footer. `layout.tsx` introduce
  cambios en el árbol que envuelve a TODAS las páginas y rompería
  el principio de "una feature, una intención" (regla dura de
  `AGENTS.md`). Además `lang="en"` afecta más allá del microcopy:
  cambia cómo screen readers pronuncian todo el sitio y cómo
  Google indexa idioma, lo que merece su propia evaluación. Esta
  deuda queda registrada como **futura feature de i18n del
  layout** — el reviewer la documentará en
  `progress/review_nav_microcopy_es.md` o en una nueva entrada de
  `feature_list.json` si se decide promoverla. Para evitar romper
  los tests existentes, `tests/layout-skip-link.test.tsx` NO se
  toca (R20).

### Decisión 6 — Sin librería de i18n
- **Elegido:** Sustitución directa de strings en código fuente.
- **Descartado A:** Introducir `next-intl` o `react-intl`.
- **Descartado B:** Crear un módulo `src/lib/i18n/strings.ts` con
  un objeto de traducciones y un helper `t("nav.work")`.
- **Por qué:**
  - El sitio es **monolingüe** (español rioplatense). No hay
    requerimiento de servir contenido en múltiples idiomas en este
    proyecto. Introducir una librería de i18n es over-engineering.
  - Un módulo de strings interno (B) tampoco aporta: añadiría una
    capa de indirección sin beneficio (las traducciones no se
    reutilizan entre componentes, son strings de un solo uso). El
    coste de mantenimiento (refactor + tests) supera el beneficio
    de centralización.
  - Si en el futuro el sitio necesita ser bilingüe, se evalúa una
    feature dedicada de i18n. Hoy: strings literales en el código,
    una sola variante.

---

## Archivos modificados (resumen)

```
src/
├── lib/
│   └── site-config.ts                              (modificado: role + 3 nav labels)
└── components/
    ├── site-header/
    │   ├── SiteHeader.tsx                          (modificado: sufijo aria-label "Home" → "Inicio")
    │   └── SiteNav.tsx                             (modificado: 5 aria-label literals)
    └── site-footer/
        └── SiteFooter.tsx                          (modificado: 1 literal "Get in touch")

tests/
├── site-config.test.ts                             (modificado: nav labels EN → ES)
├── site-header.test.tsx                            (modificado: regex + nombres accesibles ES)
└── site-footer.test.tsx                            (modificado: aserción "Escribime")
```

Archivos NO modificados (declarados explícitamente fuera de scope):
- `src/app/layout.tsx` — skip link y `lang="en"` (Decisión 5).
- `tests/layout-skip-link.test.tsx` — sigue asertando `"Skip to content"` (R20).
- Cualquier archivo bajo `src/components/site-header/HamburgerIcon.tsx`
  — el SVG no contiene texto visible.
- `package.json`, `tsconfig.json`, `next.config.ts`, configs de Tailwind
  / ESLint / Prettier (R21).

---

## Firmas / contratos (sin cambios)

Ninguna firma nueva. `SITE_CONFIG` mantiene la misma forma tipada
(`SiteConfig`) y los mismos campos; solo cambian los valores de
`role` y `nav[*].label`. Las firmas de `<SiteHeader>`, `<SiteNav>`,
`<SiteFooter>` no cambian (mismas props, mismos exports).

---

## Excepciones

Ninguna. No se introducen ni se modifican errores. La sustitución de
strings es operación pura sobre literales y atributos JSX.

---

## Trazabilidad: cada archivo de código DEBE tener un test que lo verifique

- `site-config.ts` (R1–R4, R5, R6) → `tests/site-config.test.ts`.
- `SiteHeader.tsx` (R7) → `tests/site-header.test.tsx` (assert sobre
  `aria-label` del `<a>` que envuelve el nombre).
- `SiteNav.tsx` (R8–R12) → `tests/site-header.test.tsx` (cubre nav
  completo porque importa `<SiteHeader>` que importa `<SiteNav>`).
- `SiteFooter.tsx` (R13) → `tests/site-footer.test.tsx`.

El `<nav>` desktop con `aria-label="Principal"` (R8) se asserta vía
`screen.getByRole("navigation", { name: /principal/i })` — el regex
case-insensitive evita falsos positivos si en el futuro el label se
escribe en otra capitalización. Análogamente para el resto de
aria-labels traducidos.

---

## Frontera con `docs/architecture.md` y `docs/conventions.md`

- **Capas:** todos los archivos modificados ya viven en sus capas
  correctas (`src/lib/`, `src/components/site-header/`,
  `src/components/site-footer/`). No se reubica nada. ✅
- **Server vs client:** sin cambios. `SiteNav.tsx` sigue siendo el
  único `"use client"`. ✅
- **Tipos:** `SITE_CONFIG` mantiene su tipo `SiteConfig` con
  `readonly` en todos los campos. La narrowing literal (`as const`)
  se preserva. ✅
- **Tests:** los tests existentes ya están en Vitest +
  `@testing-library/react`; la actualización solo cambia las
  cadenas literales y los regex de búsqueda. Ningún test nuevo se
  añade, ningún mock nuevo se introduce. ✅
- **A11y:** las nuevas traducciones de aria-labels mantienen
  semántica idéntica (texto descriptivo de cada control). La
  separación dialog vs nav, los `aria-expanded` / `aria-controls` /
  `aria-current` no se tocan. ✅

---

## Riesgos conocidos

- **Tests rotos hasta completar el cambio en orden secuencial.**
  Si el implementer cambia `site-config.ts` antes de actualizar
  `tests/site-config.test.ts`, los tests fallarán a mitad de
  trabajo. Mitigación: las tareas en `tasks.md` están ordenadas
  para hacer cada archivo de código + su archivo de test
  contiguos, y la verificación final con `./init.sh` es la última
  tarea.
- **Acceptance de feature #6 (`home_page`) queda desactualizado**
  respecto al literal de `role`. Mitigación: documentado en
  Decisión 1; el implementer de #6 leerá `site-config.ts` como
  fuente de verdad. **No se edita `feature_list.json` por esto.**
- **Caracteres con tilde / virgulilla en archivo TS.** El archivo
  `src/lib/site-config.ts` pasará a contener caracteres no-ASCII
  (`ñ`, `á`, `í`, `é`). Esto es legal en TypeScript y todos los
  toolings del proyecto (TS 5, ESLint, Prettier, Vitest, Next.js
  15) soportan UTF-8 sin configuración adicional. No requiere
  cambio de configuración.
- **Lectura de pantalla y mezcla de idiomas en HTML con
  `lang="en"`.** Mientras `layout.tsx` siga declarando
  `<html lang="en">`, screen readers anglófonos pueden pronunciar
  los nuevos strings en español con voz inglesa. Esto es
  conscientemente aceptado en esta feature (Decisión 5); se
  resuelve en la futura feature de i18n del layout.
