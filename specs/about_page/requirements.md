# Requirements — about_page

Feature id: 10
Status: spec_ready

---

## Decisión sobre MDX rico vs. texto plano

El proyecto NO tiene instalada ninguna librería de MDX rico (`next-mdx-remote`,
`@next/mdx`, etc.). El body de los proyectos existentes se renderiza como
párrafos separados por `\n\n`, sin headings ni listas dentro del cuerpo.

Para la bio de `about_page` se adopta la misma estrategia: **texto plano con
párrafos separados por línea en blanco** (`\n\n`). El loader parte el string
por `\n\n` y envuelve cada bloque en `<p>`. No se instala ninguna dependencia
adicional.

Justificación: la bio de un portfolio raramente necesita listas o headings
internos; texto + foto es suficiente. Si en el futuro se requiere MDX rico, la
decisión de qué librería usar debe tomarse de forma coordinada para todo el
proyecto (proyectos + about) y escapa al alcance de esta feature.

---

## R1

El sistema DEBE leer el archivo `content/about.mdx` al momento de build y
exponer su frontmatter y body mediante la función `getAboutContent()` en
`src/lib/content.ts`.

## R2

CUANDO se construye el sitio, el sistema DEBE validar el frontmatter de
`content/about.mdx` con el schema `AboutFrontmatterSchema` (Zod). SI el
frontmatter es inválido ENTONCES el build DEBE fallar con un mensaje que
indique el archivo y el campo con error.

## R3

El sistema DEBE renderizar la ruta `/about` como un Server Component que
consume `getAboutContent()` y no realiza ningún fetch a APIs externas en
runtime.

## R4

CUANDO el usuario navega a `/about`, el sistema DEBE mostrar una imagen de
perfil renderizada con `next/image` (optimización activada, sin
`unoptimized`), con atributo `alt` explícito y no vacío proveniente del
frontmatter de `content/about.mdx`.

## R5

CUANDO el usuario navega a `/about`, el sistema DEBE mostrar el nombre
completo del autor (`name`) y su rol (`role`) provenientes del frontmatter
de `content/about.mdx`, dentro de un elemento `<h1>` para el nombre y un
elemento `<p>` o `<span>` semántico para el rol.

## R6

CUANDO el usuario navega a `/about`, el sistema DEBE renderizar la bio del
autor (campo `body` de `content/about.mdx`) como uno o más elementos `<p>`,
partiendo el texto por párrafos separados con `\n\n`. Cada párrafo con
contenido no vacío produce exactamente un `<p>`.

## R7

CUANDO el usuario navega a `/about`, el sistema DEBE mostrar una sección
titulada "Herramientas" con un grid de ítems de herramientas. Cada ítem
proviene del array `tools` del frontmatter de `content/about.mdx` y muestra
al menos el nombre de la herramienta.

## R8

El sistema DEBE renderizar al menos estos ítems en la sección "Herramientas"
cuando `content/about.mdx` los incluya: After Effects, Premiere Pro,
DaVinci Resolve, Cinema 4D.

## R9

CUANDO el usuario navega a `/about`, el sistema DEBE mostrar una sección
titulada "Clientes" con una lista de clientes. Cada ítem proviene del array
`clients` del frontmatter de `content/about.mdx` y muestra al menos el
nombre del cliente.

## R10

SI el array `tools` en el frontmatter de `content/about.mdx` está vacío
ENTONCES el sistema NO DEBE renderizar el heading "Herramientas" ni el
grid de herramientas.

## R11

SI el array `clients` en el frontmatter de `content/about.mdx` está vacío
ENTONCES el sistema NO DEBE renderizar el heading "Clientes" ni la lista
de clientes.

## R12

El sistema DEBE exportar `generateMetadata` desde `src/app/about/page.tsx`
usando el campo `metaTitle` (o `name` como fallback) del frontmatter para
el `<title>` de la página, y `summary` para la `description`.

## R13

El sistema DEBE renderizar la página `/about` dentro del layout global
(header y footer), sin romper el skip-link ni el orden de landmarks
existentes.

## R14

El sistema DEBE incluir un landmark `<main>` con `id="main-content"` en
`src/app/about/page.tsx` para mantener compatibilidad con el skip-link del
layout global.

## R15

Toda imagen decorativa en la página `/about` DEBE tener `alt=""`.
La imagen de perfil del autor DEBE tener un `alt` descriptivo proveniente
del frontmatter (`photoAlt`).

## R16

Los headings de sección ("Herramientas", "Clientes") DEBEN ser `<h2>` para
mantener una jerarquía correcta bajo el `<h1>` del nombre del autor.

## R17

CUANDO el usuario navega a `/about`, cada ítem de herramienta que tenga un
`icon` definido en el frontmatter DEBE renderizarlo como un `<img>` con
`alt=""` (decorativo, el nombre del texto provee el contexto).

## R18

El sistema DEBE incluir un test en `tests/about-page.test.tsx` que:
(a) monte la página usando el archivo real `content/about.mdx` (via fixture
    en `tests/fixtures/content/about.mdx`),
(b) verifique que el `<h1>` contiene el nombre del autor,
(c) verifique que las secciones "Herramientas" y "Clientes" están presentes
    cuando los arrays correspondientes no están vacíos.

## R19

El sistema DEBE incluir un test en `tests/content.test.ts` (o en un archivo
`tests/about-content.test.ts` separado) que verifique que `getAboutContent()`
devuelve un objeto con `name`, `tools` (array) y `clients` (array) cuando
apunta a un fixture válido.

## R20

SI el archivo `content/about.mdx` no existe ENTONCES `getAboutContent()`
DEBE lanzar un error con mensaje que indique el archivo faltante. El build
fallará.
