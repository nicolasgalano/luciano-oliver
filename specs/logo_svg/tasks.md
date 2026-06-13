# Tasks — `logo_svg`

> Checklist ejecutable para el `implementer`. Ejecutar en orden. Cada
> task marca un objetivo verificable y cita los `R<n>` que cubre. NO
> cerrar una task sin marcar `[x]`. NO mezclar varias tasks en un solo
> commit lógico salvo que estén explícitamente acopladas.

## Preflight

- [ ] T0 — Confirmar baseline: `./init.sh` PASS en `main`, 214 tests
  verdes. Si el baseline no está limpio, **parar** y reportar antes de
  tocar nada de esta feature.

## Bloque A — Favicon servido (`src/app/icon.svg`)

- [ ] T1 — Reemplazar el contenido completo de `src/app/icon.svg` por
  el nuevo monograma `"OV"`:
  - `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`
  - Primer hijo: `<title>Oliver Visuals</title>`.
  - `<rect width="64" height="64" rx="12" fill="#0B0B0F"/>`.
  - `<text x="50%" y="54%" text-anchor="middle"
    dominant-baseline="middle" font-family="system-ui, sans-serif"
    font-weight="700" font-size="28" fill="#FAFAFA">OV</text>`.
  - El archivo NO incluye `width`/`height` (el navegador escala según
    el contexto del favicon).
  - El archivo NO incluye `aria-hidden` (ruido en SVG estándalone).
  - El archivo NO usa `var(--*)`; solo los hex `#0B0B0F` y `#FAFAFA`.
  - Verificar `stat src/app/icon.svg` reporta `size ≤ 2048` bytes.
  Cubre: R1, R2, R3, R4, R5, R6, R7, R8.

## Bloque B — Componente JSX inline

- [ ] T2 — Crear `src/components/site-header/OliverVisualsLogo.tsx`
  como Server Component con la firma documentada en `design.md`:
  ```tsx
  type OliverVisualsLogoProps = {
    className?: string;
    size?: number;
  };

  export function OliverVisualsLogo({
    className,
    size = 32,
  }: OliverVisualsLogoProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width={size}
        height={size}
        aria-hidden="true"
        className={className}
      >
        <title>Oliver Visuals</title>
        <rect width="64" height="64" rx="12" fill="#0B0B0F" />
        <text
          x="50%"
          y="54%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          fontSize="28"
          fill="#FAFAFA"
        >
          OV
        </text>
      </svg>
    );
  }
  ```
  Sin `"use client"`. Named export único. Sin lógica de estado.
  Cubre: R9, R10, R11, R12, R13, R14.

## Bloque C — Integración en `<SiteHeader>`

- [ ] T3 — Modificar `src/components/site-header/SiteHeader.tsx`:
  - Importar `OliverVisualsLogo` desde
    `./OliverVisualsLogo` (path relativo dentro del módulo
    `site-header`).
  - Cambiar el contenido del `<Link href="/">`:
    - Envolver en `<span className="flex items-center gap-3">` (o
      directamente en clases del `<Link>` si se prefiere; ver
      `design.md` §"Decisión 6").
    - Primer hijo: `<OliverVisualsLogo size={32} />`.
    - Segundo hijo: el span con el texto `{SITE_CONFIG.name}` (que ya
      existe).
  - Conservar el `aria-label` actual del `<Link>` (no tocarlo —
    `${SITE_CONFIG.name} — Inicio` viene de #15 R22).
  - Conservar las clases tipográficas del wordmark
    (`font-body text-sm font-medium tracking-wide text-text`).
  - NO usar `<Image>` ni `<img>` para el logo.
  - NO usar `style={{}}` inline para spacing.
  Cubre: R15, R16, R17, R18, R20.

## Bloque D — Tests del favicon

- [ ] T4 — Modificar `tests/favicon.test.ts` para añadir, dentro del
  `describe` existente, cuatro `it()` nuevos:
  1. `it("uses viewBox 0 0 64 64 (square)")` — el contenido del archivo
     incluye `viewBox="0 0 64 64"`.
  2. `it("contains <title>Oliver Visuals</title>")` — el contenido
     incluye exactamente esa subcadena.
  3. `it("contains the OV monogram literal")` — el contenido incluye
     la subcadena `OV`.
  4. `it("weighs <= 2048 bytes on disk (hard budget)")` —
     `statSync(FAVICON_PATH).size <= 2048`.
  Los `it()` previos (existe, es SVG válido, ≤ 4096 bytes) se
  preservan sin modificación.
  Cubre: R21, R22, R23, R24, R25.

## Bloque E — Tests del header

- [ ] T5 — Modificar `tests/site-header.test.tsx` para añadir, dentro
  del `describe("<SiteHeader>")`, dos `it()` nuevos:
  1. `it("renders an aria-hidden svg logo inside the brand link to /")`
     — `screen.getByRole("banner").querySelector('a[href="/"] svg')`
     existe Y `svg.getAttribute("aria-hidden") === "true"`.
  2. `it("keeps the Oliver Visuals wordmark visible next to the logo")`
     — el `<Link>` hacia `/` contiene además del `<svg>` el texto
     visible `"Oliver Visuals"` (derivado de `SITE_CONFIG.name`). Usar
     `within(brandLink).getByText(SITE_CONFIG.name)`.
  Los `it()` previos del archivo se preservan sin modificación.
  Cubre: R26, R27.

## Bloque F — Tests del componente aislado

- [ ] T6 — Crear `tests/oliver-visuals-logo.test.tsx` con cinco `it()`:
  1. `it("renders an svg with viewBox 0 0 64 64")` — render aislado;
     `container.querySelector("svg")?.getAttribute("viewBox") === "0 0 64 64"`.
  2. `it("contains a <title> child reading 'Oliver Visuals'")` —
     `container.querySelector("svg > title")?.textContent === "Oliver Visuals"`.
  3. `it("contains the OV monogram")` — `container.textContent`
     incluye `"OV"`.
  4. `it("uses width=32 height=32 by default and respects size prop")` —
     primer render sin prop → `svg.getAttribute("width") === "32"` y
     `height === "32"`; segundo render con `size={48}` →
     `width === "48"` y `height === "48"`.
  5. `it("is aria-hidden=true")` —
     `svg.getAttribute("aria-hidden") === "true"`.
  Cubre: R28, R29, R30 (y refuerza R11, R12, R13, R14, R5).

## Bloque G — Verificación final

- [ ] T7 — Ejecutar `./init.sh` y verificar:
  - `npm run typecheck` exit 0.
  - `npm run lint` exit 0, sin warnings nuevos.
  - `npm run build` exit 0 (Next 15 emite `/icon.svg` como ruta estática
    `○`).
  - `npm run test -- --run` PASS al 100%. Conteo total esperado entre
    `225` (proyección de `design.md` §"Decisión 7") y `220` (si se
    compactaron `it()`). Si el conteo cae por debajo de `217`, falta
    cobertura — revisar.
  Cubre: R37.

- [ ] T8 — Verificar manualmente (smoke):
  - Abrir `http://localhost:3000/icon.svg` (en `npm run dev`) — el
    navegador muestra el cuadrado redondeado oscuro con `"OV"` blanco.
  - Abrir `http://localhost:3000/` — el header muestra el monograma a
    la izquierda + `"Oliver Visuals"` a la derecha, ambos clickables
    como un único link a `/`.
  - Inspeccionar con DevTools: el `<svg>` dentro del header tiene
    `aria-hidden="true"`.
  - Verificar accesibilidad básica con el lector de pantalla del SO o
    con el inspector de accesibilidad de Chrome/Firefox: el link del
    header se anuncia como `"Oliver Visuals — Inicio"` (no
    `"Oliver Visuals Oliver Visuals — Inicio"`).
  Cubre: R26, R27 (validación cruzada manual; no añade tests
  automáticos).

- [ ] T9 — Documentar la trazabilidad `R<n>` ↔ test en
  `progress/impl_logo_svg.md` siguiendo el patrón documentado en
  `docs/specs.md` §"Trazabilidad". Cubre: convención del repo.

## Anti-checklist (qué NO hacer en esta feature)

- [ ] No modificar `content/**`.
- [ ] No modificar `public/about/icons/**` (scope #17).
- [ ] No modificar `public/og-default.png` ni ningún binario de `public/`.
- [ ] No modificar `src/lib/site-config.ts`, `src/lib/seo.ts`,
  `src/lib/content*.ts`.
- [ ] No modificar `next.config.ts`, `tailwind.config.ts`,
  `postcss.config.mjs`, `package.json`, `package-lock.json`.
- [ ] No agregar dependencias (`npm install` está vedado).
- [ ] No introducir `<Image>` ni `<img>` para el logo del header.
- [ ] No usar `var(--color-*)` dentro de los SVG; solo hex literales
  `#0B0B0F` y `#FAFAFA`.
- [ ] No declarar `"use client"` en `OliverVisualsLogo.tsx`.
- [ ] No replicar logos de marcas existentes; el monograma es una
  construcción geométrica original derivada del nombre comercial
  `Oliver Visuals`.
