# Geckulator - the calculator with the gecko

A scientific calculator with complex numbers. It runs in the browser, can be installed as an app
on a computer, a tablet or an Android phone, and then also works without a network. Free software
under GPL-3.0-or-later.

Open it in the browser: https://www.geckulator.com/

## Features

- basic operations, brackets, powers, roots, percent, factorial, nCr, nPr
- whole part, remainder, greatest common divisor, least common multiple, prime factors, rounding
  and random numbers
- sin, cos, tan and their inverses, hyperbolic functions, ln, log and the logarithm to any
  base; angles in DEG, RAD and GON, and a single value in another unit (`30 deg`)
- complex numbers: `a+bi` and `r∠φ`, absolute value, argument, conjugate, real and imaginary part
- exact fractions and mixed numbers, also shown as decimal numbers
- degrees, minutes and seconds such as `2°30′15″`, also for times
- formulas for maths, physics, chemistry and biology, each explained and filled in value by
  value, and your own formulas
- unit conversions such as °F and °C, miles and km, pounds and kg, kcal and kJ, both
  directions at once
- constants of mathematics, physics, chemistry, astronomy and biology
- last answer `Ans`, variables `A`–`D`, `X`, `Y`, memory `M`, history
- number formats normal, scientific, engineering (12 digits) and hexadecimal; hexadecimal
  numbers are marked with a grey `0x`; a fixed number of decimal places if wanted
- preview while typing, a cursor that can be moved in the input
- a guide, and an explanation of every function key that is held
- user interface in English, German, Spanish, French and Chinese
- light or dark like the system, usable with keyboard and screen reader

Geckulator loads nothing from other servers, sets no cookies and tracks nobody. Variables, history,
settings and your formulas stay in the storage of your browser, and can be deleted there. The
privacy policy and the legal notice are in [legal/](legal/), in German; the app links to them below
the calculator and under **Help → Info**.

How exactly it calculates is described in [docs/CALCULATION_RULES.md](docs/CALCULATION_RULES.md).

## Using it

Every key shows only its main function. There is no shift key (2nd) and no key opens further keys.
**Help** explains the calculator, and holding a key above the number block shows what it does.

- **Top row:** **cons** opens the constants; **DEG**, **NORM** and **a+bi** show the current setting
  and switch it (**DEG** goes on to RAD and GON, **NORM** to SCI, ENG and HEX); **History** and
  **Help**.
- **Swipe the three rows in the middle** (or drag them with the mouse) for more keys: right for
  whole numbers, rounding, prime factors, the keys of ENG, hyperbolic functions and the keys with
  your own base; left for n!, nCr, nPr, rand, gcd, lcm, inverse functions, `°′″`, base e and 3;
  down for memory, variables, STO and the inverse hyperbolic functions; up for complex numbers,
  the angle unit of a single value, base 2 and the hex digits `A`–`F`.
- **mod**, **gcd**, **lcm** and **rnd** stand between their two values like nCr: `7 mod 3` is 1,
  `12 gcd 18` is 6 and `1÷3 rnd 2` is 0.33. **Help → ⚙ → Decimal places** rounds only what is
  shown.
- **First the value, then the key.** A function key such as **√**, **sin** or **log** works on the
  value left of the cursor: `9` and **√** give `√(9)` and at once 3. Without a value there it does
  nothing. A whole calculation goes into brackets first: `(2+3)` and **√** give `√(2+3)`. On
  every key the small `x` is this value.
- A sign always belongs to its number: `2`, **±** and **x²** give `(−2)²`, which is 4. For
  −(2²) set brackets, or press **±** after **x²**: the line then shows `−(2²)`.
- **aˣ**, **ₐ√x** and **ₐlog x** take the value before them as `x` and ask for `a`; the key
  **=** is called **Enter** then and confirms it. `10`, **aˣ**, `2`, **Enter** give `2^10`,
  which is 1024, and `8`, **ₐlog x**, `2`, **Enter** give `₂log8`, which is 3. On the computer
  keyboard `^` is written as it is typed.
- A complex number gets brackets when its **i** is typed: `3+4i` becomes `(3+4i)`, and what follows
  works on the whole number.
- **=** calculates. After it, a digit starts a new calculation, and an operator or a function key
  goes on with the result (`Ans`); the input line shows its value. If there is an error, the input
  stays.
- **◂ ▸** or a tap on the input line set the cursor. **DEL** deletes left of it, **AC** everything.
- **a/b** enters a fraction bar, and twice a mixed number: `2 a/b 1 a/b 3` is 2 1⁄3. **½⇄0.5** goes
  through the forms of a result: mixed number, fraction, decimal number.
- **°′″** writes `°`, `′` and `″` in turn: `1°45′ + 50′` is `2°35′0″`. The marks only write a
  number, the angle mode stays.
- **Formulas** shows formulas in tabs by subject and your own, and asks for the values one by one,
  **Enter** confirms each. **?** behind a formula explains it: what it is for, how it is
  calculated and an example.
- In the history, a tap brings a calculation back. A small DEG, RAD or GON marks a calculation with
  angles that was made in another angle mode than the one set now. History and variables can be
  deleted.
- **Help → ⚙** holds the settings. **Reset to defaults** puts them back to those of the first start,
  **Reset completely** asks first and deletes everything Geckulator has saved.

### Language and decimal mark

The app takes the first language of the browser that it has, else English. It can be changed under
**Help → ⚙ → Language**. English and Chinese show a decimal point, German, Spanish and French
a decimal comma. Typing works with both.

### Computer keyboard

| Key | Effect |
|---|---|
| `0`–`9`, `.` or `,` | numbers, both marks are shown as the language writes them |
| `+` `-` `*` `x` `/` `:` | plus, minus, times, times, divided by, divided by |
| `(` `)` `%` `!` `²` `³` `√` | like the keys on screen |
| `^` `\|` | written as typed: `2^10`, `\|−5\|` |
| `°` `'` `"` | `°` like the key `°′″`; `'` and `"` write minutes `′` and seconds `″` |
| `e`, `i`, `p` | Euler's number, imaginary unit, π |
| `E` | power of ten: `2E5` is shown as 2×10⁵; an `e` between two numbers is one too: `2e3` |
| `A` `B` `C` `D` `X` `Y` `M` | variables and memory |
| `a`–`f` | in HEX: the digits `A` to `F` |
| Enter or `=` | calculate |
| Backspace, Delete | delete left, right of the cursor |
| Esc | delete everything, leave a formula, close an open view |
| ← → Home End | move the cursor; in a formula ← goes back one value |

Functions such as `sin` exist only as keys on screen.

## Installing

Open https://www.geckulator.com/ and then:

- **Android (Chrome):** **Help → Install**. The button there often appears only after about 30
  seconds. The menu ⋮ with "Install app" or "Add to Home screen" works too.
- **iPhone and iPad (Safari):** tap **Share**, then **Add to Home Screen**.
- **Computer (Chrome, Edge):** **Help → Install**, or the install icon in the address bar.
- **Other browsers:** some offer "Add to Dock" or similar in their menu, not all can do it.

After the first load everything works without a network. When there is a new version, "New
version available" appears with the button **Reload**.

## Running it locally

- **A double click on `index.html`** is enough. Only installing and offline mode do not work this
  way, because they need a web address.
- **With a local web server** everything works, for example in the folder:

  ```
  python3 -m http.server
  ```

  Then open http://localhost:8000/.

## Publishing with GitHub Pages

All paths are relative, so Geckulator also runs in a subfolder.

1. Compute the version again: `node tools/update-version.js`. By this, installed apps notice that
   there is something new. `node --test` reports if it is missing.
2. Commit and push to GitHub.
3. On GitHub in the repository: **Settings → Pages**. Under *Build and deployment* choose **Deploy
   from a branch** as *Source*, then *Branch* **main** and folder **/ (root)**, then **Save**.
4. After a few minutes the page is at `https://<user>.github.io/geckulator/`.

Step 3 is needed only once. Afterwards steps 1 and 2 are enough. Every page names
https://www.geckulator.com/ as its canonical address, so that search engines count a copy on
another site for the main one. Open or installed apps look for a new version when they start, and
an app that stays open at most once a day.

## The Android app (trial)

The folder [android/](android/) holds a small Android app, written in Kotlin, that shows these
files in a WebView. It brings all files along, asks for no permission of the system and works
without a network. It is a trial build: not signed for release and not yet tested on a phone. How
to build and install it: [android/README.md](android/README.md).

## Developing and testing

| Command | What happens |
|---|---|
| `node --test` | tests of core, state, structure and formula texts, without other packages |
| `npm install`, then `npm run test:browser` | tests in a real Chrome, screenshots in `test-results/` |
| `node tools/update-version.js` | after every change of a file of the app |
| `node tools/render-icons.js` | after a change of the logo `icons/gecko.svg` |

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): the structure, and how to add a key or a function
- [code_introduction.md](code_introduction.md): the code explained for beginners, with experiments
- [CLAUDE.md](CLAUDE.md): fixed rules for changes

## Licenses

- Geckulator: Copyright (C) 2026 Andreas Untergasser, **GPL-3.0-or-later**, see [LICENSE](LICENSE).
- [math.js](https://mathjs.org/) 15.3.0, unchanged in `lib/`: **Apache-2.0**, see
  [lib/LICENSE](lib/LICENSE) and [lib/NOTICE](lib/NOTICE). The licenses of the parts it contains are
  in [lib/math.js.LICENSE.txt](lib/math.js.LICENSE.txt).
- [Playwright](https://playwright.dev/) is only needed for testing and is not part of the app.
- The Android app also contains the libraries androidx.webkit and androidx.core with what they
  need (AndroidX and Kotlin, **Apache-2.0**). The build loads them; they are not in this repository.
