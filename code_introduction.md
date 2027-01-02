# How the code works

An introduction for upper secondary students, and for everybody who wants to understand or change
Geckulator: how does a program calculate like a scientific calculator? It helps if you have written
a small program before, in any language, for example Python. You do not need to know JavaScript,
section 11 compares it with Python. You also do not have to read everything: after sections 1 to 5
you know the plan of the program, 6 to 10 explain one part each, and in section 13 you change the
calculator yourself.

The rules of the calculation are in [docs/CALCULATION_RULES.md](docs/CALCULATION_RULES.md), a
shorter overview of the code is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and the rules for
changes are in [CLAUDE.md](CLAUDE.md).

## 1. What the program does

Geckulator is a scientific calculator that also calculates with complex numbers. It runs completely
in the browser, no server helps. It can be installed like an app and then runs without a network.

### The essentials of complex numbers

- There is a number `i` with `i × i = −1`. With it `√−4` has a result too: `2i`.
- A complex number is `a + bi`. `a` is called the real part, `b` the imaginary part.
- You can draw it as an arrow in a plane: `a` to the right, `b` upwards. The length of the arrow is
  the absolute value `|z|`, its angle the argument `φ`. This gives the second notation `r∠φ`: `5∠30`
  has length 5 and angle 30°.

For the code this means: **every value is a pair** `{ re, im }`, even if `im` is 0. In Python that
would be a dict `{"re": 3, "im": 4}`. A value that is exact also carries its fraction (section 8).

## 2. Where is the code?

| File | Task |
|---|---|
| `index.html` | the page, and the list of scripts in their order |
| `style.css` | the look, light and dark |
| `js/core/values.js` | values `{ re, im }`, rounding noise, error type |
| `js/core/constants.js` | the constants of the key `cons` |
| `js/core/read.js` | split the input into words |
| `js/core/translate.js` | apply the precedence, translate into math.js notation |
| `js/core/check.js` | let only allowed parts through |
| `js/core/evaluate.js` | evaluate the tree |
| `js/core/functions.js`, `complex.js` | the math functions |
| `js/core/fractions.js` | exact fractions |
| `js/core/primes.js` | prime factors, and the source of the random numbers |
| `js/core/format.js` | write a result as text |
| `js/core/calculate.js` | runs the steps one after the other |
| `js/core/formulas.js` | the formulas of the key **Formulas** |
| `js/state/input.js` | edit the input line with its cursor |
| `js/state/storage.js` | save and load |
| `js/state/formula.js` | the values entered for a formula |
| `js/state/store.js` | remembers everything and reports changes |
| `js/ui/texts.js` | all texts, in five languages |
| `js/ui/keys.js` | the table of all keys |
| `js/ui/keypad.js`, `display.js` | draw keys and display |
| `js/ui/pages.js` | the five pages of the middle field |
| `js/ui/views.js` | opens and closes what shows in place of the keys, and its tabs |
| `js/ui/constants.js`, `history.js`, `guide.js` | the constants, the history, the guide and its settings |
| `js/ui/formulas.js` | the list of formulas, their explanations, the formula above the input |
| `js/ui/license.js` | the licence for the guide, a copy of `LICENSE` |
| `js/ui/help.js`, `examples.js`, `drawings.js` | the explanation of a held key |
| `js/ui/keyboard.js` | the computer keyboard |
| `js/ui/install.js`, `updates.js` | installing, offline, new version |
| `js/ui/screen.js` | puts the user interface together and picks the language |
| `js/app.js` | connects core, state and ui |
| `service-worker.js`, `manifest.webmanifest` | offline and installable |
| `legal/` | legal notice and privacy policy, two pages of German text |
| `lib/` | the library math.js by others |
| `tests/`, `tools/` | tests and small helper programs |

There is no build step: the browser runs these files as they are. A double click on `index.html` is
enough to start.

## 3. The plan: three parts, and the program waits

A small script runs from top to bottom and is done. This program works differently: at the start it
sets everything up, then it waits. When somebody clicks a key, the browser calls a function. It does
its work, and the program waits again.

```
the browser reads index.html and loads the scripts one after the other
└── js/app.js (last)
    ├── state.createStore()      loads saved data
    ├── ui.createScreen()        builds keys and display; listens to clicks and keyboard
    ├── store.subscribe(render)  "call render when something changes"
    └── render()                 writes the texts and keys, shows the start state
```

The program consists of three parts, just as you would split a Python program into modules:

- **core** calculates. It knows nothing of the page and remembers nothing.
- **state** remembers: input, results, variables, settings.
- **ui** shows and reports key presses.

Only `app.js` knows all three. Because the core knows nothing of the page, you can try it on its
own. Open `index.html`, press F12 and type into the console:

```
> Geckulator.core.calculate("2+3×4")
{ok: true, value: {re: 14, im: 0, exact: "14"}}
> Geckulator.core.readWords("2π")
[{type: "number", name: "2"}, {type: "name", name: "pi"}]
```

Names like `Geckulator.core` are a kind of folder for functions: every file wraps its code in a
function of its own and adds only what others need to `Geckulator`. So the files do not get in each
other's way.

## 4. What the program remembers

Everything that has to stay from one click to the next is held by the **store** in
`js/state/store.js`:

| Name | Content |
|---|---|
| `units` | the input, one **unit** per key, e.g. `["2", "×", "sin(", "3", "0", ")"]` |
| `cursor` | how many units are left of the cursor |
| `justEvaluated` | whether `=` was just pressed |
| `error` | the last error, until the next change |
| `ans` | the last result |
| `memory`, `variables` | the memory `M` and the variables `A` to `Y` |
| `history` | the past calculations, newest first, each with its angle mode |
| `settings` | angle mode, number format, decimal places, display of complex numbers, language |
| `recentConstants` | the constants used last, newest first |
| `formPresses` | how often **⇄** was pressed: which form of the result is shown |
| `engShift`, `showFactors` | what the keys of ENG and the key of the prime factors did to the result |
| `calculations` | how many calculations were taken over: each one gets new random numbers |
| `ansBefore` | what `Ans` was before the last `=`, so that the display can still show it |
| `formula` | the values entered for a formula, or `null` |
| `draftingFormula` | whether a new formula is being typed |
| `question` | while the key `ₐ√x`, `ₐlog x` or `aˣ` asks for its value a: the rest of the input, else `null` |
| `formulas` | the formulas of the user, the one used last first |

`sin(` is **one** unit. That is why **DEL** deletes it at once. `js/state/input.js` holds the
functions that change only the input, for example `insert(input, unit)`. They do not change the old
value but return a new one.

First the value, then the key: a function key does not write its unit at the cursor.
`wrapValue(input, unit)` puts it around the value left of the cursor, so `3`, `0` and **sin** give
`sin(30)`, and without a value there nothing happens. The keys `x²`, `x³`, `1/x`, `n!` and `%`
write their mark behind that value (`markValue`), and the keys `ₐ√x`, `ₐlog x` and `aˣ` take it as
x and ask for a (`askFor`). A sign belongs to its value: `2`, `±` and `x²` give `(−2)²`, and a
typed fraction counts as a whole: `1`, `a/b`, `2` and `%` give `(1⁄2)%`. The key `i` puts a complex
number such as `3+4i` into brackets (`bracketComplex`).

All of this is saved in the browser after every change (`localStorage`), as JSON text, like
`json.dumps` in Python, except what belongs to the current input: `units`, `cursor`,
`justEvaluated`, `error`, `formPresses`, `engShift`, `showFactors`, `calculations`, `ansBefore`,
`formula`, `draftingFormula` and `question`. If the
storage is blocked or broken, Geckulator starts with the start values. The tab ⚙ can put the
settings back to these values (`resetSettings()`), or delete everything that was saved after
asking (`resetAll()`).

## 5. The path of a key press

What happens when you press the key **7**?

```
click on 7
└── keypad.js: onPress(key)             the entry of the key from keys.js
    └── screen.js: press(key) → handle("insert", "7")
        └── app.js: ACTIONS.insert("7")
            └── store.js: insert("7")
                ├── input.js: insert()   new input with cursor; for "sin(" it is wrapValue()
                └── notify()             calls render() in app.js
                    ├── screen.js: showLanguage()   does nothing unless the language changed
                    ├── buildScreenData()   gets the state, writes the numbers as texts
                    │   └── core.calculate()   preview, if the input is complete
                    └── screen.js: render(screenData)
                        ├── display.js draws the input line and the result
                        └── pages.js and the views take what they show
```

And with **=**:

```
app.js: equals() → evaluate()           in a formula it confirms a value, section 9
├── core.calculate(units, {angleMode, ans, variables})
├── error: store.showError()           the input stays
└── else:  store.acceptResult(value)   Ans, history, "justEvaluated"; is saved
```

A key that is held for 0.4 seconds does not take this path, it shows its explanation
(section 9). The digits and operators of the number block have none: held, they type.

A preview with an error shows nothing. Only `=` says what is wrong. A half typed input is not an
error.

## 6. From text to result

How does the input `2√9+|3+4i|` become the number 11? In six steps, which `calculate()` in
`js/core/calculate.js` runs one after the other.

**1. Words** (`read.js`): the input is split into numbers, symbols and names. The single keys of a
number such as `1`, `,`, `5` are joined to `1,5` on the way, and so is a number in degrees,
minutes and seconds such as `2°30′15″`. In HEX the keys write the units `h0` to `h9` and `hA` to
`hF`, which are joined to a number such as `#1F`.

```
2  √  9  +  |  3  +  4  i  |
```

**2. Translate** (`translate.js`): the rules of precedence are applied, section 7. The result is an
expression in the notation of math.js:

```
2 * sqrt(9) + abs(3 + 4 * i)
```

**3. Tree** (`math.parse`): math.js makes a tree of it. Every node is a calculation, its branches
are the parts.

```
              add
            /     \
     multiply      abs
     /     \        |
    2     sqrt     add
           |      /    \
           9     3    multiply
                       /    \
                      4      i
```

**4. Check** (`check.js`): math.js can do much more than a calculator, for example units (`5 cm`),
matrices and assignments (`a = 1`). So the tree is checked against a list of allowed parts
**before** anything is calculated: numbers, known names, brackets, `+ − * /` and the functions of
`core.FUNCTIONS`. Try in the console:

```
> Geckulator.core.checkTree(math.parse("a = 1"))
Uncaught Error: notAllowed
```

**5. Evaluate** (`evaluate.js`): a function walks through the tree. It calls itself for the branches
(recursion) and then applies the function of the node:

```js
  function evaluateTree(node, context) {
    if (node.isConstantNode) {
      return literalValue(node.value);
    }
    if (node.isSymbolNode) {
      return lookUp(node.name, context);
    }
    if (node.isParenthesisNode) {
      return evaluateTree(node.content, context);
    }
    // In a call, "fn" is a node with the name; in an operator, it is the name itself.
    let name = node.fn.name;
    if (node.isOperatorNode) {
      name = node.fn;
    }
    const values = node.args.map((argument) => evaluateTree(argument, context));
    const calculate = core.FUNCTIONS.get(name);
    return checkRange(calculate(context.angleMode, ...values));
  }
```

In Python it would look like this, without the special cases for brackets and operators:

```python
def evaluate_tree(node, context):
    if node.is_constant:
        return literal_value(node.value)
    if node.is_symbol:
        return look_up(node.name, context)
    values = []
    for argument in node.args:
        values.append(evaluate_tree(argument, context))
    return FUNCTIONS[node.name](context.angle_mode, *values)
```

So math.js does not calculate the result, it only builds the tree; only for exact fractions its
class `Fraction` does the arithmetic (section 8). That way Geckulator decides what percent, angle
mode and error messages mean.

**6. Format** (`format.js`): `{ re: 11, im: 0 }` becomes the text `11`, with at most 12 digits. The
decimal mark is a comma, or a point if `app.js` asks for it. Very large and small numbers get an `e`
for the power of ten, as in `1e-20`.

If something goes wrong in a step, a `CalcError` with a short code such as `divisionByZero` is
thrown. `calculate()` catches it and returns `{ ok: false, error: ... }`. The ui looks up the text
for it in `texts.js`, in the language of the user.

## 7. Precedence: what binds stronger?

`translate.js` has a function for every level. Each one first asks the next stronger one:

```
readSum      a + b, a − b, a rnd b
readProduct  a × b, a ÷ b, a mod b, a gcd b, a lcm b, and "2π" without a sign
readLink     a ∠ b, a nCr b, a nPr b
readFraction a ⁄ b, and the mixed number a⁄b⁄c
readSigned   −a
readPower    a ^ b, a ₐ√ b, a ₐlog b
readPostfix  a², a³, a⁻¹, a!, a%, a°
readPrimary  numbers, names, brackets, functions, roots
```

This method is called **recursive descent**. For `2+3×4` it runs like this:

```
readSum
├── readProduct → … → readPrimary: 2
├── the next word is "+"
└── readProduct
    ├── readLink → … → readPrimary: 3
    ├── the next word is "×"
    └── readLink → … → readPrimary: 4
```

`readProduct` puts `3×4` together before `readSum` adds. So multiplication comes before addition.
It reads the first part and leaves the rest to `continueProduct`, because a product can also go on
behind a rounded value, as in `1÷3 rnd 2 × 3`:

```js
  function readProduct(parser) {
    return continueProduct(parser, readLink(parser));
  }

  // The product that starts with the part "first", from left to right: 2×7 mod 4 is
  // (2×7) mod 4.
  function continueProduct(parser, first) {
    let result = first;
    for (;;) {
      const operator = takeOperator(parser, PRODUCT_OPERATORS);
      if (operator !== null) {
        result = productOf(operator, result, readLink(parser));
      } else if (startsImplicitFactor(parser)) {
        result = productOf('multiply', result, readLink(parser));
      } else {
        return result;
      }
    }
  }
```

`productOf` writes one step of it for math.js, `3 * 4` for `3×4` and `remainder(7, 4)` for
`7 mod 4`. The branch with `startsImplicitFactor` is the times without a sign: if a bracket, a
name or a function follows directly after a value, they are multiplied. In the translation
brackets are needed only if a part binds weaker than its surroundings. For that every part has a
rank (`rank`).

**Percent.** `200+10%` shall give 220. So `readPostfix` notes for `10%` the value 10 in `percentOf`.
If `readSum` finds such a part right of the `+`, it writes `addPercent(200, 10)` instead of
`200 + percent(10)`.

## 8. Numbers, rounding and complex values

JavaScript calculates like the `float` numbers in Python, and those cannot store many decimal
numbers exactly. In the console:

```
> 0.1 + 0.2
0.30000000000000004
> Math.sin(Math.PI)
1.2246467991473532e-16
```

Geckulator shows 12 digits, so you do not see such a last digit, and it calculates typed numbers
also as exact fractions (see below), so `0.1+0.2` is exactly `0.3`. For the second and other
rounding noise there are three small rules. Small numbers are never simply set to 0, because
`1e-20` is a real number.

| Rule | where | Example |
|---|---|---|
| If non-integer summands cancel up to the rounding error, the sum is 0 | `addReal` in `values.js` | `√2×√2−2` is 0 |
| A tiny real or imaginary part beside a large other one becomes 0 | `removeNoise` in `values.js` | `(3+4i)÷(0.3+0.4i)` is 10, without the rule `−7.1×10⁻¹⁶i` would follow |
| Whole quarter turns are calculated exactly | `quarterTurns` in `functions.js` | `sin(π)` is 0 |

One more trap: JavaScript knows `-0`. With it `ln(−1)` would be `−iπ` instead of `iπ`, so
`makeValue` always turns `-0` into `0`.

The complex inverse functions such as `arcsin` and the logarithm are in `complex.js`. Their formulas
follow W. Kahan, because the formulas of math.js lose digits with very small and very large numbers.

**Exact fractions.** `1⁄3+1⁄6` shall give `1⁄2`, not `0.5`. So beside `re` and `im` a value
can carry `exact`, its fraction as text, e.g. `'1/3'`. `fractions.js` keeps it through `+ − × ÷`,
signs, percent, whole powers and counting; the arithmetic is done by the class `Fraction` of
math.js, which works like `Fraction` of Python's module `fractions`. Roots, `sin` and the other
functions drop it. `fraction: true` marks a value that came through the key `a/b`, only such a
value is shown as a fraction. But every value with `exact` takes its decimal value from the
fraction: `67.99−67.98` is exactly `0.01`, while `float` numbers alone give `0.009999999999990905`.

**Other forms.** Two more marks work like `fraction`. `mixed: true` marks a value that came
through a mixed number: the key `a/b` twice, as in `2⁄1⁄3`, gives `2 1⁄3`. `sexagesimal: true`
marks a value typed in degrees, minutes and seconds with the key `°′″`: `1°45′+50′` gives
`2°35′0″`. `format.js` knows all forms of a value, and the key **⇄** goes through them:
`core.resultForm()` picks the form for the number of presses.

## 9. The user interface

**The keys are a table** in `js/ui/keys.js`. One line per key: name, row, column, label, action,
look. A few have more: `base` for keys that work only in HEX or only outside of it, `prefix` for the
grey `0x` on the digits of HEX, `keepPage` for keys after which the page of the middle field stays.

```js
      key('sin', 2, 1, 'sin', ['insert', 'sin(']),
      key('digit7', 1, 1, '7', ['insert', '7'], 'number'),
```

`keypad.js` turns it into real buttons (`<button>`), the CSS arranges them in a grid. Because every
key has a name in `texts.js`, a screen reader reads it aloud too.

**The middle field** has five pages, one table each in `keys.js`: the start page, and one that
comes when you drag the field to the right, the left, down or up. `pages.js` notes where the finger
or mouse goes down; if it comes up at least 30 pixels away, the page of that direction slides in.
After a key the start page comes back. Only the digits `A` to `F` of HEX, `°′″`, `DRG` and the keys
of ENG stay on their page, and **STO** waits for a variable key.

**The display** (`display.js`) writes every unit into its own `<span>`, so a tap finds the right
place for the cursor. It gives what stands inside brackets a colour by the depth of the brackets.
It also writes powers of ten as ×10 with a raised exponent: the `E` of the input and the `e` of a
result. In the result line the power of ten has a field at the right end
with room for two exponent digits, so the digits stay in place with and without one; only a longer
exponent pushes them to the left. A fraction result is drawn with a bar, a mixed number with its
whole part before it, and every number of HEX has a grey `0x` in front, so a number without it is
decimal. **The computer keyboard**
(`keyboard.js`) has a small table: which key does which action. From there on everything runs as
with a click.

**Views.** The keys `cons`, **History**, **Formulas** and **Help** show a view in place of the
keys, and `views.js` closes it again with ✕. The constants show the ones used last and then all
of them; a choice goes to `app.js` with its id, and the store inserts the unit, for example
`const:c`. The values are in `js/core/constants.js`. The guide has tabs for the manual,
information with the licence, the settings (⚙) and installing. The lists scroll with a swipe, and
with a mouse also while the right button is held down.

**Formulas.** A formula turns the calculator into a form: above the input stands the formula, with
the variable that is asked marked, and **=** is **Enter**. `core/formulas.js` defines the formulas,
`state/formula.js` holds the values entered, and `app.js` calculates each value on **Enter** and the
results after the last one. A formula of the user is typed like any input, with the variables `A`
to `Y`; `core.formulaVariables()` finds them. The list has a tab for each area and one for the
formulas of the user, the one used last first. Behind each built-in formula, **?** shows what it is
for, how it is calculated and an example; these texts are in `texts.js`.

**Holding a key.** `help.js` watches every press on the page. If a key or a constant is held for
0.4 seconds, it shows what it does: the text of `texts.js`, an example of `examples.js` and for
some keys a drawing of `drawings.js`. The box fills the room above or below the key, the display
included, and `help.js` picks the largest size of writing that fits. The click that follows is
swallowed, so the key does not act. The keys of the number block and the **?** behind a formula
are different: holding one of them does the same as a tap.

**Five languages.** `texts.js` has one block per language, all with the same names, so
`ui.texts.errors.divisionByZero` exists in each. `screen.js` picks a block: the chosen language, or
the first one of the browser that there is, else English. When it changes, `showLanguage()` writes
the fixed texts and the keys again; display and views read `ui.texts` every time they draw. The
decimal mark belongs to the language too: the input still holds the unit `,`, the display shows it
as `.` in English and Chinese.

## 10. Offline and new versions

`service-worker.js` is a small program that the browser runs beside the page. On the first visit it
saves all files of its list `FILES`. From then on it serves them from there, without a network too.

So that nobody gets stuck on an old version, there is `VERSION` at the top, a fingerprint of all
files. `node tools/update-version.js` computes it again. If it is different, the browser loads the
new files in the background, and the app shows "New version available". After **Reload**, or when
all windows of the app were closed, the new version runs. With a double click (`file://`) there is
nothing like this.

The version number under **Help → Info**, such as 1.2.0, is another one: the author chooses it in
`package.json`, and the same tool copies it into `js/ui/screen.js`.

## 11. JavaScript in this program, compared with Python

| JavaScript | Python | Note |
|---|---|---|
| `const a = 5;`, `let b = 1;` | `a = 5`, `b = 1` | `let` may change, `const` may not |
| `function add(a, b) { return a + b; }` | `def add(a, b): return a + b` | braces instead of indentation |
| `(x) => x * 2` | `lambda x: x * 2` | a short function without a name |
| `if (a) { ... } else if (b) { ... }` | `if a: ... elif b: ...` | |
| `for (const x of list) { ... }` | `for x in list:` | |
| `for (;;) { ... }` | `while True:` | |
| `===`, `!==` | `==`, `!=` | `==` without the third `=` converts types, we do not use it |
| `&&`, `\|\|`, `!`, `null` | `and`, `or`, `not`, `None` | |
| `{ re: 1, im: 0 }` | `{"re": 1, "im": 0}` | `value.re` is `value["re"]` |
| `const { re, im } = value;` | `re, im = value["re"], value["im"]` | several fields at once |
| `[...units]` | `list(units)` | a copy |
| `{ ...settings }` | `dict(settings)` | a copy |
| `new Map([['pi', 3.14]])` | `{"pi": 3.14}` | like a dict: `map.get(name)` |
| `list.map(f)` | `[f(x) for x in list]` | |
| `` `Ans = ${text}` `` | `f"Ans = {text}"` | |
| `throw new CalcError('syntax')` | `raise CalcError("syntax")` | |
| `try { ... } catch (error) { ... }` | `try: ... except Exception as error:` | |
| `class CalcError extends Error` | `class CalcError(Exception):` | |
| `(function () { ... })();` | | a function that runs at once: a space of its own for names |

And what exists only in the browser:

| Example | Meaning |
|---|---|
| `document.getElementById('result')` | get an element of the page |
| `element.textContent = text;` | show a text |
| `document.createElement('button')` | create a new element |
| `button.addEventListener('click', f)` | from now on the browser calls `f` on every click |
| `event.preventDefault()` | the browser shall not do what it would do otherwise |
| `localStorage.setItem(key, text)` | keep a text for the next time |

## 12. The tests

```
node --test
```

checks the core, the state, the rules of the structure and that every formula and constant is
explained in all languages, without other packages. A test looks like this, for example:

```js
test('percent', () => {
  check([
    ['200-10%', '180'],
    ['200×10%', '20'],
```

`check` calculates every input and compares the shown text with the expected one (with a decimal
comma, as the tests write numbers).

`npm run test:browser` starts a real Chrome: by double click and through a small server, presses
every key, also on the dragged pages, calculates with keys, computer keyboard and formulas, resets
the calculator, checks the sizes for phone, tablet and computer, light and dark, offline use and a
new version. It runs the app in German. Run `npm install` once before.

## 13. Try it yourself

Work with a copy of the folder. Search the text in the given file, change it, save and reload the
page (a double click on `index.html` is enough). With a local web server the old files keep
showing, because the service worker delivers them: use the double click for the experiments. First
think: what will happen? The inputs are typed on the computer keyboard, ⏎ is the Enter key. Choose
**English** first (**Hilfe** or **Help**, ⚙), the table shows what you see then.

| File | Search | Change to | Try | What happens |
|---|---|---|---|---|
| `js/core/format.js` | `const DIGITS = 12;` | `const DIGITS = 4;` | `2/3` ⏎, `12345` ⏎ | `0.6667` and `1.235×10⁴`. When an exponent appears also depends on the number of digits. |
| `js/core/values.js` | `const SUM_NOISE_LIMIT = 4 * Number.EPSILON;` | `const SUM_NOISE_LIMIT = 0;` | `2^0.5*2^0.5-2` ⏎ | `4.4408920985×10⁻¹⁶` instead of `0`. Now you see the rounding noise of √2 × √2 (`2^0.5` is √2). |
| `js/core/translate.js` | `if (right.percentOf !== null) {` | `if (false) {` | `200+10%` ⏎ | `200.1` instead of `220`. Without this line `%` is only "divided by 100". |
| `js/ui/texts.js` | `decimalMark: '.',` (the first one, in `english`) | `decimalMark: ',',` | `1/4` ⏎ | `0,25`, and the key `.` now shows `,`. The mark belongs to the language. |
| `js/core/evaluate.js` | `['ten', makeValue(10)],` | `['ten', makeValue(2)],` | `3`, the key `10ˣ`, ⏎ | `8`, although `10^(3)` is written above. Display and calculation are separate. |
| `js/core/check.js` | `'two', 'Ans',` | `'two',` | `2+3` ⏎ `+1` ⏎ | `Not allowed`. After `=` the `+` goes on with `Ans`, which is not on the list any more. |
| `js/core/functions.js` | `const MAX_FACTORIAL = 170;` | `const MAX_FACTORIAL = 10;` | `10!` ⏎, `11!` ⏎ | `3628800`, then `Result is too large`. |
| `js/state/storage.js` | `const MAX_HISTORY = 50;` | `const MAX_HISTORY = 2;` | `1+1` ⏎, `2+2` ⏎, `3+3` ⏎, then the key **History** | Only `= 6` and `= 4` are left. |
| `js/ui/keys.js` | `key('digit7', 1, 1, '7'` and `key('digit9', 1, 3, '9'` | swap the columns 1 and 3 | the key `7` of the computer keyboard | The first row of digits is `9 8 7`, the keyboard still writes `7`. |
| `js/ui/texts.js` | `guide: 'Help',` (the first one, in `english`) | `guide: 'Extra',` | just look | The key is called `Extra`. |

After every change `node --test` reports at least one error: the test of the service worker notices
that `VERSION` no longer fits, until you run `node tools/update-version.js`. The other errors show
which tests check exactly what you changed. The experiments in `js/ui` cause none, because the tests
with Node do not draw the user interface.

### A larger project: the key `near`

A key that rounds to the nearest whole number needs four changes. (The calculator has the key
`rnd` for rounding to a number of places; this one is only for practice.)

In `js/core/functions.js` put the function before `core.FUNCTIONS = new Map(`, and in the list below
it the entry `nearest,` after `cos,`:

```js
  function nearest(angleMode, a) {
    return makeValue(Math.round(a.re), Math.round(a.im));
  }
```

In `js/core/read.js`, above `for (const name of ['ln', 'log', 'abs', 'arg']) {`, the name:

```js
  addSymbols('function', 'nearest', ['near']);
```

In `js/ui/keys.js` on the page `left`, below `tanh`, the key:

```js
        key('nearest', 2, 4, 'near', ['insert', 'near(']),
```

And in `js/ui/texts.js`, under `keyNames` of every language, its name for screen readers, and under
`help.keys` one sentence that shows while the key is held, for example
`nearest: 'Rounds to the nearest whole number.',`:

```js
      nearest: 'Auf ganze Zahl runden',    // german
      nearest: 'Round to a whole number',  // english
      nearest: 'Redondear a un entero',    // spanish
      nearest: 'Arrondir à l’entier',      // french
      nearest: '取整',                      // chinese
```

Type `2.5`, drag the middle field to the right and press `near`: the input reads `near(2.5)` and
the result is `3`. With `-2.5` you get `-2`, with `2.4+3.6i` you get `2+4i`. The key needs no code
for "first the value": every unit that ends with `(` is put around the value before it. Why does
`-2.5` become `-2` and not `-3`? And how would you change that?

If nothing works any more, press F12: the console shows the line with the error. Often a comma or a
bracket is missing. At the end run `node --test`. The browser test additionally reports that the new
key is not checked yet, until it is in `KEY_CHECKS` in `tests/browser/run.js`.

## 14. Where to start reading

1. `js/core/calculate.js`: short, and you see all steps.
2. `js/core/translate.js`: the precedence.
3. `js/app.js`: what happens for which action.
4. `js/ui/keys.js`: all keys at a glance.
5. `js/state/input.js`: cursor, DEL and `±`.
6. `js/core/complex.js`, `functions.js` and `fractions.js`: the mathematics with all special
   cases.

## 15. Words in the code

| In the code | Meaning | In German |
|---|---|---|
| unit | what a key writes into the input, e.g. `7` or `sin(` | Eingabeeinheit |
| word | a part of the input: number, symbol, name | Wort |
| code | the translated expression for `math.parse` | übersetzter Ausdruck |
| node, tree | node and tree of the calculation | Knoten, Baum |
| value | a value `{ re, im }` | Wert |
| real, imaginary part | `a` and `b` of `a + bi` | Real-, Imaginärteil |
| exact | the exact fraction of a value, e.g. `'1/3'` | exakter Bruch |
| precedence, rank | what binds stronger, how strongly a part binds | Vorrang, Rang |
| percentOf | the part is "something %" | Prozentwert |
| angleMode | degrees, radians or gon: `DEG`, `RAD` or `GON` | Winkelmaß |
| form | how a result is written: fraction, mixed number, degrees with minutes and seconds, decimal | Schreibweise |
| sexagesimal | in sixtieths: degrees, minutes, seconds | Grad, Minute, Sekunde |
| context | what the core needs besides the input: angle mode, `Ans`, variables | Kontext |
| action | what a key does, e.g. `['insert', '7']` | Aktion |
| view | the constants, history, formulas or guide in place of the keys | Ansicht |
| screenData | what the ui shall show, all numbers already as texts | Bildschirmdaten |
| store | the memory of the state | Speicher des Zustands |
| page | one of the five tables of keys of the middle field | Seite |
| recursion | a function calls itself | Rekursion |
| noise | rounding noise | Rundungsfehler |
| quarter turn | a quarter circle, 90° or π/2 | Vierteldrehung |
| service worker | the program for offline use and new versions | Service Worker |

## 16. Where the ideas come from

- W. Kahan (1987): Branch cuts for complex elementary functions, or much ado about nothing's sign
  bit. In: A. Iserles, M. J. D. Powell (eds.): The State of the Art in Numerical Analysis, Clarendon
  Press, Oxford. The formulas for `ln` and the inverse functions in `complex.js` follow it.
- The values of the constants come from CODATA 2022 (NIST,
  [physics.nist.gov/cuu/Constants](https://physics.nist.gov/cuu/Constants/)), the IAU, the Particle
  Data Group and NASA; which value from where, see
  [docs/CALCULATION_RULES.md](docs/CALCULATION_RULES.md).
- [math.js](https://mathjs.org/) by Jos de Jong and contributors builds the tree of a calculation
  and does the exact fractions. It is in `lib/`, unchanged.
- **Recursive descent** (section 7) is a classic way to read expressions; many textbooks on
  compilers describe it.
- What the calculator does not do, and its limits, are in
  [docs/CALCULATION_RULES.md](docs/CALCULATION_RULES.md).
