# Geckulator

A scientific calculator with complex numbers. It runs in the browser, can be installed as an app
on a computer, a tablet or an Android phone, and then also works without a network. Free software
under GPL-3.0-or-later.

Open it in the browser: https://untergasser.github.io/geckulator/

## Features

- basic operations, brackets, powers, roots, percent, factorial, nCr, nPr
- sin, cos, tan and their inverses, hyperbolic functions, ln, log, DEG and RAD
- complex numbers: `a+bi` and `r∠φ`, absolute value, argument, conjugate, real and imaginary part
- exact fractions, also shown as decimal numbers
- formulas for maths, physics, chemistry and biology, each explained and filled in value by
  value, and your own formulas
- constants of mathematics, physics, chemistry, astronomy and biology
- last answer `Ans`, variables `A`–`D`, `X`, `Y`, memory `M`, history
- number formats normal, scientific, engineering (12 digits) and hexadecimal; hexadecimal
  numbers are marked with a grey `0x`
- preview while typing, a cursor that can be moved in the input
- a guide, and an explanation of every key that is held
- user interface in English, German, Spanish, French and Chinese
- light or dark like the system, usable with keyboard and screen reader

Geckulator loads nothing from other servers, sets no cookies and tracks nobody. Variables, history,
settings and your formulas stay in the storage of your browser, and can be deleted there.

How exactly it calculates is described in [docs/CALCULATION_RULES.md](docs/CALCULATION_RULES.md).

## Using it

Every key shows only its main function. There is no shift key (2nd) and no key opens further keys.
**Help** explains the calculator, and holding a key shows what it does.

- **Top row:** **cons** opens the constants; **DEG**, **NORM** and **a+bi** show the current setting
  and switch it (**NORM** goes on to SCI, ENG and HEX); **History** and **Help**.
- **Swipe the three rows in the middle** (or drag them with the mouse) for more keys: right for
  hyperbolic functions and any base; left for n!, nCr, nPr, inverse functions, base e and 3; down
  for memory, variables, STO and the inverse hyperbolic functions; up for complex numbers, base 2
  and the hex digits `A`–`F`.
- **=** calculates. After it, a digit starts a new calculation and an operator goes on with the
  result (`Ans`). If there is an error, the input stays.
- **◀ ▶** or a tap on the input line set the cursor. **DEL** deletes left of it, **AC** everything.
- **a/b** enters a fraction bar, **⇄0.5** shows a fraction result as a decimal number.
- **Formulas** shows formulas in tabs by subject and your own, and asks for the values one by one,
  **Enter** confirms each. **?** behind a formula explains it: what it is for, how it is
  calculated and an example.
- In the history, a tap brings a calculation back. History and variables can be deleted.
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
| `+` `-` `*` `/` `:` | plus, minus, times, divided by, divided by |
| `(` `)` `^` `%` `!` `\|` `;` `²` `³` `√` | like the keys on screen |
| `e`, `i`, `p` | Euler's number, imaginary unit, π |
| `E` | power of ten: `2E5` is shown as 2×10⁵ |
| `A` `B` `C` `D` `X` `Y` `M` | variables and memory |
| `a`–`f` | in HEX: the digits `A` to `F` |
| Enter or `=` | calculate |
| Backspace, Delete | delete left, right of the cursor |
| Esc | delete everything, leave a formula, close an open view |
| ← → Home End | move the cursor; in a formula ← goes back one value |

Functions such as `sin` exist only as keys on screen.

## Installing

Open https://untergasser.github.io/geckulator/ and then:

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

Step 3 is needed only once. Afterwards steps 1 and 2 are enough. Open or installed apps look for a
new version when they start and every hour.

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
