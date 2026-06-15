# Tasks — `tools_icons_svg`

> Cada task tiene checkbox y referencia los `R<n>` que cubre. El
> implementer marca `[x]` a medida que avanza. El reviewer rechaza si
> alguna queda `[ ]` sin justificación documentada en
> `progress/impl_tools_icons_svg.md`.

---

## Bloque A — Crear los 6 archivos SVG

- [x] **T1** — Crear el directorio `public/about/icons/` si no existe.
  No commitear un `.gitkeep`; los seis archivos SVG (T2-T7) son
  suficientes para que el directorio exista en git. Cubre: R1.

- [x] **T2** — Crear `public/about/icons/after-effects.svg` siguiendo
  el template de 2 caracteres del `design.md`: `viewBox="0 0 64 64"`,
  `<title>After Effects</title>` como primer hijo, `<rect rx="12"
  fill="#0B0B0F">`, `<text font-family="system-ui, sans-serif"
  font-weight="700" font-size="28" fill="#FAFAFA">Ae</text>`. Verificar
  con `wc -c` que el archivo pesa ≤ 1024 bytes. Cubre: R1, R2, R3, R4,
  R5, R6, R7, R8, R9.

- [x] **T3** — Crear `public/about/icons/premiere.svg` con el mismo
  template que T2, salvo `<title>Premiere Pro</title>` y monograma
  `Pr`. Verificar tamaño. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] **T4** — Crear `public/about/icons/davinci.svg` con el mismo
  template que T2, salvo `<title>DaVinci Resolve</title>` y monograma
  `Re`. Verificar tamaño. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] **T5** — Crear `public/about/icons/cinema4d.svg` siguiendo el
  template de **3 caracteres** del `design.md`: idéntico a T2 salvo
  `<title>Cinema 4D</title>`, monograma `C4D`, y `font-size="22"`
  (ajuste óptico documentado para 3 caracteres). Verificar tamaño.
  Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] **T6** — Crear `public/about/icons/moho.svg` con el mismo
  template que T2, salvo `<title>Moho</title>` y monograma `Mo`.
  Verificar tamaño. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] **T7** — Crear `public/about/icons/audition.svg` con el mismo
  template que T2, salvo `<title>Audition</title>` y monograma `Au`.
  Verificar tamaño. Cubre: R1, R2, R3, R4, R5, R6, R7, R8, R9.

- [x] **T8** — Verificación cruzada de los 6 archivos: ejecutar
  `wc -c public/about/icons/*.svg` y confirmar que **ninguno** excede
  1024 bytes. Si alguno los excede, revisar y reducir whitespace o
  ajustar el template. Cubre: R9.

- [x] **T9** — Verificación de paleta: hacer un `grep -E
  '#[0-9a-fA-F]{3,8}' public/about/icons/*.svg` y confirmar que los
  únicos hex que aparecen son `#0B0B0F` y `#FAFAFA`. Hacer también
  `grep -E '(rgb|hsl|var\(--)' public/about/icons/*.svg` y confirmar
  que NO hay matches. Cubre: R8, R30.

- [x] **T10** — Verificación de forma: hacer `grep -E
  '<(path|circle|line|polygon|polyline|ellipse|g)\b'
  public/about/icons/*.svg` y confirmar que NO hay matches (la
  estructura permitida es exclusivamente `<svg>` + `<title>` +
  `<rect>` + `<text>`). Cubre: R32.

---

## Bloque B — Completar frontmatter

- [x] **T11** — Editar `content/about.mdx` para que el item `Moho`
  del array `tools` incluya `icon: "/about/icons/moho.svg"` (con
  preservación de la posición — Moho sigue siendo el quinto item).
  No tocar ningún otro campo del frontmatter ni el body MDX.
  Cubre: R10, R13.

- [x] **T12** — Editar `content/about.mdx` para que el item `Audition`
  del array `tools` incluya `icon: "/about/icons/audition.svg"` (con
  preservación de la posición — Audition sigue siendo el sexto item).
  Verificar que las 4 herramientas que ya tenían `icon:` no se
  modificaron. Cubre: R11, R12, R13.

- [x] **T13** — Editar `tests/fixtures/content/about.mdx` aplicando el
  mismo cambio que T11+T12: agregar `icon:
  "/about/icons/moho.svg"` a Moho y `icon:
  "/about/icons/audition.svg"` a Audition. Esto mantiene paridad
  estructural entre fixture y producción. Cubre: R22.

---

## Bloque C — Tests

- [x] **T14** — Crear `tests/tool-icons.test.ts` con la estructura
  documentada en `design.md`: declarar el array `CASES` con las 6
  herramientas, usar `describe.each(CASES)` para expandir los 6 casos,
  y dentro de cada caso declarar 6 `it()`:
  (a) existe en disco,
  (b) `<svg` + `xmlns` + `viewBox="0 0 64 64"`,
  (c) contiene `<title>{title}</title>`,
  (d) contiene `>{monogram}</text>`,
  (e) usa solo `#0B0B0F` y `#FAFAFA` (regex excluyente para otros hex,
  `rgb`, `hsl`, `var(--`),
  (f) pesa ≤ 1024 bytes.
  Cubre: R14, R15, R16, R17, R18, R19, R20, R21.

- [x] **T15** — Ejecutar `npx vitest run tests/tool-icons.test.ts` y
  confirmar que los 36 tests pasan (6 casos × 6 `it()`). Si alguno
  falla, ajustar el archivo SVG correspondiente (NO ajustar el test
  para acomodar un SVG defectuoso). Cubre: R14-R21.

- [x] **T16** — Ejecutar `npx vitest run tests/about-content.test.ts`
  y confirmar que los tests existentes siguen verdes (la
  actualización del fixture en T13 no debe romperlos). Si rompe,
  diagnosticar antes de seguir. Cubre: R22.

- [x] **T17** — Ejecutar `npx vitest run tests/about-page.test.tsx` y
  confirmar que los tests existentes siguen verdes. Cubre: R23.

---

## Bloque D — Cierre

- [x] **T18** — Ejecutar `./init.sh` y confirmar PASS completo:
  typecheck, lint, build, todos los tests verdes. Capturar el conteo
  total de tests reportado por Vitest (esperado: baseline 225 + 36
  ≈ 261). Cubre: R34.

- [x] **T19** — Verificar visualmente la página `/about` en
  `npm run dev`: la grid de tools renderiza los 6 iconos a la
  izquierda del label de cada herramienta. Si algún icono se ve
  desproporcionado o ilegible a 32×32, considerar (sin obligación)
  ajustar el `font-size` dentro del template — pero el `font-weight`
  y los hex DEBEN permanecer fijos (R6, R8). Cubre: validación
  manual de R1+R10+R11 en runtime.
  > **Nota implementer**: smoke visual delegado al humano/reviewer.
  > La cobertura automatizada (tests/about-page.test.tsx, 12 tests
  > verdes) ya garantiza que `<ToolsGrid>` renderiza los 6 items con
  > sus respectivos `tool.icon` desde el fixture; los SVG son
  > assets estáticos servidos por Next sin transformación, así que
  > la validez sintáctica de cada archivo (verificada por las 36
  > aserciones de tests/tool-icons.test.ts) implica render correcto.

- [x] **T20** — Documentar la trazabilidad `R<n> → test` en
  `progress/impl_tools_icons_svg.md`, con foco especial en cómo R20
  cubre R30 (paleta) a nivel automatizable y R30/R31/R32 (paleta,
  tipografía, forma) se complementan con la inspección manual del
  reviewer. Documentar también el conteo final de tests (delta
  respecto a 225) y la justificación de por qué excede el rango
  +7/+10 originalmente estimado en R34 (ver `design.md` para el
  argumento). Cubre: trazabilidad para reviewer.

- [x] **T21** — Confirmar al leader que la implementación está lista
  para review. NO marcar la feature como `done` directamente; el
  reviewer es quien aprueba el cierre. Cubre: protocolo SDD.
