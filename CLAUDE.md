# Geckulator: rules for changes

Scientific calculator with complex numbers as an installable web app. Structure:
`docs/ARCHITECTURE.md`, calculation rules: `docs/CALCULATION_RULES.md`.

## Fixed

- A double click on `index.html` must be enough: plain scripts, no ES modules, no build step.
- The only library is math.js in `lib/`, unchanged. Load nothing from other servers, no cookies, no
  tracking.
- At every update look for a newer math.js (`npm view mathjs version`). Before taking it over, read
  its changes (`HISTORY.md` of josdejong/mathjs on GitHub), above all for `math.parse`, `Fraction`
  and complex numbers. Then copy `lib/browser/math.js`, `LICENSE`, `NOTICE` and
  `math.js.LICENSE.txt` from `npm pack` into `lib/`, correct the version in `README.md` and run all
  tests.
- Everything in the project is English: code, names, comments, file names and docs.
- Texts that users see or hear exist in German, English, Spanish, French and Chinese, all in
  `js/ui/texts.js`; every new text or key needs all five.
- Readable for beginners: telling names, short functions, 2 spaces, at most 100 characters per
  line, braces around every `if` and `else`.
- Every own file starts with its task, "Not here" and the GPL line; every public function has a
  comment on its parameters and return value.
- core knows neither ui nor state, state does not calculate, ui does not calculate, `app.js` only
  connects (`tests/structure.test.js`).
- math.js only builds the tree (`math.parse`), never `math.evaluate`; every tree goes through
  `check.js`. Its `Fraction` class does the exact fractions, on values only, never on the input.
- No blanket rounding to 0: `1e-20` stays `1e-20`.
- Never change the test values of the specification in `tests/core.test.js` to make a test pass.
- Copy no code from other calculators, no brands, logos or case shapes.
- Push and publish nothing, the author does that.
- `Screenshot_*.png` shows another app and is not published.

## Decisions

- Keys show only their main function; there is no shift key and no key opens further keys. The
  middle field has one page per swipe direction, the constants are in "cons".
- After a key on a swiped page the start page comes back (STO waits for a variable key); "cons"
  closes after a choice. The HEX digits stay on their page.
- Constants, history, formulas and guide take the place of the keys; settings: tab ⚙ of the guide.
- ✕ for closing and removing stands in a square, so that it does not read as ×.
- What stands in brackets has a colour by its depth; the outermost level keeps the text colour.
- The keys DEG/RAD, NORM/SCI/ENG/HEX and a+bi/r∠φ show the current setting; the display has no
  indicator for any of them.
- Holding a key or constant shows its explanation away from the finger, as large as fits, also over
  the display; the key does not act. Every key and constant has one, in all five languages.
- Constants are written upright in the app's font.
- `∠` binds stronger than `×` and `÷`.
- `a + b%` is the share of `a`, otherwise `%` is divided by 100.
- A result is a fraction only if the calculation went through the key `a/b`; ⇄ shows it decimal.
- HEX is a format for whole numbers only; other values give an error, nothing is cut off.
- Every number of HEX has a grey `0x` in front; decimal numbers are not marked.
- Formulas, also own ones, only calculate; they are not solved for another variable.
- Every built-in formula has an explanation behind `?`, in all five languages.
- Formulas have tabs by area (maths, physics, chemistry, biology, own); own ones: last used first.
- The variables are fixed `A B C D X Y`, the memory is `M`, start values: DEG, Normal, `a+bi`.
- The language follows the browser until one is chosen, else English.
- "Reset completely" in the settings asks first and removes only Geckulator's own entry of
  `localStorage`.
- English and Chinese write a decimal point, the others a comma; input accepts both, and the core
  writes a comma unless told otherwise.
- Powers of ten are shown as ×10ⁿ (ui), never ×10⁰; the result keeps a field for two exponent
  digits, so the digits stay in place and only a longer exponent pushes them left; the core writes
  `e`.

## After every change

- `node tools/update-version.js`, then `node --test`; for changes of the user interface also
  `npm run test:browser`.
- `code_introduction.md` must match the code: if a name or value in it changes, adapt it and measure
  the affected experiments of section 13 again.
