# nav_microcopy_es — Requirements

> Retrofit i18n: traducción de microcopy visible al usuario en
> `SiteHeader`, `SiteNav`, `SiteFooter` y `site-config.ts`. Política
> definida tras la feature `error_pages` (id 5): todo texto visible al
> usuario en este sitio DEBE estar en español. Esta feature **no**
> introduce infraestructura i18n — es una sustitución directa de
> strings y la actualización de los tests que asertan literales en
> inglés.
>
> Alcance estricto: solo strings. NO se toca layout, NO se tocan
> páginas, NO se crean componentes nuevos, NO se introducen
> dependencias.

---

## R1
El sistema DEBE exportar en `src/lib/site-config.ts` un `SITE_CONFIG.nav`
cuyo primer elemento tenga `label: "Trabajo"` y `href: "/work"`.

## R2
El sistema DEBE exportar en `src/lib/site-config.ts` un `SITE_CONFIG.nav`
cuyo segundo elemento tenga `label: "Sobre mí"` y `href: "/about"`.

## R3
El sistema DEBE exportar en `src/lib/site-config.ts` un `SITE_CONFIG.nav`
cuyo tercer elemento tenga `label: "Contacto"` y `href: "/contact"`.

## R4
El sistema DEBE exportar en `src/lib/site-config.ts` un `SITE_CONFIG.role`
con valor exacto `"Diseñador Multimedia y Editor"`.

## R5
El sistema NO DEBE alterar los `href` de los items de `SITE_CONFIG.nav`
(`/work`, `/about`, `/contact`); las rutas son URLs estables y permanecen
en inglés.

## R6
El sistema NO DEBE alterar `SITE_CONFIG.name`, `SITE_CONFIG.email`, ni
los campos `handle` / `url` de `SITE_CONFIG.social` — son nombres
propios o identificadores externos.

## R7
CUANDO `<SiteHeader>` renderiza el link al inicio del sitio, el sistema
DEBE asignar a ese link el `aria-label` `"${SITE_CONFIG.name} — Inicio"`
(sustituyendo el literal `"Home"` por `"Inicio"`).

## R8
CUANDO `<SiteNav>` renderiza el `<nav>` de escritorio (>= 768px), el
sistema DEBE asignar a ese `<nav>` el atributo `aria-label="Principal"`.

## R9
CUANDO `<SiteNav>` renderiza el botón que abre el menú móvil, el
sistema DEBE asignarle el atributo
`aria-label="Abrir menú de navegación"`.

## R10
CUANDO `<SiteNav>` renderiza el overlay del menú móvil (`role="dialog"`),
el sistema DEBE asignarle el atributo
`aria-label="Navegación principal móvil"`.

## R11
CUANDO `<SiteNav>` renderiza el botón que cierra el menú móvil, el
sistema DEBE asignarle el atributo
`aria-label="Cerrar menú de navegación"`.

## R12
CUANDO `<SiteNav>` renderiza el `<nav>` dentro del overlay móvil, el
sistema DEBE asignarle el atributo `aria-label="Principal móvil"`.

## R13
CUANDO `<SiteFooter>` renderiza el bloque de contacto (encabezado
superior a la izquierda del email), el sistema DEBE mostrar el texto
literal `"Escribime"` (en lugar de `"Get in touch"`).

## R14
MIENTRAS el archivo `tests/site-config.test.ts` aserte el contenido de
`SITE_CONFIG.nav`, el sistema DEBE aserter exactamente
`{ label: "Trabajo", href: "/work" }`,
`{ label: "Sobre mí", href: "/about" }` y
`{ label: "Contacto", href: "/contact" }` en ese orden.

## R15
MIENTRAS el archivo `tests/site-header.test.tsx` busque links del nav
por su nombre accesible, el sistema DEBE consultar los labels en
español (`"Trabajo"`, `"Sobre mí"`, `"Contacto"`) y el
`aria-label` del botón hamburguesa en español
(`/abrir menú de navegación/i`).

## R16
MIENTRAS el archivo `tests/site-header.test.tsx` ubique el dialog del
menú móvil por su nombre accesible, el sistema DEBE usar la expresión
`/navegación principal móvil/i`.

## R17
MIENTRAS el archivo `tests/site-header.test.tsx` ubique el `<nav>` de
escritorio por su nombre accesible, el sistema DEBE usar la expresión
`/principal/i` (cualquier match case-insensitive sobre `"Principal"`).

## R18
MIENTRAS el archivo `tests/site-footer.test.tsx` verifique la presencia
del encabezado de contacto, el sistema DEBE incluir un test que aserte
que el footer contiene el literal `"Escribime"`.

## R19
SI un test existente (`tests/site-config.test.ts`,
`tests/site-header.test.tsx`, `tests/site-footer.test.tsx`,
`tests/layout-skip-link.test.tsx`) aserta un literal en inglés
(`"Work"`, `"About"`, `"Contact"`, `/open navigation menu/i`,
`/mobile primary navigation/i`, etc.) ENTONCES el sistema DEBE
actualizarlo a su contraparte en español según R14–R18, sin
introducir nuevos casos de test fuera de los nombrados en R14–R18.

## R20
El sistema NO DEBE modificar el archivo `src/app/layout.tsx` ni el
archivo `tests/layout-skip-link.test.tsx`: la traducción del skip link
(`"Skip to content"`) y del atributo `lang="en"` queda explícitamente
**fuera de scope** y se aborda en una feature futura. Si algún test
del set actual referencia layout, no se modifica.

## R21
El sistema NO DEBE introducir nuevas dependencias en `package.json`
(ninguna librería de i18n, ningún wrapper de strings). La traducción
se realiza por sustitución directa de literales en código fuente.

## R22
El sistema NO DEBE crear archivos nuevos en `src/` ni en `tests/`. Solo
se modifican los cuatro archivos de código (`src/lib/site-config.ts`,
`src/components/site-header/SiteHeader.tsx`,
`src/components/site-header/SiteNav.tsx`,
`src/components/site-footer/SiteFooter.tsx`) y los tres archivos de
test correspondientes (`tests/site-config.test.ts`,
`tests/site-header.test.tsx`, `tests/site-footer.test.tsx`).

## R23
Tras aplicar todos los cambios, `./init.sh` DEBE terminar con exit
code 0 (typecheck, lint, build y tests verdes).

---

## Mapeo a `acceptance` original (feature_list.json #14)

| Acceptance criterion (resumen)                                              | Cubierto por                  |
|-----------------------------------------------------------------------------|-------------------------------|
| Labels nav traducidos en `site-config.ts` (Work/About/Contact)              | R1, R2, R3, R5, R14           |
| `role` traducido a "Diseñador Multimedia y Editor" (decisión documentada)   | R4, R6                        |
| aria-labels en Header/Nav traducidos (Home, Open/Close, Primary, etc.)      | R7, R8, R9, R10, R11, R12, R15, R16, R17 |
| Microcopy del footer traducido (`Get in touch` → ...)                       | R13, R18                      |
| Rutas (`/work`, `/about`, `/contact`) NO se traducen                        | R5                            |
| Tests actualizados para asertar strings en español                          | R14, R15, R16, R17, R18, R19  |
| `./init.sh` PASS                                                            | R23                           |

## Mapeo a salvaguardas (no en acceptance pero implícitas)

| Salvaguarda                                                                 | Cubierto por                  |
|-----------------------------------------------------------------------------|-------------------------------|
| No tocar layout / skip link en este scope                                   | R20                           |
| No introducir librerías de i18n                                             | R21                           |
| No crear archivos nuevos                                                    | R22                           |
| No tocar nombres propios / email / handles                                  | R6                            |
