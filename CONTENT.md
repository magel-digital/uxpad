# UXPad authoring contract (v2)

You write **one file**: `data/wNN.js` (w01 … w18). Do not edit anything else: engine, kit, games, manifest and other worlds belong to other people. If you think the engine lacks something, say so in your report; do not patch it.

Done means both commands exit 0, and you have looked at the screenshots:

```
node tools/validate.cjs w02                       # schema and rules, no browser, under 1 s
node tools/play.cjs w02 --shots=/tmp/w02-shots    # plays every card and exercise at 360 px
node tools/play.cjs w02 --dark --width=380
node tools/play.cjs w02 --shots=/tmp/w02-shots --all   # one screenshot per exercise and card
```

`play.cjs` also regenerates `data/index.js`. That file is shared and is rebuilt from whatever worlds exist, so never edit it by hand. `data/w01.js` is the full reference: copy its shape, not its content.

**Worlds and recommended path** (sections as shown on Home; ids and `n` never change, the player sees the path position):

| Section | Worlds, in order |
|---|---|
| Fundamentos | w01 Fundamentos visuales, w02 Psicología y leyes de UX, w03 Heurísticas y usabilidad |
| Construir | w04 Patrones web, w05 Patrones de app (iOS y Android), w14 Apps de gestión y datos, w15 Interfaces con IA |
| Calidad | w06 Accesibilidad, w07 Contenido y microcopy, w17 Privacidad, idiomas y servicio completo |
| Oficio visual | w12 Composición visual avanzada, w13 Animación y webs inmersivas, w09 Sistemas de diseño |
| Método | w11 Proceso y prototipado, w08 Investigación y test, w16 Conversión y métricas de producto |
| Negocio y proyecto | w18 UX como negocio, w10 Proyecto real (capstone, always last) |

Because the player sees positions and not ids, never write «Mundo 6» in your texts: name the world by its title. The examples below use `w02.`; use your own prefix (`w11.` …).

## 1. Reader and voice

- The player is a Spanish adult with a hospitality and marketing background who builds websites and apps. They play on a phone with one thumb.
- Spanish from Spain, informal **tú**. Short sentences. No slang, no hype, no emoji. Use « » for quotes, comma decimals (4,5:1), euros after the number (18,40 €), 24-hour time.
- Do not assume the player's gender: write around it (not «¿Estás seguro?»).
- Buttons in mocks: verb + object («Reservar mesa»).
- Teach by building. Every concept must leave the player knowing *what to type or choose*, not only a definition.

## 2. File skeleton

```js
/* Mundo 2 · Psicología y leyes de UX. Solo datos. */
{
const BP = 'Buenas prácticas (Refactoring UI / Practical UI)';   // constants are fine inside the block
UXPAD.registerWorld({
  id: 'w02', n: 2, title: 'Psicología y leyes de UX', badge: 'Lee la mente',
  summary: 'Una o dos frases sobre lo que se aprende.',
  concepts: [ /* §4 */ ],
  units: [ /* §3 */ ]
});
}
```

Keep the outer `{ }`. Classic script: no `import`, no `fetch`, no DOM access. The only global is `UXPAD.kit`; from it, `UXPAD.kit.hsl(h, s, l)` returns an `rgb()` string. Data are plain objects; functions are allowed only where this document says so (`view`, `get`, `ok`, `preview`).

| World field | Rule |
|---|---|
| `id`, `n` | `'w02'`, `2`. Must match the file name |
| `title` | Keep the title from `tools/manifest.cjs`. Max 7 words |
| `badge` | Name of the exam badge, max 4 words |
| `summary` | Max 35 words |

### Ids

`w02.` + lowercase letters without accents, digits and hyphens: `w02.hick`, `w02.u1`, `w02.c1-2`. Unique in the file across concepts, units and items. **Ids are saved in the player's progress: once published, never rename or reuse one.** Suggested scheme: concept `w02.hick`, unit `w02.u1`, check `w02.c1-1`, practice `w02.p1-build`, drill `w02.d-hick-1`.

### Text fields and HTML fields

- **Text fields** (everything except those named below) are plain text. They are escaped. Only `**bold**`, `` `code` `` and `\n` are interpreted. Never put HTML in them.
- **HTML fields** (`html`, `good`, `bad`, `screen`, the result of `view()` and `preview`, and `v` in *build*) are mocks. See §7.

## 3. Units

At least **4** units; aim for 5–7. Each one:

```js
{id: 'w02.u1', title: 'Decidir cuesta', goal: 'Qué sabrás hacer al terminar.',
 lesson:   [ /* 4–7 cards, §5 */ ],
 checks:   [ /* 3–4 items, each with card: <index> */ ],
 practice: [ /* 12 or more items, 5 or more different mechanics */ ]}
```

- `practice` has a hard minimum of **12 items in each unit**, not 12 per world.
- **`reading`** (optional, recommended): 1–3 entries shown when the lesson ends as «Para profundizar». `title` (max 16 words), `author` (max 8), `kind` `'libro'` or `'web'`, `why` (max 14 words: what this reading adds), `url` (`https://` only; required for `web`). Open every link before you write it; never invent a title or an address.
- **`kind: 'caso'`** (optional): a case study, a guided teardown of **one complete invented product**. The lesson may have up to **9** cards that follow the product screen by screen, and practice must cross at least **3** concepts of the world. Everything else is the same as in a normal unit.

```js
{id: 'w02.u5', kind: 'caso', title: 'Caso: la app de Horno Migas', goal: 'Aplicar todo el mundo a un producto completo.',
 lesson: [ /* 4–9 cards */ ], checks: [ /* 3–4 */ ], practice: [ /* 12 or more, 3 or more concepts */ ],
 reading: [
  {title: 'No me hagas pensar', author: 'Steve Krug', kind: 'libro', why: 'El clásico corto para aprender a mirar una web con ojos ajenos.'},
  {title: 'Laws of UX', author: 'Jon Yablonski', kind: 'web', why: 'Todas las leyes, cada una con su resumen y sus referencias.', url: 'https://lawsofux.com/'}]}
```

- **lesson**: at least one `build` card and at least one `try` or `example`. Close with `key`.
- **checks**: quick comprehension, difficulty 1. Each carries `card`: the **0-based index** of the lesson card that answers it; a wrong answer shows that card again. No `hunt`, `challenge` or free `rewrite`. The player must get all of them right to complete the lesson.
- **practice**: raise the difficulty from 1 to 3.
- In the whole world: at least **8** mechanics and at least **3** `build` items; `challenge` recommended (1 or 2). Vary them: at most about a third of a unit should be one mechanic.
- The placement test (**Prueba de nivel**) draws from `name`, `myth`, `ab`, `pattern`, `sort` and `audit` in practice, difficulty 2 first, and two right answers in the same unit validate it. Give every unit at least 4 of those, 2 or more at difficulty 2, and make them representative of the unit.
- The final exam uses every mechanic except `hunt`, `match`, `challenge` and free `rewrite`.
- The exam is automatic (20 items drawn from checks and practice; `challenge` and free `rewrite` are left out).

## 4. Concepts

The atom of knowledge. 10–20 per world is a suggestion; up to about 35 is fine if each one is distinct and used. Every concept must be used by at least one check, practice item or hunt fault.

```js ejemplo concept
{id: 'w02.hick', name: 'Ley de Hick',
 rule: 'Cuantas más opciones y más complejas, más se tarda en decidir.',
 why: 'Cada opción visible hay que leerla y compararla con las demás. Con pocas y claras, la decisión casi se toma sola.',
 how: ['Muestra primero las opciones más habituales y agrupa el resto en «Ver más».', 'Reparte una decisión grande en pasos pequeños.', 'Marca una opción recomendada si de verdad ayuda.', 'No escondas lo imprescindible para parecer simple.'],
 source: 'Laws of UX · Ley de Hick',
 micro: {
   cards: [
     {type: 'example', title: 'Elegir hora sin agobio',
      bad: {label: 'Todo de golpe', html: '<div class="k-pad k-line k-wrap" data-c="1"><span class="k-chip">13:00</span><span class="k-chip">13:15</span><span class="k-chip">13:30</span><span class="k-chip">13:45</span><span class="k-chip">14:00</span><span class="k-chip">14:15</span></div>', notes: ['Seis horas casi iguales: hay que leerlas todas.']},
      good: {label: 'Por turnos', html: '<div class="k-pad k-stack"><div class="k-seg" data-c="1"><span class="on">Comida</span><span>Cena</span></div><div class="k-line k-wrap"><span class="k-chip">13:00</span><span class="k-chip">14:00</span></div></div>', notes: ['Primero el turno y después la hora: dos decisiones fáciles.']}}],
   drills: [
     {id: 'w02.d-hick-1', type: 'myth', concept: 'w02.hick', difficulty: 1, statement: 'Dividir una decisión compleja en pasos puede ayudar a decidir.', truth: true, explain: 'Cada paso tiene menos opciones que comparar.', source: 'Laws of UX · Ley de Hick'},
     {id: 'w02.d-hick-2', type: 'sort', concept: 'w02.hick', difficulty: 1, prompt: '¿Facilita o complica la decisión?', buckets: ['Facilita', 'Complica'], cards: [{t: 'Agrupar los vinos por tipo', b: 0, why: 'Se descartan grupos enteros.'}, {t: 'Una lista de 80 vinos seguidos', b: 1, why: 'Hay que leerla entera.'}, {t: 'Tres menús cerrados', b: 0, why: 'Pocas opciones y claras.'}], explain: 'Menos comparaciones a la vez, decisión más rápida.', source: 'Laws of UX · Ley de Hick'}]}}
```

| Field | Rule |
|---|---|
| `name` | Max 7 words |
| `rule` | One sentence, max 28 words, with the number if there is one |
| `why` | The human reason, max 45 words |
| `how` | **«Cómo construirlo»**: 2–5 concrete steps, max 26 words each. CSS values, component choice, field order, actual copy. «Sé claro» is not a step |
| `source` | One allowed label (§8) |
| `micro.cards` | 1–3 cards (`example`, `try`, `build`, `text`), at least one `example`. **Explain it a different way from the lesson**, with another case |
| `micro.drills` | 2–3 tiny exercises of this same concept, difficulty 1. Best: `myth`, `sort`, `match`, `name`, `ab`, `tune`, `rewrite` in `choose` mode. Not allowed: `hunt`, `challenge`, free `rewrite` |

**What a mistake triggers** (the heart of the app): feedback with `explain`, the rule and the source → button «Entender por qué» → [the lesson card, if it was a check] → «La idea» (`rule` + `why`, automatic) → your `micro.cards` → «Cómo construirlo» (`how`, automatic) → your `drills` → back to the round. The item goes to the review queue. Read your concept in that order before you call it finished. The concept is also a cheat sheet entry, so it must stand on its own.

## 5. Lesson cards

Theory is always shown on a rendered interface. One idea per card.

```js ejemplo card
{type: 'text', title: 'Decidir también cansa', text: 'Cada opción que añades es una comparación más. No se trata de quitarlo todo, sino de **enseñar cada decisión en su momento**.',
 html: '<div class="k-pad k-stack"><div class="k-title">¿Cuántos sois?</div><div class="k-line"><span class="k-chip">2</span><span class="k-chip on">4</span><span class="k-chip">6</span></div></div>'}
```
`title` max 12 words, `text` max 60 words, `html` required.

```js ejemplo card
{type: 'example', title: 'Una pregunta cada vez', text: 'La misma reserva, contada de dos maneras.',
 bad: {label: 'Todo junto', html: '<div class="k-pad k-stack"><div class="k-field" data-c="1"><span class="k-label">Personas, día, hora y zona</span><span class="k-input">Escribe aquí</span></div></div>', notes: ['Cuatro decisiones en un campo.']},
 good: {label: 'Paso a paso', html: '<div class="k-pad k-stack"><div class="k-steps" data-c="1"><span class="on">Personas</span><span>Día</span><span>Hora</span></div><div class="k-line"><span class="k-chip on">2</span><span class="k-chip">4</span></div></div>', notes: ['Se ve cuánto falta y solo se decide una cosa.']}}
```
`bad` is shown first, then `good`. 1–3 `notes` each (max 25 words). Note *n* needs an element with `data-c="n"` in that HTML: the engine outlines and numbers it. The number is drawn on a layer above the mock and looks for a spot without text next to the element, so `data-c` can go on any element, edges included. Leave some air near it: in a block packed with text there may be no free spot, and `play.cjs` will say so. Good and bad must differ **only** in what you are teaching.

```js ejemplo card
{type: 'build', title: 'Un selector de turnos', steps: ['Separa la decisión: primero turno, luego hora.', 'Turno con control segmentado de dos opciones.', 'Horas con botones de `48px` de alto.'],
 code: '.horas{\n  display:flex;\n  flex-wrap:wrap;\n  gap:8px;\n}\n.hora{min-height:48px}',
 html: '<div class="k-pad k-stack"><div class="k-seg"><span>Comida</span><span class="on">Cena</span></div><div class="k-line k-wrap"><span class="k-chip">20:30</span><span class="k-chip on">21:00</span></div></div>'}
```
2–6 `steps` (max 22 words). `code` is optional plain text (CSS, HTML or copy): escaped for you, `\n` for new lines, About 35 characters fit on one line at 360 px; longer lines wrap with a hanging indent, so nothing is cut. Prefer 35 or fewer; the validator warns above 44. `html` is the finished result.

```js ejemplo card
{type: 'try', title: 'Quita opciones', text: 'Baja el número de platos y mira cuándo deja de agobiar.',
 slider: {controls: [{key: 'n', label: 'Platos a la vista', min: 1, max: 6, value: 6}],
  view: v => `<div class="k-pad k-list">${['Arroz', 'Pulpo', 'Croquetas', 'Setas', 'Bacalao', 'Tarta'].slice(0, v.n).map(p => `<div class="k-row">${p}</div>`).join('')}</div>`}}
```
`slider` = `controls` + `view` + optional `goals` (same shapes as in *tune*); with `goals` it shows live «Cumple / No cumple». The alternative is `tap`:

```js ejemplo card
{type: 'try', title: 'Toca lo que decide', text: 'Toca cada zona y mira qué te está pidiendo.',
 tap: {html: '<div class="k-pad k-stack"><div class="k-title" data-r="0" style="padding:12px 0">¿Comida o cena?</div><div class="k-btn primary" data-r="1">Ver horas libres</div></div>', replies: ['La pregunta: una sola decisión.', 'La salida: qué pasa cuando ya has decidido.']}}
```
2 or more `data-r` zones, numbered from 0, one `replies` text for each. Zones about 44 px high; if a zone holds only an icon add `data-name="…"`.

```js ejemplo card
{type: 'key', num: 'Una cada vez', text: 'Parte las decisiones grandes en pasos y enseña pocas opciones claras en cada uno.'}
```
`text` max 30 words. `num` is optional, max 5 words: the figure or idea to remember.

## 6. Exercises

Common fields of **every** exercise:

| Field | Rule |
|---|---|
| `id`, `type`, `concept` | Unique id, mechanic, id of a concept of this world |
| `difficulty` | 1 recognises, 2 applies, 3 distinguishes subtle or combined cases |
| `explain` | Why the right answer is right. Max 45 words, 1–2 sentences. Shown after right **and** wrong answers, so it cannot say «has fallado» |
| `source` | One label from §8 |
| `context` | Small line above the question, max 28 words. Required in `ab`, `hunt`, `build`, `rewrite` |
| `prompt` | The question, max 16 words. Has a default in `ab`, `name`, `pattern`, `audit`, `rewrite` |
| `card` | Checks only |

**One defensible answer.** If a good designer could argue for another option, rewrite the item. Order is random everywhere, so never write «todas las anteriores», «A y B» or «la de arriba». The correct option must not give itself away by being the longest (the validator counts it: 50 % of the option questions at most). Wrong options must be real mistakes, not jokes. In `why`, say why *that* option is or is not right.

### 6.1 `ab` · Ojo de diseñador
Two versions, one better for a single reason. Mark what changes with `class="hl"` **in both**. Use `measure` (computed live) or `notes` (up to 7 words each), never both.

```js ejemplo item
{id: 'w02.p1-ab', type: 'ab', concept: 'w02.hick', difficulty: 1, context: 'Pantalla de bienvenida', measure: 'primaries',
 good: '<div class="k-pad k-stack"><div class="k-title">Horno Migas</div><div class="k-btn primary hl">Encargar pan</div><div class="k-btn tertiary hl">Ver horarios</div></div>',
 bad: '<div class="k-pad k-stack"><div class="k-title">Horno Migas</div><div class="k-btn primary hl">Encargar pan</div><div class="k-btn primary hl">Ver horarios</div></div>',
 explain: 'Una sola acción destacada ahorra la comparación.', source: 'Laws of UX · Ley de Hick'}
```

`measure` values. The player test fails unless good passes **and** bad does not:

| `measure` | Passes when | Classes needed |
|---|---|---|
| `contrast` | text of `.hl` ≥ 4,5:1 | `hl` |
| `contrast3` | border of `.hl`, or its text or icon colour if it has no border, ≥ 3:1 | `hl` |
| `gaps` | outer gap ≥ 1.8 × inner gap | inner: `i1` above `i2`; outer: `o1` above `o2` |
| `edges` / `edgesR` | all `.hl` share the left / right edge | `hl` (as wide as its text: `width:max-content`) |
| `fontRatio` | `.hl` font size ≥ 1.25 × `.base` | `hl`, `base` |
| `primaries` | exactly one `.primary` | `primary` |
| `size` | every `.hl` ≥ 48 × 48 px | `hl` |
| `sep` | gap from `q1` to `q2` ≥ 8 px | `q1`, `q2` (left to right) |
| `lineHeight` | `.hl` between 1.4 and 1.6 | `hl` |
| `fonts` | at most 2 font families in `.hl` | `hl` |
| `styles` | all `.hl` have the same colours, radius and height | `hl` |

### 6.2 `hunt` · Caza el fallo (practice only)
3–5 planted faults. Fault *i* has exactly one element with `data-f="i"`. Give **every other** meaningful element `data-ok` (3 or more): tapping one answers «Eso está bien». Never nest `data-f` or `data-ok` inside another. Each `data-f` zone must be at least 44 × 44 px even if the fault is «too small»: put the padding on the wrapper. Everything marked `data-ok` must really be right.

```js ejemplo item
{id: 'w02.p1-hunt', type: 'hunt', concept: 'w02.hick', difficulty: 2, context: 'Reservar mesa. Quieres cenar hoy con tu pareja.',
 screen: '<div class="k-phone"><div class="k-bar" data-ok><i data-i="back"></i>Reservar mesa</div><div class="k-pad k-stack"><div class="k-label" data-ok style="padding:14px 0">Hoy, 2 personas</div><div class="k-line k-wrap" data-f="0"><span class="k-chip">20:00</span><span class="k-chip">20:05</span><span class="k-chip">20:10</span><span class="k-chip">20:15</span><span class="k-chip">20:20</span></div><div data-f="1"><span class="k-input ph">Observaciones del comensal</span></div><div class="k-stack" data-f="2"><span class="k-btn primary">Reservar mesa</span><span class="k-btn primary">Ver la carta</span></div><div class="k-muted" data-ok style="padding:14px 0">Puedes cancelar hasta las 18:00.</div></div></div>',
 faults: [
  {concept: 'w02.hick', explain: 'Horas cada cinco minutos: demasiadas opciones casi iguales. Ofrece pocas y espaciadas.', source: 'Laws of UX · Ley de Hick'},
  {concept: 'w02.hick', explain: 'La pregunta está solo dentro del campo y se borra al escribir. Ponla encima.', source: 'Nielsen · heurística 6'},
  {concept: 'w02.hick', explain: 'Dos botones rellenos obligan a comparar. Deja uno principal.', source: 'Laws of UX · Ley de Hick'}],
 explain: 'Menos horas, una etiqueta fija y una sola acción principal.', source: 'Laws of UX · Ley de Hick'}
```
Each fault may have its own concept: failing it opens that concept's microlesson. `explain` max 35 words: the problem **and** the fix.

`prompt` is optional: it replaces «Encuentra N fallos», and the number of faults then appears under the screen.

### 6.3 `tune` · Ajusta
1–3 sliders on a live view. It must **fail** at the starting `value`s and **pass** with `solution`.

```js ejemplo item
{id: 'w02.p1-tune', type: 'tune', concept: 'w02.hick', difficulty: 2, prompt: 'Haz que el botón se acierte a la primera', context: 'App de reparto',
 controls: [{key: 'h', label: 'Alto del botón', min: 24, max: 64, value: 30, step: 1, unit: ' px'}],
 view: v => `<div class="k-pad" style="min-height:110px"><div class="k-btn primary x-boton" style="min-height:0;height:${v.h}px">Pedido entregado</div></div>`,
 goals: [{label: 'Alto táctil', goal: 'Mínimo 48 px', measure: 'height', target: '.x-boton', min: 48, unit: ' px'}],
 hint: 'Piensa en la yema del pulgar.', solution: {h: 52},
 explain: 'Con 48 dp hay margen para tocar sin apuntar.', source: 'Material Design'}
```
- Goal: `label`, `goal` (the condition in words), `measure` + `target` (+ `target2`), `min` and/or `max`, and optionally `dec` (decimals), `unit`, `pre`.
- `measure`: `contrast`, `borderContrast`, `width`, `height`, `size` (the smaller side), `gapY` (target above target2), `gapX`, `offsetX` (left edges), `fontSize`, `fontWeight`, `fontRatio` (target / target2), `lineHeight`, `chars` (characters per line).
- Named positions: when the value is not a figure, give the control `labels`, one short text (max 4 words) per position from `min` to `max`: `{key: 'm', label: 'Momento', min: 0, max: 2, value: 0, labels: ['Al salir del campo', 'Al enviar', 'Al escribir']}`. The player sees the word instead of the number. Works in *try* sliders too.
- A goal that only looks at a control with `labels` shows the word, not the number. This is detected on its own; if a `get` is more complex, say which control with `control: 'm'`.
- Numbers are printed the Spanish way (1.500, 4,5). In text that `view` builds, use `UXPAD.kit.miles(n)`.
- `contrast` reads any colour the browser understands (hex, `rgb`, `oklch`…) and mixes transparent layers. It does **not** measure gradients or background images: give the text a solid background if it has to be measured.
- Free measure: `get: (v, root) => number` instead of `measure`. Free condition: `ok: (n, v, root) => boolean` instead of `min`/`max`.
- If a threshold is yours and not the source's, say so in `explain` («el listón de este ejercicio»).

### 6.4 `name` · Nombra el principio
`scenario` (max 45 words), optional `html`, 3–4 `options` `{t, why, ok}`; exactly one with `ok: true`. `t` max 14 words, `why` max 30.

```js ejemplo item
{id: 'w02.p1-name', type: 'name', concept: 'w02.hick', difficulty: 1, context: 'Carta de un restaurante', scenario: 'Pasas de 60 platos en una lista a 6 categorías, y la gente pide antes.',
 options: [{t: 'Ley de Hick', ok: true, why: 'Hay menos opciones que comparar a la vez.'}, {t: 'Ley de Fitts', why: 'Trata del tamaño y la distancia de lo que se toca.'}, {t: 'Ley de Jakob', why: 'Trata de lo aprendido en otros productos.'}],
 explain: 'Con menos opciones a la vista, decidir lleva menos tiempo.', source: 'Laws of UX · Ley de Hick'}
```

### 6.5 `pattern` · Elige el patrón
`brief` `{user, task, platform}` (max 14 words each) and 3–4 `options` with `html`. `t` is the pattern's name and is always visible, so it must not reveal the answer. Keep mocks low (about 200 px): three are stacked.

```js ejemplo item
{id: 'w02.p1-pattern', type: 'pattern', concept: 'w02.hick', difficulty: 2, brief: {user: 'Cliente que repite cada semana', task: 'Encargar el pan de siempre', platform: 'App de iOS'},
 options: [
  {t: 'Repetir el último pedido', ok: true, html: '<div class="k-ios"><div class="k-bar">Inicio</div><div class="k-pad k-stack"><div class="k-card"><b>Hogaza y dos barras</b><div class="k-btn primary">Repetir pedido</div></div></div></div>', why: 'Resuelve lo habitual con una sola decisión.'},
  {t: 'Catálogo completo', html: '<div class="k-ios"><div class="k-bar">Inicio</div><div class="k-pad k-list"><div class="k-row">Hogaza</div><div class="k-row">Barra</div><div class="k-row">Chapata</div></div></div>', why: 'Obliga a rehacer el pedido entero cada semana.'},
  {t: 'Buscador', html: '<div class="k-ios"><div class="k-bar">Inicio</div><div class="k-pad"><div class="k-input ph"><i data-i="search"></i>Buscar pan</div></div></div>', why: 'Hay que recordar y escribir lo que ya se sabe.'}],
 explain: 'Si la tarea se repite, ofrece repetirla.', source: 'Laws of UX · Ley de Hick'}
```

### 6.6 `order` · Ordena el flujo
3–7 `steps` **in the right order** (max 10 words), up to 3 `distractors` `{t, why}` to discard. Only one order may be right: if two steps can be swapped, merge them or use `context` to fix the criterion.

```js ejemplo item
{id: 'w02.p1-order', type: 'order', concept: 'w02.hick', difficulty: 2, prompt: 'Ordena el encargo de una tarta', context: 'De la decisión que condiciona a las demás hasta el pago',
 steps: ['Elegir el día de recogida', 'Elegir una tarta disponible ese día', 'Escribir la dedicatoria', 'Pagar'], distractors: [{t: 'Valorar la aplicación', why: 'Interrumpe antes de terminar.'}],
 explain: 'El día decide qué tartas hay. Así no se elige algo imposible.', source: 'Nielsen · heurística 5'}
```

### 6.7 `sort` · Clasifica
2–4 `buckets` (max 6 words) and 3–8 `cards` `{t, b, why}`; `b` is the bucket index. No empty bucket. A card may carry `html` (a small mock) as well as `t`.

```js ejemplo item
{id: 'w02.p1-sort', type: 'sort', concept: 'w02.hick', difficulty: 2, prompt: '¿Qué enseñas primero en la app de un bar?', buckets: ['A la vista', 'En «Ver más»'],
 cards: [{t: 'Reservar mesa', b: 0, why: 'Es la tarea principal.'}, {t: 'Condiciones legales', b: 1, why: 'Deben estar, pero se consultan poco.'}, {t: 'Ver la carta', b: 0, why: 'Ayuda a decidir la visita.'}, {t: 'Historial de facturas', b: 1, why: 'Uso ocasional.'}],
 explain: 'Lo frecuente a la vista; lo ocasional, a un toque.', source: 'Laws of UX · Ley de Hick'}
```

### 6.8 `match` · Empareja
3–5 `pairs` `[left, right]`, max 12 words per side (5 or fewer is better: each side is 160 px wide). Every left must fit **only** its own right.

```js ejemplo item
{id: 'w02.p1-match', type: 'match', concept: 'w02.hick', difficulty: 2, prompt: 'Une el problema con su arreglo', pairs: [['Demasiadas horas', 'Agrupar por turno'], ['Demasiados campos', 'Pedirlos por pasos'], ['Demasiados botones', 'Destacar uno']],
 explain: 'Tres formas de reducir lo que se compara a la vez.', source: 'Laws of UX · Ley de Hick'}
```

### 6.9 `myth` · Verdadero o mito
`statement` (max 28 words), `truth` true or false, optional `html`. Between 25 % and 75 % of the world's statements must be true. Avoid «siempre» and «nunca» as a giveaway.

```js ejemplo item
{id: 'w02.p1-myth', type: 'myth', concept: 'w02.hick', difficulty: 1, statement: 'La ley de Hick obliga a dejar tres opciones como máximo.', truth: false, explain: 'No fija ningún número. Dice que decidir lleva más tiempo cuantas más opciones hay y más complejas son.', source: 'Laws of UX · Ley de Hick'}
```

### 6.10 `build` · Construye (the star: put your best work here)
3–6 `decisions`; the preview changes with each one. At the end the player compares their version with the best one and reads the why of each.

```js ejemplo item
{id: 'w02.p1-build', type: 'build', concept: 'w02.hick', difficulty: 2, prompt: 'Construye la tarjeta de un menú de grupo', context: 'Quien organiza la cena quiere decidir en un minuto',
 preview: '<div class="k-pad"><div class="k-card"><div class="k-title">{{nombre}}</div><p>{{texto}}</p><div class="k-stack">{{botones}}</div></div></div>',
 decisions: [
  {key: 'nombre', q: '¿Cómo titulas el menú?', empty: 'Menú', options: [{t: 'Con nombre y precio', v: 'Menú Brasa, 32 €', ok: true, why: 'Da los dos datos que se comparan.'}, {t: 'Con un código', v: 'Menú G-02', why: 'No dice nada a quien organiza.'}, {t: 'Con un lema', v: 'Vive la experiencia', why: 'No ayuda a comparar.'}]},
  {key: 'texto', q: '¿Qué explicas?', options: [{t: 'Lo que incluye, en una línea', v: 'Tres entrantes, principal y postre.', ok: true, why: 'Se compara de un vistazo.'}, {t: 'La historia del plato estrella', v: 'Nuestra brasa nació hace años en un patio.', why: 'Interesante, pero no decide.'}, {t: 'Nada', v: '&nbsp;', why: 'Obliga a llamar para preguntar.'}]},
  {key: 'botones', q: '¿Qué acciones pones?', options: [{t: 'Una principal y una de texto', v: '<div class="k-btn primary">Elegir Brasa</div><div class="k-btn tertiary">Ver los platos</div>', ok: true, why: 'Una decisión clara y una salida para dudar.'}, {t: 'Tres botones rellenos', v: '<div class="k-btn primary">Elegir</div><div class="k-btn primary">Platos</div><div class="k-btn primary">Llamar</div>', why: 'Compiten entre sí.'}]}],
 explain: 'Nombre, precio, contenido y una acción: justo lo que se compara.', source: 'Laws of UX · Ley de Hick'}
```
- `preview` is a string with `{{key}}`, or a function `v => html` when one piece affects another. Each `key` must appear in it.
- An option: `t` (label), `v` (**string** inserted in the preview: HTML, CSS value or text; two options cannot have the same `v`), `why`, `ok`. 2–4 per decision, one correct.
- `empty` (optional) is what shows before choosing. Give one whenever `v` sits inside a `style`.
- Each choice must be **visible** in the preview, the best build must be impeccable (contrast, 48 px), and decisions must be about concrete values, components or copy.

### 6.11 `rewrite` · Reescribe
Microcopy. `original` (max 35 words) is what is there today; optional `html` to show it inside a mock instead.

```js ejemplo item
{id: 'w02.p1-rewrite', type: 'rewrite', concept: 'w02.hick', difficulty: 1, mode: 'choose', prompt: 'Simplifica esta pregunta', context: 'Reserva de mesa', original: 'Seleccione franja horaria preferente',
 options: [{t: '¿Comida o cena?', ok: true, why: 'Dos opciones claras, dichas como en el bar.'}, {t: 'Seleccione una franja', why: 'Más corta, pero igual de fría.'}, {t: 'Indique su preferencia de horario', why: 'Sigue sin decir qué opciones hay.'}],
 explain: 'Preguntar con las opciones dentro ahorra un paso.', source: 'Nielsen · heurística 2'}
```
Free mode (practice only). Claude grades it when available; otherwise the player compares with `model` and ticks the list. It passes with all lines but one.

```js ejemplo item
{id: 'w02.p1-free', type: 'rewrite', concept: 'w02.hick', difficulty: 3, mode: 'free', prompt: 'Reescribe este aviso', context: 'Ya no quedan mesas a las 21:00, pero sí a las 20:30 y a las 22:00.', original: 'Sin disponibilidad.', task: 'Escribe el aviso que verá la persona',
 rubric: ['Dice que las 21:00 están completas', 'Ofrece las dos horas libres', 'Usa palabras de la calle'], model: 'A las 21:00 estamos completos. ¿Te va bien a las 20:30 o a las 22:00?',
 explain: 'Un no con dos alternativas deja una decisión fácil.', source: 'Nielsen · heurística 9'}
```
`rubric`: 3–5 lines that can be checked by reading the text. `model` must meet all of them.

### 6.12 `audit` · Auditoría
`screen` with **exactly one** `data-mark`; 3–4 `options`; `severity`: `cosmetico`, `menor`, `mayor` or `critico`; `severityWhy` (max 30 words); `tolerance` 1 (default: the neighbouring level is accepted) or 0. The player is told: cosmético «se nota, pero no estorba»; menor «molesta o hace dudar»; mayor «frena a mucha gente»; crítico «impide terminar o causa daño».

```js ejemplo item
{id: 'w02.p1-audit', type: 'audit', concept: 'w02.hick', difficulty: 2, context: 'Elegir hora para cenar', prompt: '¿Qué principio incumple lo marcado?',
 screen: '<div class="k-pad k-stack"><div class="k-title">Elige hora</div><div class="k-line k-wrap" data-mark><span class="k-chip">20:00</span><span class="k-chip">20:05</span><span class="k-chip">20:10</span><span class="k-chip">20:15</span><span class="k-chip">20:20</span><span class="k-chip">20:25</span></div></div>',
 options: [{t: 'Ley de Hick', ok: true, why: 'Muchas opciones casi iguales que comparar.'}, {t: 'Ley de Fitts', why: 'Los botones tienen buen tamaño.'}, {t: 'Ley de proximidad', why: 'Las horas están bien agrupadas.'}],
 severity: 'menor', severityWhy: 'Se puede reservar, pero cuesta más de lo necesario.', explain: 'Ofrece horas cada media hora y agrupa por turno.', source: 'Laws of UX · Ley de Hick'}
```

### 6.13 `challenge` · Reto real (practice only)
An off-screen task on the player's own project. No `prompt` or `context`: it has `title` and `goal`.

```js ejemplo item
{id: 'w02.p1-reto', type: 'challenge', concept: 'w02.hick', difficulty: 2, title: 'Quita una decisión', minutes: 20, goal: 'Busca en una web tuya la pantalla con más opciones y simplifícala.',
 steps: ['Cuenta las opciones que se ven sin desplazar.', 'Marca las que casi no se usan.', 'Agrupa, aplaza o quita al menos una.'], template: 'Pantalla:\nOpciones antes:\nOpciones después:\nQué he quitado o agrupado:\nPor qué:',
 checklist: ['He contado las opciones antes y después', 'Lo imprescindible sigue a la vista', 'He probado la pantalla nueva en el móvil'], explain: 'Quitar una decisión en tu propio producto fija la idea.', source: 'Laws of UX · Ley de Hick'}
```
`minutes` 5–120, 3–7 `steps`, `template` (with `\n`), 3–8 `checklist` lines (all must be ticked to finish).

## 7. Mock-UI kit

A mock is an HTML string made of kit classes. The app draws the border round it and strips all interaction. Its width is about **324 px** on a 360 px phone: nothing may be wider. Mocks are always light, in both themes: never use the app's own colour variables.

**Rules**
- Allowed classes: the `k-` ones, the modifiers and hooks listed here, and your own if they start with **`x-`**. Any other class fails validation, because it could collide with the app.
- Use `div`, `span`, `p`, `b`, `table`, `br`, `i`. Forbidden: `<button> <a> <input> <img> <form> <script>`, URLs, `url()`, `on…=` attributes, `position:fixed`, `vw`/`vh`, emoji.
- Inline `style` is for the property under test or a small tweak, not for redrawing components.
- Escape hatch: a `<style>` at the start of the mock. It is scoped to that mock with CSS nesting: `<style>.x-mapa{height:120px;background:#dfe9dc}</style><div class="x-mapa"></div>`. No `@import`, no `:root`.
- Invented brands only. Free to reuse: Restaurante Lumbre, Horno Migas, Clínica Paso; person: Julia Sanz; julia@ejemplo.es; 600 555 010; Calle del Olmo, 8. No real companies, not even as examples.
- In `good`, in correct options and in `build` cards **everything** must be right: contrast 4,5:1, targets 48 px, fixed labels. `play.cjs` measures the contrast of good mocks. If a lesson `text` card shows low contrast on purpose, add `data-lc` to that element.

**Brand colour**, on the outer element (all pass 4,5:1 with white): `k-teja` (default), `k-azul`, `k-miel`, `k-verde`, `k-morado`, `k-tinta`. Use it in styles as `var(--c)`.

| Piece | Markup |
|---|---|
| Padding, no frame | `<div class="k-pad">…</div>` |
| Vertical stack, 12 px | add `k-stack` (`k-pad k-stack`) |
| Row / ends apart / equal widths / wraps | `k-line` / `+ k-between` / `+ k-fill` / `+ k-wrap` |
| Two columns; centred | `k-grid2`; `k-center` |
| Neutral phone | `<div class="k-phone"><div class="k-bar">…</div><div class="k-pad">…</div></div>` |
| iPhone / Android look | `k-ios` / `k-android` instead of `k-phone` (status bar, title and buttons adapt) |
| Desktop browser | `<div class="k-web" data-url="lumbre.es"><div class="k-screen"><div class="k-desk">…</div></div></div>`: inside `k-desk` you design at **720 px** and it is scaled to fit. Use text of 20 px or more. **If the text has to be read, use `k-desk near`** (480 px wide, scaled about 0.67) with text of 18 px or more. No contrast or size `measure` in either |
| Tablet | Same with `k-tablet` instead of `k-web`: `<div class="k-tablet"><div class="k-screen"><div class="k-desk near"><div class="k-pad">Pedidos de hoy</div></div></div></div>` |
| Desktop with sidebar | `<div class="k-web" data-url="migas.app"><div class="k-screen"><div class="k-desk near"><div class="k-side"><div class="k-nav"><span class="on">Pedidos</span><span>Clientes</span></div><div class="k-main"><div class="k-h1">Pedidos</div></div></div></div></div></div>` |
| Top bar | `<div class="k-bar"><i data-i="back"></i>Título<span class="end"><i data-i="more"></i></span></div>` |
| Bottom tabs | `<div class="k-tabs"><span class="on"><i data-i="home"></i>Inicio</span><span><i data-i="user"></i>Perfil</span></div>` |
| Top tabs / segmented | `k-toptabs` / `k-seg`, with `<span class="on">` |
| Text | `k-h1` (24), `k-title` (18), plain (15), `k-muted` (14, grey), `k-price`, `k-link` |
| Buttons | `k-btn` + `primary`, `secondary`, `tertiary`, `danger` (`danger solid` inside its own confirmation) or `off` (disabled) |
| Icon button / floating | `<span class="k-icon"><i data-i="trash"></i></span>` / `<div class="k-fab"><i data-i="plus"></i>Nueva cita</div>` |
| Field | `<div class="k-field"><span class="k-label">Correo</span><span class="k-input">julia@ejemplo.es</span><span class="k-help">Ayuda</span></div>` |
| Field states | `k-input` + `ph` (example text), `bad`, `good`, `focus`, `area`; error: `<span class="k-error"><i data-i="warn" data-s="20"></i>Falta la @</span>` |
| Selection | `k-chip` (`on`), `k-check` (`on`), `k-radio` (`on`), `<span class="k-switch"></span>` (`off`) |
| List | `<div class="k-list"><div class="k-row">Texto<span class="end">Dato</span></div></div>` |
| Card, tinted block, divider | `k-card`, `k-tint`, `k-hr` |
| Image, thumbnail, avatar | `<div class="k-img"></div>`, `<div class="k-img k-thumb"></div>`, `<span class="k-avatar">JS</span>` |
| Badge, counter | `k-badge` (`brand`), `k-count` |
| Notice / toast | `k-alert` (`good`, `warn`, `bad`) / `<div class="k-toast">Cita borrada<b>Deshacer</b></div>` |
| Dialog | `<div class="k-dim"><div class="k-dialog">…</div></div>` |
| Bottom sheet | `<div class="k-dim bottom"><div class="k-sheet">…</div></div>` |
| Loading | `<div class="k-skel"></div>`, `k-skel big`, `<span class="k-spin"></span>`, `<div class="k-prog"><span style="width:40%"></span></div>` |
| Steps | `<div class="k-steps"><span class="on">Día</span><span>Hora</span></div>` |
| Empty state | `<div class="k-empty"><i data-i="calendar"></i><b>Aún no tienes citas</b><div class="k-btn primary">Pedir cita</div></div>` |
| Chat | `<div class="k-chat"><div class="k-msg">¿A qué hora abrís?</div><div class="k-msg me">A las 9:00</div></div>` (`me` = the user's own message) |
| Scanned document and its reading | `<div class="k-pad k-ocr"><div class="k-doc">Harina 25 kg<br>Total 18,40</div><div class="k-stack"><span class="k-label">Total leído</span><span><span class="k-doubt">18,40 €</span></span></div></div>` (`k-doubt` = low confidence) |
| Flow diagram | `<div class="k-pad k-flow"><div class="k-node start">Inicio</div><div class="k-arrow"></div><div class="k-node decision">¿Hay mesa?</div><div class="k-arrow">Sí</div><div class="k-node">Pedir datos</div></div>` |
| Site map | `<div class="k-pad k-flow"><div class="k-node">Inicio</div><div class="k-kids"><div class="k-node">Carta</div><div class="k-node">Reservar</div><div class="k-node">Contacto</div></div></div>` (up to 4 children per row) |
| Wireframe | `<div class="k-pad k-stack"><div class="k-wire img"><span>Foto</span></div><div class="k-wtext"></div><div class="k-wtext" style="width:60%"></div><div class="k-wire">Botón: reservar</div></div>` |
| QR that cannot be scanned | `<div class="k-qr"></div>` |
| Table | `<table class="k-table">`, class `n` on numeric cells |

**Helpers that return HTML** (call them inside your mock strings through `UXPAD.kit`):

| Helper | What it draws |
|---|---|
| `bars([['Lun', 12], ['Mar', 30]], {unit: ' €', max: 40, on: 1})` | Horizontal bars with their figures. `on` highlights one row; `max` fixes the scale (use it to compare two charts) |
| `line([['Ene', 120], ['Feb', 180]], {unit: ' €', on: 1})` | Line chart starting at 0, with the first and last label and the figure of the highlighted point |
| `motion(html, {from: 'opacity:0;transform:translateY(12px)', ms: 250, curve: 'ease-out', delay: 0})` | Real motion: the piece enters from `from` to its place every time it is drawn (each time a card opens or a slider moves). With «reducir movimiento» it appears already in place |

```js ejemplo card
{type: 'try', title: 'Mide la entrada', text: 'Cambia la duración y mira cómo entra el aviso.',
 slider: {controls: [{key: 'd', label: 'Duración', min: 100, max: 1500, step: 100, value: 1200, unit: ' ms'}],
  view: v => `<div class="k-pad k-stack" style="min-height:170px">${UXPAD.kit.motion('<div class="k-toast">Mesa reservada</div>', {ms: v.d})}${UXPAD.kit.bars([['Duración', v.d]], {unit: ' ms', max: 1500})}</div>`}}
```

You can also write the motion yourself in the mock's `<style>`: `transition` plus a nested `@starting-style`, animating only `transform` and `opacity`. No endless animations.

**Icons**: `<i data-i="name"></i>`, 22 px; `data-s="18"` for another size. They take the text colour. Names: `back` `next` `down` `up` `check` `x` `plus` `minus` `menu` `more` `search` `eye` `target` `sliders` `filter` `lock` `book` `chart` `home` `repeat` `calendar` `trash` `edit` `heart` `star` `share` `clock` `pin` `phone` `mail` `user` `users` `bell` `cart` `bag` `settings` `info` `warn` `camera` `image` `card` `download` `send` `pause` `play` `mic` `layers` `tag` `text` `link` `pairs` `order` `boxes` `scale` `flag` `shield` `copy` `chat` `bulb` `medal` `bolt`.

**Hooks**: `hl i1 i2 o1 o2 q1 q2 base` (measures, §6.1), `data-c` (example callouts), `data-r` (tap), `data-f` / `data-ok` (hunt), `data-mark` (audit), `data-name` (accessible name of an icon-only zone in hunt or tap), `data-lc` (low contrast on purpose).

## 8. Sources

`source` must be **exactly** one of these forms; the validator rejects anything else.

| Label | For |
|---|---|
| `WCAG 2.2 · 1.4.3` (any criterion number) | Accessibility criteria. Check number and level at w3.org |
| `Nielsen · heurística 1` … `10` | The ten heuristics (names below) |
| `Laws of UX · Ley de Hick` (Ley, Efecto, Principio, Regla, Umbral, Navaja, Paradoja, Memoria, Carga, Flujo, Modelo, Sobrecarga, Fragmentación, Atención, Sesgo…) | Laws from lawsofux.com, by their Spanish name |
| `Apple HIG` or `Apple HIG · <componente>` | Apple guidelines |
| `Material Design` or `Material Design · <componente>` | Google guidelines |
| `Buenas prácticas · <tema>` | Rules of thumb of a trade other than visual design, e.g. `Buenas prácticas · trabajo por encargo`. Not a standard either, and never a place for figures |
| `Buenas prácticas (Refactoring UI / Practical UI)` | Rules of thumb for spacing, type and hierarchy. Not a standard: never call it a norm |
| `Baymard Institute` | E-commerce and checkout research |
| `web.dev · Core Web Vitals` or `web.dev · <tema>` | LCP, INP, CLS and other web.dev guides |
| `W3C WAI · <tema>` | Tutorials and guides from the W3C Web Accessibility Initiative (not the WCAG criteria themselves) |
| `NN/g · <tema>` | Nielsen Norman Group articles |
| `EN 301 549 / Ley 11/2023` | Accessibility law, EU and Spain |
| `Don Norman · <concepto>` | Affordance, signifier, mapping, feedback… |
| `Steve Krug`, `Atomic Design` | Their books |
| `Libro · <título>` | Any other book |
| `Framer · <tema>` | Framer's own help and docs |
| `MDN · <tema>` | HTML, CSS and browser behaviour |
| `W3C · <tema>` | W3C documents that are not WCAG or WAI, e.g. internationalisation |
| `RGPD / AEPD · <tema>` | Data protection: the regulation and the Spanish agency's guides |
| `Design Council · <tema>` | Double Diamond and its method |
| `DSDM · MoSCoW` | Prioritising (exactly this text) |
| `LSSI · <tema>` | Spanish law on online services and commercial messages |
| `Reglamento (UE) 2024/1689 (IA) · <tema>` | The EU AI Act |
| `Reglamento (UE) 1169/2011 · <tema>` | Food information, e.g. allergens |
| `Google · <tema>` | HEART, People + AI Guidebook |
| `Microsoft · Directrices de interacción humano-IA` | The guidelines for human-AI interaction (exactly this text) |

Heuristic names, always these: 1 Visibilidad del estado del sistema; 2 Coincidencia entre el sistema y el mundo real; 3 Control y libertad del usuario; 4 Consistencia y estándares; 5 Prevención de errores; 6 Reconocer antes que recordar; 7 Flexibilidad y eficiencia de uso; 8 Diseño estético y minimalista; 9 Ayudar a reconocer, diagnosticar y recuperarse de errores; 10 Ayuda y documentación.

**Honesty about facts**
- A label is a promise: the source really says that. If it only inspires your example, write the example as yours and keep the rule as theirs.
- **Never invent statistics, studies or quotes.** A figure appears only if you have checked it in the source that the label names. When in doubt, leave the figure out. The validator warns about every percentage.
- «Mucha gente», «la mayoría» and similar are claims too: avoid them unless the source says it.
- Verified figures you may use without checking again: text contrast AA 4,5:1, and 3:1 for large text (from 24 px, or about 18,66 px bold) (1.4.3); AAA 7:1 and 4,5:1 (1.4.6); components and meaningful graphics 3:1 (1.4.11); minimum target AA 24 × 24 px with exceptions (2.5.8), AAA 44 × 44 px (2.5.5); Apple 44 × 44 pt; Material 48 × 48 dp with about 8 dp between targets; line-height 1,4–1,6 and 45–75 characters as good practice. Ratios are never rounded up.
- Do not copy sentences from any source. Explain in your own words.

## 9. How to work

1. List your concepts (id, rule, source) and check each fact at its source.
2. Split them into units and write the first unit completely. Run both commands. Look at the screenshots.
3. Write the rest. Vary the settings (restaurante, clínica, panadería, web, app) and do not repeat World 1's examples: `data/w01.js` already covers contrast, spacing, alignment, hierarchy, type, targets, consistency, button labels and the basics of status, language, exit, errors and recognition. Go deeper instead of repeating.
4. Final pass, reading only the text: is it Spanish from Spain, short and concrete? Could another option also be right? Would someone who failed understand it now?

**Large files**: write the file with your file-writing tool and in parts if needed; a shell command longer than about 120 KB does not start.

**Common validator errors**

| Message | Fix |
|---|---|
| `clase «…» no permitida` | Use a kit class or rename yours to `x-…` |
| `etiquetas mal cerradas` | Check the nesting near that tag |
| `la respuesta correcta es la más larga` | Shorten the right one or lengthen a wrong one with real content |
| `maqueta cortada por la derecha` (play) | Wider than the screen: use `k-wrap`, shorter text or fewer columns |
| `ya cumple con los valores de salida` (play) | Move the starting `value` away from the goal |
| `la medida no separa las versiones` (play) | Good must pass the measure and bad must not |
| `el número N tapa texto` (play) | Move `data-c` to a smaller element or leave some air around it |
| `maqueta buena con poco contraste` (play) | Fix the colour, or `data-lc` if it is on purpose in a `text` card |

**Report when you finish**: file size, the validator's summary line, both `play` results, sources you checked and any fact you could not verify, and anything the engine did not let you do.
