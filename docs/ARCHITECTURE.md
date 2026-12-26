# Architecture

Geckulator consists of three parts and a small connection between them. There is no build step: the
browser runs the files as they are.

```
                     ┌──────────────────────────────┐
     taps, keys ───▶ │ ui      shows and reports    │
                     └───────┬──────────────▲───────┘
                  onAction() │              │ showLanguage(), render(screenData)
                     ┌───────▼──────────────┴───────┐
                     │ app.js  connects the parts   │
                     └───┬──────────────────────┬───┘
                     ┌───▼──────────┐   ┌───────▼──────┐
                     │ state        │   │ core         │
                     │ remembers    │   │ calculates   │
                     └──────────────┘   └──────────────┘
```

| Part | Files | Task |
|---|---|---|
| core | `js/core/` | check the input, calculate (also the formulas), format the result as text |
| state | `js/state/` | input, `Ans`, variables, memory, history, settings, constants, formulas |
| ui | `js/ui/` | keys, pages, display, views, explanations, keyboard, installing, updates, texts |
| connection | `js/app.js` | passes key presses to state, asks core, hands the ui what to show |

## Who may call whom

- **core** is pure calculation. It knows neither ui nor state. Angle mode, `Ans` and variables come
  in as parameters, and `{ ok: true, value }` or `{ ok: false, error }` comes back. No `document`,
  `window` or `localStorage`.
- **state** remembers and reports changes (`subscribe`). It does not calculate and does not touch
  the page.
- **ui** shows and reports key presses. It does not calculate and never calls `math.js`, core or
  state itself.
- **app.js** is the only place that knows all three. It does not calculate itself.

`tests/structure.test.js` checks these rules.

All files are plain scripts (no ES modules), so that the page also runs by double click. Every file
wraps its code in a function and adds what others need to `Geckulator.core`, `Geckulator.state` or
`Geckulator.ui`. The order of the `<script>` tags in `index.html` matters: a file may use what
earlier files have created.

## The path of a key press

Example: the key **7**.

1. `ui/keypad.js`: the button is clicked and passes on its entry of `ui/keys.js`. For a key of the
   middle field, `ui/pages.js` passes it on and then goes back to the start page.
2. `ui/screen.js`: `handle('insert', '7')`. Only `'view'` (cons, history, formulas, guide) stays
   in the ui, everything else goes to `onAction`. In HEX a digit becomes the unit `h7`.
3. `app.js`: `ACTIONS.insert` is `store.insert`.
4. `state/store.js`: `state.input.insert()` returns the new input, then the store reports the
   change.
5. `app.js`, `render()`: `screen.showLanguage()` (does nothing unless the language changed). Then
   `buildScreenData()` gets the state, calls `core.calculate()` for the preview and turns all
   numbers into text with `core.format()`.
6. `ui/display.js`: draw the input line with its cursor and the result again, powers of ten as
   ×10 with a raised exponent.

A key that is held for half a second shows its explanation instead (`ui/help.js`), and the
click after it is swallowed.

The computer keyboard (`ui/keyboard.js`) produces the same actions. On **=**, `app.js` calls the
core in `evaluate()` and puts the result into `Ans` and the history with `store.acceptResult()`. An
error is kept in the store, the input stays. In a formula, **=** is **Enter** and confirms a value.

## The middle field and the views

The three rows between the settings row and the digits are one grid. `ui/keys.js` has a table for
each of its five pages, and `ui/pages.js` changes the page when a finger or the mouse drags it. The
constants, the history, the list of formulas and the guide are views that take the place of all keys
(`ui/views.js`). No key opens further keys.

## The path of a calculation in the core

Every key inserts a **unit**, for example `7`, `+` or `sin(`. So the input is a list of such units
(the computer keyboard uses the same units, and the tests may also give a text).

| Step | File | Example `200+10%` |
|---|---|---|
| 1. split into words | `read.js` | number 200, `+`, number 10, `%` |
| 2. apply precedence, translate into math.js notation | `translate.js` | `addPercent(200, 10)` |
| 3. build the tree | `math.parse` | tree with the call `addPercent` |
| 4. check the tree against the list of allowed parts | `check.js` | only numbers, known names, `+ − * /` and functions of `core.FUNCTIONS` |
| 5. evaluate the tree | `evaluate.js`, `functions.js`, `complex.js` | `{ re: 220, im: 0 }` |
| 6. write it as text | `format.js` | `220` |

math.js only builds the tree in step 3. The calculation uses our own functions: that way angle
mode, percent, exact angles and error messages are right. And whatever else math.js could do
(units, matrices, assignments) is already rejected in step 4.

`format.js` writes a power of ten with an `e`, as in `1e-20`. `ui/display.js` draws it as ×10 with
a raised exponent, and the `E` of the input the same way.

All values are `{ re, im }`. `complex.js` calculates `ln` and the inverse functions with its own
formulas, because math.js loses digits with very small and very large complex numbers.

A value can also carry an exact fraction, `exact: '1/3'` (`fractions.js`). The one exception to
"our own functions": the `Fraction` class of math.js adds, multiplies and divides these fractions.
It gets values, never the input. `fraction: true` marks a value that came through the key `a/b` and
is shown as a fraction.

## Formulas

`core/formulas.js` defines the formulas: the variables to ask, the text to show and how to calculate
the results, mostly as an input such as `'{a} × {h} ÷ 2'`. `state/formula.js` holds which value is
asked and those entered. `app.js` calculates each value on **Enter** and the results after the last
one. A formula of the user is just its units; `core.formulaVariables()` in `calculate.js` checks it
and finds its variables. The list (`ui/formulas.js`) has a tab for each `area` and one for the
formulas of the user; the tabs of the guide and the formulas come from `ui/views.js`.

## Languages

`ui/texts.js` holds one block of texts for each language, all with the same names. `ui/screen.js`
picks one: the setting `language`, or with `'auto'` the first language of the browser that there is,
else English. `showLanguage()` puts it into `ui.texts` and writes the fixed texts and the keys
again; display and views read `ui.texts` when they draw. The core only knows the decimal mark:
`app.js` passes it to `core.format()`.

## Data that stays

`state/storage.js` keeps `Ans`, memory, variables, history, settings, the constants used last and
the formulas of the user as JSON in `localStorage` under the key `geckulator`. The input line and
the entry of a formula are not saved. If the storage is blocked or its content is broken, the
start values are used; every field is checked on its own. In the settings, `resetSettings()` puts
the settings back to their start values, and `resetAll()` removes this one entry after asking.

## Offline and new versions

`service-worker.js` stores all files of its list `FILES` on the first visit and then serves them
from this cache. `VERSION` is a fingerprint of these files (`tools/update-version.js`). When it
changes, the browser loads the new version in the background, the app shows "New version
available", and only after **Reload** the new version takes over. There is no service worker on
`file://`.

The version number that users see under Help → Info is another one: it is set in `package.json`,
and the same tool copies it into `js/ui/screen.js`.

## A new key

1. `js/ui/keys.js`: put an entry `key(id, row, col, label, action, kind)` into a block or a page.
   A word as label (like "Help") is left empty here and put into `keyLabels[id]` of every language.
2. `js/ui/texts.js`: add the name for screen readers under `keyNames[id]` and its explanation
   under `help.keys[id]`, in all five languages. An example goes into `js/ui/examples.js`.
3. If the key inserts a new symbol, `js/core/read.js` must know it. If it should look different on
   screen, it goes into `SHOWN_AS` in `js/ui/display.js`, or per language into `unitNames`.
4. If the computer keyboard should type it too: `js/ui/keyboard.js`.
5. `tests/browser/run.js`: add to `KEY_CHECKS` what the key does. Otherwise the browser test reports
   that a key is not checked.
6. `node tools/update-version.js`, then `node --test`.

A key that works only in HEX, or only outside of it, gets `base: 'hex'` or `base: 'decimal'`.

## A new formula

1. `js/core/formulas.js`: add an entry with `id`, `area`, `template`, `variables` (at most six)
   and `results` (or `solve`). A constant in the results is its unit, e.g. `const:g`.
2. `js/ui/texts.js`: add its name under `formulas.names[id]` and its explanation
   `[purpose, method, example]` (behind **?**) under `formulas.explanations[id]`, in all five
   languages; a symbol that differs between languages goes into `formulas.symbols`.
3. `node tools/update-version.js`, then `node --test`.

## A new constant

1. `js/core/constants.js`: add `constant(id, symbol, value, siUnit)` to its group. The input line
   holds it as the unit `const:<id>`; with at most six letters in `id` it can be saved.
2. `js/ui/texts.js`: add `[name, short name]` under `constants.names[id]` and one sentence under
   `constants.about[id]`, in all five languages.
3. `node tools/update-version.js`, then `node --test`.

## A new function

Example: the cotangent `cot` on the page of the inverse functions.

1. `js/core/functions.js`: write the function and enter it into `core.FUNCTIONS`. It gets the angle
   mode and values `{ re, im }`:

   ```js
   function cot(angleMode, a) {
     return divide(angleMode, cos(angleMode, a), sin(angleMode, a));
   }
   ```

2. `js/core/read.js`: add the name with the functions: `addSymbols('function', 'cot', ['cot']);`
3. `js/ui/keys.js`, page `right`: `key('cot', 1, 1, 'cot', ['insert', 'cot(']),`
4. `js/ui/texts.js`: `cot: 'Cotangent',` under `keyNames`, a sentence under `help.keys`, and
   their translations in the other four languages.
5. Add tests (`tests/core.test.js` and `KEY_CHECKS`), `node tools/update-version.js`.

`translate.js`, `check.js` and `evaluate.js` stay unchanged: they work with every function of
`core.FUNCTIONS`.

## A new language

1. `js/ui/texts.js`: copy the block `english`, translate it, and add it to `ui.LANGUAGES`.
2. `js/state/storage.js`: add its code to `SETTINGS.language`.

## A new file

A new file of the app needs three entries: a `<script>` in `index.html` at the right place, `FILES`
in `service-worker.js`, and afterwards `node tools/update-version.js`.
