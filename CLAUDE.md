# Geckulator: rules for changes

Scientific calculator with complex numbers as an installable web app. Structure:
`docs/ARCHITECTURE.md`, calculation rules: `docs/CALCULATION_RULES.md`.

## Fixed

- A double click on `index.html` must be enough: plain scripts, no ES modules, no build step.
- The only library is math.js in `lib/`, unchanged. Load nothing from other servers, no cookies, no
  tracking.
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
  `check.js`.
- No blanket rounding to 0: `1e-20` stays `1e-20`.
- Never change the test values of the specification in `tests/core.test.js` to make a test pass.
- Copy no code from other calculators, no brands, logos or case shapes.
- Push and publish nothing, the author does that.
- `Screenshot_*.png` shows another app and is not published.

## Decisions

- Keys show only their main function, there is no shift key; everything else is in "More", the
  constants in "cons".
- "More" closes after every key, "cons" after a choice.
- The DEG/RAD key shows the current mode; the display has no angle indicator.
- Holding a key or constant shows its explanation away from the finger, as large as fits, also over
  the display; the key does not act. Every key and constant has one, in all five languages.
- Constants are written upright in the app's font.
- `∠` binds stronger than `×` and `÷`.
- `a + b%` is the share of `a`, otherwise `%` is divided by 100.
- The variables are fixed `A B C D X Y`, the memory is `M`, start values: DEG, Normal, `a+bi`.
- The language follows the browser until one is chosen, else English.
- English and Chinese write a decimal point, the others a comma; input accepts both, and the core
  writes a comma unless told otherwise.
- Powers of ten are shown as ×10ⁿ (ui); the result keeps a field for two exponent digits, so the
  digits stay in place and only a longer exponent pushes them left; the core writes `e`.

## After every change

- `node tools/update-version.js`, then `node --test`; for changes of the user interface also
  `npm run test:browser`.
- `code_introduction.md` must match the code: if a name or value in it changes, adapt it and measure
  the affected experiments of section 13 again.
