# Design — `tools_icons_svg`

## Resumen

Feature de tres movimientos:
1. **Crear seis archivos SVG** en `public/about/icons/`, uno por
   herramienta, todos compartiendo la misma lengua visual que el
   favicon `"OV"` (#16).
2. **Completar el frontmatter** de `content/about.mdx` para que Moho
   y Audition declaren su `icon:`.
3. **Añadir un único archivo de test** `tests/tool-icons.test.ts` que
   verifica existencia, validez y disciplina cromática de los seis
   archivos.

No se toca código de aplicación, no se modifica `<ToolsGrid>`, no se
agregan dependencias. La superficie de cambio es estrictamente:
- `public/about/icons/*.svg` (6 archivos nuevos).
- `content/about.mdx` (2 líneas nuevas en frontmatter).
- `tests/fixtures/content/about.mdx` (2 líneas nuevas en frontmatter,
  paridad con producción).
- `tests/tool-icons.test.ts` (archivo nuevo).

---

## Archivos a crear

### `public/about/icons/after-effects.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <title>After Effects</title>
  <rect width="64" height="64" rx="12" fill="#0B0B0F"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="system-ui, sans-serif" font-weight="700"
        font-size="28" fill="#FAFAFA">Ae</text>
</svg>
```

### `public/about/icons/premiere.svg`

Idéntico salvo `<title>Premiere Pro</title>` y `<text>...>Pr</text>`.

### `public/about/icons/davinci.svg`

Idéntico salvo `<title>DaVinci Resolve</title>` y `<text>...>Re</text>`.

### `public/about/icons/cinema4d.svg`

Mismo template, pero el monograma es de **tres caracteres** (`C4D`).
Para mantener legibilidad a 32×32 (tamaño con que `<ToolsGrid>` lo
renderiza vía `h-8 w-8`), se baja el `font-size` a `22` y se mantiene
el `font-weight="700"`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <title>Cinema 4D</title>
  <rect width="64" height="64" rx="12" fill="#0B0B0F"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="system-ui, sans-serif" font-weight="700"
        font-size="22" fill="#FAFAFA">C4D</text>
</svg>
```

El `font-size="22"` es la única desviación cuantitativa respecto al
template de 2 caracteres (que usa `28`). Es un ajuste óptico
necesario para que `C4D` no se salga del cuadrado en proporción visual
al resto del grid. Cumple R6 (los tres atributos requeridos siguen
presentes literalmente).

### `public/about/icons/moho.svg`

Idéntico al template de 2 caracteres, salvo `<title>Moho</title>` y
`<text>...>Mo</text>`.

### `public/about/icons/audition.svg`

Idéntico al template de 2 caracteres, salvo `<title>Audition</title>`
y `<text>...>Au</text>`.

---

## Archivos a modificar

### `content/about.mdx`

Frontmatter actual (líneas 16-17):
```yaml
  - name: "Moho"
  - name: "Audition"
```

Frontmatter nuevo (líneas 16-19):
```yaml
  - name: "Moho"
    icon: "/about/icons/moho.svg"
  - name: "Audition"
    icon: "/about/icons/audition.svg"
```

Cualquier otro campo del frontmatter y todo el body MDX se preservan
intactos (R13).

### `tests/fixtures/content/about.mdx`

El fixture de tests refleja la misma estructura que `content/about.mdx`
(es decir, Moho y Audition sin `icon:` actualmente). Para mantener
paridad y no introducir drift, se aplica el mismo cambio que en
producción: agregar `icon:` a Moho y Audition con las mismas rutas
(`/about/icons/moho.svg`, `/about/icons/audition.svg`).

Esto NO altera la semántica de los tests existentes
(`tests/about-content.test.ts`, `tests/about-page.test.tsx`), porque
ninguno de ellos asertan la **ausencia** de `icon:` en Moho/Audition.
El esquema Zod (`ToolItemSchema` en `src/lib/content-schema.ts`)
define `icon: z.string().optional()`, así que tanto la versión sin
`icon:` como la versión con `icon:` son válidas. R22 y R23 enforcean
esta invariante.

---

## Archivo nuevo: `tests/tool-icons.test.ts`

Estructura propuesta:

```ts
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const ICONS_DIR = path.resolve(__dirname, "..", "public", "about", "icons");

type IconCase = {
  file: string;
  title: string;
  monogram: string;
};

const CASES: readonly IconCase[] = [
  { file: "after-effects.svg", title: "After Effects",   monogram: "Ae" },
  { file: "premiere.svg",      title: "Premiere Pro",    monogram: "Pr" },
  { file: "davinci.svg",       title: "DaVinci Resolve", monogram: "Re" },
  { file: "cinema4d.svg",      title: "Cinema 4D",       monogram: "C4D" },
  { file: "moho.svg",          title: "Moho",            monogram: "Mo" },
  { file: "audition.svg",      title: "Audition",        monogram: "Au" },
] as const;

describe.each(CASES)(
  "tool icon $file",
  ({ file, title, monogram }) => {
    const filePath = path.join(ICONS_DIR, file);

    it("exists on disk", () => {
      expect(fs.existsSync(filePath)).toBe(true);
    });

    it("is a valid SVG with xmlns and square viewBox", () => {
      const contents = fs.readFileSync(filePath, "utf8");
      expect(contents).toContain("<svg");
      expect(contents).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(contents).toContain('viewBox="0 0 64 64"');
    });

    it(`contains <title>${title}</title>`, () => {
      const contents = fs.readFileSync(filePath, "utf8");
      expect(contents).toContain(`<title>${title}</title>`);
    });

    it(`contains the monogram "${monogram}"`, () => {
      const contents = fs.readFileSync(filePath, "utf8");
      expect(contents).toContain(`>${monogram}</text>`);
    });

    it("uses only the two allowed hex colors (no brand palette)", () => {
      const contents = fs.readFileSync(filePath, "utf8");
      expect(contents).toContain("#0B0B0F");
      expect(contents).toContain("#FAFAFA");
      // No other hex literals allowed.
      const otherHex = contents.match(/#(?!0B0B0F\b|FAFAFA\b)[0-9a-fA-F]{3,8}\b/g);
      expect(otherHex).toBeNull();
      // No rgb/hsl/var(--) escape hatches.
      expect(contents).not.toMatch(/\brgba?\(/);
      expect(contents).not.toMatch(/\bhsla?\(/);
      expect(contents).not.toContain("var(--");
    });

    it("weighs at most 1024 bytes", () => {
      const stat = fs.statSync(filePath);
      expect(stat.size).toBeLessThanOrEqual(1024);
    });
  },
);
```

Conteo: `describe.each(CASES)` con 6 casos × 6 `it()` por caso = **36
`it()` ejecutados**. Esto está cómodamente por encima del delta
esperado (+7 a +10) de R34. La razón: `describe.each` expande cada
caso a un bloque independiente, así que el conteo total reportado por
Vitest crece más rápido que la cuenta de bloques `it()` escritos.

**Revisión de R34**: el delta esperado en requirements habla de "+7 a
+10". El diseño aquí produciría 36 tests adicionales. Hay dos
caminos:

1. **Aceptar el delta más amplio**: el conteo total post-#17 quedaría
   ~261, no ~232. R34 se satisface con la cláusula "todos los tests
   verdes"; el delta numérico era una expectativa, no un cap duro.
2. **Reducir la granularidad**: colapsar las 6 aserciones por caso
   en una única `it()` por caso (`it("matches contract", ...)`), lo
   que produciría 6 tests adicionales. Menos diagnóstico cuando un
   archivo falla un check específico (el mensaje de error apuntaría
   a la primera aserción que rompe, no a la dimensión).

**Decisión**: se elige la opción (1) — `describe.each` con 6 `it()`
por caso. Razón: cuando un agente futuro rompa accidentalmente un
icono (por ejemplo, cambiando el color a `#FF0000`), el test debe
señalar exactamente **qué** invariante falló (paleta vs tamaño vs
viewBox vs monograma). El costo de 30 tests adicionales es marginal
en runtime (< 100 ms total) y la trazabilidad granular vale más.
R34 se reinterpreta como "todos los tests verdes"; el delta numérico
se documenta aquí como **+36** y se reconcilia en
`progress/impl_tools_icons_svg.md` al cerrar.

---

## Justificación de las abreviaturas (R33)

| Herramienta        | Monograma | Justificación |
|--------------------|-----------|---------------|
| After Effects      | `Ae`      | Abreviatura estándar de la industria (Adobe la usa internamente, pero como **iniciales** son neutras: dos letras del nombre real del producto). |
| Premiere Pro       | `Pr`      | Idem: iniciales del nombre del producto. |
| DaVinci Resolve    | `Re`      | Caso no trivial. Alternativas evaluadas: `DR` (iniciales del nombre completo), `DV` (dos letras de "DaVinci"). Se elige `Re` por dos razones: (a) **paridad visual** — todos los demás monogramas Adobe + Moho + Audition son de 2 letras con "primera letra mayúscula + segunda minúscula" (`Ae`, `Pr`, `Mo`, `Au`); `Re` mantiene esa rítmica visual. (b) **disciplina de IP** — el logo oficial de DaVinci Resolve es una "R" estilizada (curva geométrica custom) sobre un cuadrado negro; usar `Re` en tipografía sistémica neutra se diferencia claramente. `DR` evocaría más cercanía al wordmark "DaVinci Resolve" que un editor reconocería. `Re` es la abreviatura más neutra. |
| Cinema 4D          | `C4D`     | Inevitable: el nombre del producto incluye la cifra `4`. Las alternativas evaluadas (`C4`, `4D`, `Ci`) o pierden la cifra característica o pierden la inicial. La industria también usa `c4d` como extensión de archivo nativa del software (similar a `.psd` para Photoshop), por lo que la abreviatura es lectura compartida. Se acepta el costo de tener un monograma de 3 caracteres con `font-size` ajustado (`22` vs `28`). |
| Moho               | `Mo`      | Iniciales del nombre. El logo oficial de Moho usa una "M" estilizada en color ocre/marrón sobre fondo cuadrado; `Mo` en sistémica blanca sobre `#0B0B0F` se diferencia claramente. |
| Audition           | `Au`      | Iniciales del nombre. Adobe Audition tiene logo cuadrado con "Au" sobre fondo azul-verde; nuestro `Au` está en blanco sobre `#0B0B0F` (color del sitio, no de marca), así que la coincidencia de las dos letras no replica el logo (el rasgo distintivo del logo es el color azul-verde, no el contenido textual). |

**Tesis general**: las iniciales de un producto no son por sí mismas
marca registrada distintiva — lo que sí lo es es la composición
completa (color + tipografía + forma). Al usar tipografía neutra del
sistema operativo (`system-ui`) y los colores del design system del
sitio (`#0B0B0F` / `#FAFAFA`), las seis composiciones constituyen
diseño original y NO reproducción de marca. R30/R31/R32 enforcean
esta tesis a nivel de implementación.

---

## Disciplina de IP — checklist por herramienta

| Herramienta        | Color oficial que evitamos    | Forma oficial que evitamos                | ¿Cumple? |
|--------------------|-------------------------------|-------------------------------------------|----------|
| After Effects      | Púrpura `#9999FF` aprox.      | Esquinas y "Ae" en Adobe Clean            | Sí (negro + sistémica) |
| Premiere Pro       | Violeta `#9999FF` (variante)  | "Pr" en Adobe Clean sobre violeta         | Sí |
| Audition           | Azul-verde / teal `#33CCCC`   | "Au" en Adobe Clean sobre teal            | Sí |
| DaVinci Resolve    | Gris oscuro corporativo       | "R" custom estilizada                     | Sí (usamos `Re` literal, no `R` estilizada) |
| Cinema 4D          | Magenta-rojo `#E84B0E` aprox. | "C4D" o el dado/cubo característico       | Sí (sin formas adicionales, R32) |
| Moho               | Marrón / ocre                 | "M" estilizada con cresta                 | Sí (`Mo` plano) |

R30 (sin colores de marca) + R31 (sin tipografía custom) + R32 (sin
formas adicionales) cubren las tres dimensiones de reproducción
prohibida. El test de R20 enforcea la dimensión cromática
automáticamente; las dimensiones tipográfica y formal las verifica
el reviewer leyendo los archivos (son aserciones difíciles de
expresar como regex sin falsos positivos).

---

## Alternativas descartadas

### Alternativa 1: SVG inline como componente React `<ToolIcon name="ae">`

Se evaluó refactorizar `<ToolsGrid>` para que en lugar de
`<img src={tool.icon}>` renderice un componente
`<ToolIcon monogram="Ae">` que devuelve `<svg>` inline. Ventajas:
control fino del color (puede heredar de tokens CSS), no requiere
servir 6 assets separados.

**Descartada** porque:
- Viola el espíritu del feature_list.json #17, que dice explícitamente
  "`<ToolsGrid>` ya tiene soporte vía `<img>` para `tool.icon` — no se
  modifica".
- Requiere modificar `<ToolsGrid>` (R24 lo prohíbe).
- Requiere modificar el esquema Zod para distinguir "monograma
  inline" vs "icon path" (R26 lo prohíbe).
- Sube el blast radius de la feature: cualquier proyecto futuro que
  importe `<ToolsGrid>` se vería afectado.
- El render como `<img>` es **bueno suficiente**: el icono es
  decorativo (`aria-hidden="true"`), la pérdida de control de color
  no importa porque la paleta es fija (R8).

### Alternativa 2: monograma como `<path d="...">` con letterforms vectorizadas a mano

Se evaluó dibujar cada letra como path SVG en lugar de `<text>`. Ventajas:
control absoluto de la forma, independencia de la fuente del sistema
operativo (un Mac y un Linux renderizan `system-ui` distinto).

**Descartada** porque:
- Sube el peso de cada archivo de ~300 bytes (con `<text>`) a 1-2 KB
  (con paths), poniendo en riesgo R9.
- Requiere construir 8 letterforms únicas (`A`, `e`, `P`, `r`, `R`,
  `C`, `4`, `D`, `M`, `o`, `u` — 11 caracteres únicos en total).
- Acopla los iconos a una decisión tipográfica concreta; cualquier
  cambio futuro (por ejemplo, adoptar Geist en lugar de sistémica)
  requeriría rehacer los 6 archivos.
- Inconsistente con el favicon `"OV"` de #16, que usa `<text>` con
  sistémica.

La rendering inconsistente entre sistemas operativos es un tradeoff
aceptado: el icono es decorativo y `<ToolsGrid>` lo escala a 32×32 con
`object-contain`, así que pequeñas diferencias de métrica no rompen
la composición.

### Alternativa 3: usar `react-icons` o `simple-icons`

`simple-icons` tiene logos oficiales de Adobe Ae, Pr, Au, etc., en
SVG monocromo. Se evaluó importarlos con color override a `#FAFAFA`.

**Descartada** porque:
- Reproduce las formas oficiales de los logos (justamente lo que R32
  prohíbe). Aunque el color se override a `#FAFAFA`, la silueta de
  cada path sigue siendo la marca registrada de cada empresa.
- Introduce dependencia nueva (R27 lo prohíbe).
- Para DaVinci Resolve y Moho, `simple-icons` puede no tener
  cobertura, lo que generaría mezcla de fuentes (algunos del paquete,
  otros hechos a mano) — inconsistencia visual.

### Alternativa 4: `font-weight="800"` (extra-bold) en lugar de `700`

El favicon `"OV"` de #16 usa `font-weight="700"`. Se evaluó `800`
para los iconos de tools, argumentando que a 32×32 (tamaño real de
render en `<ToolsGrid>`) un peso más alto se vería mejor.

**Descartada** porque rompe la paridad visual con el favicon. Si en
el futuro el header del sitio aparece junto a la grid de tools
(página /about), la diferencia de peso sería visible y rompería la
unidad del sistema. `700` es la elección consistente.

---

## Notas operacionales para el implementer

1. **Orden de implementación recomendado**:
   - Primero crear los 6 SVG (la tarea más mecánica).
   - Luego actualizar `content/about.mdx` y el fixture.
   - Luego escribir `tests/tool-icons.test.ts`.
   - Ejecutar `./init.sh` antes de marcar tasks como completas.

2. **Verificación de bytes**: después de escribir cada SVG, ejecutar
   `wc -c public/about/icons/*.svg` y confirmar que cada uno está
   por debajo de 1024. El template propuesto con 2 caracteres
   produce archivos de ~280-310 bytes (estimación basada en el
   favicon `"OV"` que pesa 338 bytes). El de `C4D` puede pesar
   marginalmente más por el caracter extra, pero no debería superar
   los 320 bytes.

3. **Atributos en orden estable**: los tests usan `.toContain(...)`
   con literales como `viewBox="0 0 64 64"` y
   `<title>After Effects</title>`. El implementer debe respetar
   exactamente esa formación literal (mismas comillas, mismo
   espaciado dentro de los atributos). El template en `design.md`
   ya cumple esto; no inventar variantes.

4. **El fixture** (`tests/fixtures/content/about.mdx`) y producción
   (`content/about.mdx`) tienen YAML ligeramente distintos (orden
   y conjunto de clients distintos). El cambio en frontmatter
   (agregar `icon:` a Moho y Audition) es el **mismo cambio
   literal** en ambos archivos; no copiar uno sobre el otro.

5. **Init script**: el comando final de verificación es `./init.sh`.
   Si typecheck/lint/build/tests pasan en local pero el reviewer
   detecta un fallo, revisar primero los conteos (R34) y los regex
   de paleta (R20: cualquier hex inesperado fallará).
