# nav_microcopy_es — Tasks

> Orden de ejecución estricto. Cada par "archivo de código + archivo
> de test" se hace contiguo para no dejar el repo en estado rojo
> intermedio más tiempo del necesario. La tarea final ejecuta
> `./init.sh` como verificación global.
>
> Reglas del implementer:
> - Solo edita los archivos listados. No crea archivos nuevos.
> - No instala dependencias.
> - No toca `src/app/layout.tsx` ni `tests/layout-skip-link.test.tsx`
>   (Decisión 5 del design + R20).
> - Marca `[x]` cada tarea al completarla.

---

- [x] T1 — Editar `src/lib/site-config.ts`:
  - Cambiar `role: "Multimedia Designer & Editor"` →
    `role: "Diseñador Multimedia y Editor"`.
  - Cambiar `{ label: "Work", href: "/work" }` →
    `{ label: "Trabajo", href: "/work" }`.
  - Cambiar `{ label: "About", href: "/about" }` →
    `{ label: "Sobre mí", href: "/about" }`.
  - Cambiar `{ label: "Contact", href: "/contact" }` →
    `{ label: "Contacto", href: "/contact" }`.
  - NO modificar `name`, `email`, ni los campos de `social`.
  - Cubre: R1, R2, R3, R4, R5, R6.

- [x] T2 — Editar `tests/site-config.test.ts`:
  - En el test `"exports nav with exactly three items in order Work,
    About, Contact"`: actualizar los tres `toEqual` a
    `{ label: "Trabajo", href: "/work" }`,
    `{ label: "Sobre mí", href: "/about" }`,
    `{ label: "Contacto", href: "/contact" }`.
  - Opcional (cosmético, no obligatorio): renombrar la descripción
    del `it` para reflejar los nuevos labels — si se renombra, usar
    `"exports nav with exactly three items in order Trabajo, Sobre
    mí, Contacto"`.
  - Los tests `"exports a non-empty email string"`,
    `"exports instagram, vimeo, linkedin social entries with
    non-empty url"` y `"exports a non-empty name and role"` no
    requieren cambios (verifican longitud, no contenido).
  - Cubre: R14.

- [x] T3 — Editar `src/components/site-header/SiteHeader.tsx`:
  - Cambiar el template literal del `aria-label` del `<Link href="/">`:
    de `` `${SITE_CONFIG.name} — Home` `` a
    `` `${SITE_CONFIG.name} — Inicio` ``.
  - NO modificar `className`, `href`, ni la estructura JSX.
  - Cubre: R7.

- [x] T4 — Editar `src/components/site-header/SiteNav.tsx`:
  - Cambiar `aria-label="Primary"` (en el `<nav>` desktop) →
    `aria-label="Principal"`.
  - Cambiar `aria-label="Open navigation menu"` (en el `<button>`
    hamburguesa) → `aria-label="Abrir menú de navegación"`.
  - Cambiar `aria-label="Mobile primary navigation"` (en el
    `<div role="dialog">`) →
    `aria-label="Navegación principal móvil"`.
  - Cambiar `aria-label="Close navigation menu"` (en el `<button>`
    close del overlay) → `aria-label="Cerrar menú de navegación"`.
  - Cambiar `aria-label="Mobile primary"` (en el `<nav>` dentro del
    overlay) → `aria-label="Principal móvil"`.
  - NO tocar `useEffect`, `useState`, `useRef`, `useId`, `usePathname`,
    `isActive`, ni ninguna `className`.
  - Cubre: R8, R9, R10, R11, R12.

- [x] T5 — Editar `tests/site-header.test.tsx`:
  - En el test `"renders a header landmark with a primary nav and
    three links"`: cambiar el match `name: /primary/i` →
    `name: /principal/i` (sigue funcionando contra "Principal"); y
    los tres `getByRole("link", { name: "Work"|"About"|"Contact" })`
    a `"Trabajo"`, `"Sobre mí"`, `"Contacto"`.
  - En el test `"applies aria-current='page' to Work link when
    pathname is /work"`: actualizar los tres `getByRole("link",
    { name: ... })` a `"Trabajo"`, `"Sobre mí"`, `"Contacto"`.
  - En el test `"applies aria-current='page' to Work link when
    pathname is /work/some-slug"`: idem (los tres labels en español).
  - En el test `"does not apply aria-current to inactive links when
    on /"`: idem.
  - En los tests que buscan el botón hamburguesa
    (`name: /open navigation menu/i`): cambiar a
    `/abrir menú de navegación/i`.
  - En los tests que buscan el dialog
    (`name: /mobile primary navigation/i`): cambiar a
    `/navegación principal móvil/i`.
  - En el test `"reads identity strings from SITE_CONFIG (no
    hardcoded social URLs)"`: no requiere edición de literales
    propios (itera sobre `SITE_CONFIG.nav` y consume los labels del
    módulo). Verificar que sigue verde tras T1 + T4.
  - Cubre: R15, R16, R17, R19.

- [x] T6 — Editar `src/components/site-footer/SiteFooter.tsx`:
  - Cambiar el texto literal `Get in touch` dentro del `<span
    className="text-xs uppercase tracking-wide text-text-muted">` por
    `Escribime`.
  - NO modificar el `className`, ni el bloque `mailto:`, ni la lista
    de socials, ni la línea de copyright (`{role}` ya quedará en
    español automáticamente porque se interpola desde `SITE_CONFIG`
    tras T1).
  - Cubre: R13.

- [x] T7 — Editar `tests/site-footer.test.tsx`:
  - Añadir UN test (sin crear archivo nuevo) en el `describe`
    existente que aserte que el footer contiene el literal
    `"Escribime"`:
    ```ts
    it("renders 'Escribime' heading in the contact block", () => {
      render(<SiteFooter />);
      const footer = screen.getByRole("contentinfo");
      expect(footer.textContent).toContain("Escribime");
    });
    ```
  - El test existente `"renders the role text in the footer"` ya
    asserta `SITE_CONFIG.role` por referencia (no por literal), así
    que NO requiere cambio: pasará automáticamente con el nuevo
    `role` "Diseñador Multimedia y Editor" tras T1.
  - Los demás tests del archivo (year, name, mailto, socials) no
    asertan literales en inglés modificados por esta feature; no
    requieren cambios.
  - Cubre: R18.

- [x] T8 — Verificar que `src/app/layout.tsx` y
  `tests/layout-skip-link.test.tsx` siguen sin modificación.
  Lectura simple, sin edición. Si por error alguno fue modificado
  en tareas anteriores, restaurar a su estado inicial.
  - Cubre: R20.

- [x] T9 — Verificar que no se han creado archivos nuevos en `src/`
  ni en `tests/`, y que `package.json` no ha sido modificado.
  Comando: `git status -s` debe listar exactamente:
    - `M src/lib/site-config.ts`
    - `M src/components/site-header/SiteHeader.tsx`
    - `M src/components/site-header/SiteNav.tsx`
    - `M src/components/site-footer/SiteFooter.tsx`
    - `M tests/site-config.test.ts`
    - `M tests/site-header.test.tsx`
    - `M tests/site-footer.test.tsx`
  (Más los archivos del spec en `specs/nav_microcopy_es/` ya
  presentes y `feature_list.json` si se actualiza al final.)
  - Cubre: R21, R22.

- [x] T10 — Ejecutar `./init.sh` y verificar que termina con exit
  code 0 (typecheck, lint, build, tests verdes). Si falla:
  diagnosticar (no inventar workarounds), corregir el archivo
  ofensor y reintentar. NO marcar la feature como done si esta
  tarea falla.
  - Cubre: R23.

---

## Trazabilidad task → requirement

| Task | Requirements cubiertos                |
|------|---------------------------------------|
| T1   | R1, R2, R3, R4, R5, R6                |
| T2   | R14                                   |
| T3   | R7                                    |
| T4   | R8, R9, R10, R11, R12                 |
| T5   | R15, R16, R17, R19                    |
| T6   | R13                                   |
| T7   | R18                                   |
| T8   | R20                                   |
| T9   | R21, R22                              |
| T10  | R23                                   |

Todos los `R<n>` del documento de requirements quedan cubiertos por
al menos una tarea. Todas las tareas mapean a al menos un `R<n>`.
