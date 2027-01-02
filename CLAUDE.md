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
- `legal/` holds the legal notice and the privacy policy: German, the binding version, only their
  link texts are translated. `legal/privacy.html` says what the app stores and loads; adapt it
  with every such change.
- Push and publish nothing, the author does that.
- `Screenshot_*.png` shows another app and is not published.

## Decisions

- Keys show only their main function; there is no shift key and no key opens further keys. The
  middle field has one page per swipe direction, the constants are in "cons".
- After a key on a swiped page the start page comes back (STO waits for a variable key); "cons"
  closes after a choice. The HEX digits, `°′″`, DRG and the keys of ENG stay on their page: they
  are pressed several times.
- Constants, history, formulas and guide take the place of the keys; settings: tab ⚙ of the guide.
- ✕ for closing and removing stands in a square, so that it does not read as ×.
- What stands in brackets has a colour by its depth; the outermost level keeps the text colour.
- The keys DEG/RAD/GON, NORM/SCI/ENG/HEX and a+bi/r∠φ show the current setting; the display has
  no indicator for any of them.
- Holding a key or constant shows its explanation away from the finger, as large as fits, also over
  the display; the key does not act. Every key above the number block and every constant has one,
  in all five languages. The keys of the number block have none: held long, they type.
- The input line and the history write the value of `Ans` in its place, in brackets unless it is
  a plain number. The unit stays `Ans` and calculates with the exact value.
- Raised and lowered signs of keys and units are written larger (`ui.styleMarks`, `.mark-…` in
  `style.css`), the raised ones on keys also a little higher. The base or index stands lowered
  in front: `ₐ√x`, `₃√`, `ₐlog x`, `₂log x`. The key for the forms of a result is `½⇄0,5`.
- Constants are written upright in the app's font.
- `∠` binds stronger than `×` and `÷`. `mod`, `gcd` and `lcm` have the rank of `×` and `÷`, from
  left to right: `2×7 mod 4` is 2.
- `ₐ√` and `ₐlog` have the rank of `^`, all from right to left: `−3ₐ√8` is −2, `2ₐlog8²` is 6.
- `a + b%` is the share of `a`, otherwise `%` is divided by 100.
- A result is a fraction only if the calculation went through the key `a/b`, a mixed number only
  if one was typed, and in degrees with minutes and seconds only if it came through `°′″`. ⇄ goes
  through the forms of a result, the decimal number last; all results on the screen change
  together.
- `a/b` twice types a mixed number: `2⁄1⁄3` is 2 1⁄3, drawn with a gap. Only two typed whole
  numbers and a second bar start one, a fourth part is an error, and all other bars divide from
  left to right. `translate.js` and `display.js` must agree on this.
- `°′″` writes `°`, `′` and `″` in turn; directly behind a mark it changes that mark. The marks
  only write a number in sixtieths, the angle mode stays. The form lasts through `+ −` and
  through `× ÷` with a plain number.
- A value with an exact fraction takes its decimal value from it: typed numbers with up to 15
  digits calculate exactly through `+ − × ÷`, signs, percent, whole powers and counting
  (`67.99−67.98` is `0.01`). The 0 of `Ans` and `M` at the start is exact too.
- Beside a zero or pole the typed number counts, not the stored one: sin, cos, tan in DEG and GON
  use the fraction, and so do ln, log, arcsin, arccos, arcosh, artanh and powers beside 1 and −1.
  sin in RAD beside multiples of π keeps the stored number (specification).
- A calculated value that is ±1 apart from rounding counts as ±1 in arcsin, arccos and arcosh.
  arctan below −i has the real part −90°, so that arctan(−z) = −arctan(z).
- HEX is a format for whole numbers only; other values give an error, nothing is cut off and
  nothing is saved. Only rounding noise (4 × EPSILON) counts as whole. Inside a formula such
  values are shown as decimal numbers and saved.
- `mod`, `gcd` and `lcm` give an error for numbers above 9×10¹⁵ that are only known rounded
  (`1E16 mod 3`, `20! mod 7`): better no result than a wrong one.
- Every number of HEX has a grey `0x` in front; decimal numbers are not marked.
- Formulas, also own ones, only calculate; they are not solved for another variable.
- Under the results of a formula an operator, a function key or ± leaves the formula and goes on
  with `Ans`; a digit or Enter starts the formula again.
- Every built-in formula has an explanation behind `?`, in all five languages; holding `?` does
  the same as a tap. A formula asks for at most six values and shows at most two results.
- The yardstick for functions is the Casio fx-50F PLUS: its 40 constants and 23 formulas are
  covered, with values from CODATA 2022 and own names and texts.
- Formulas have tabs by area (maths, physics, chemistry, biology, units, own); own ones: last
  used first.
- A unit conversion is a formula of the tab "units": it asks for one number and reads it in
  both units of its pair, so it has two results. They are written as two equations, `5 mi =
  8.04672 km` above `5 km = 3.10685596119 mi`: the typed value with its unit on the left, the
  equals signs in the middle of the line, one above the other, both lines in one size. The
  first result goes into the metric unit and is `Ans`. Everyday units and those of the USA
  come first. The factors are the exact definitions; the calorie is the thermochemical one,
  4.184 J.
- The variables are fixed `A B C D X Y`, the memory is `M`, start values: DEG, Normal, `a+bi`.
- Every history entry keeps its angle mode. The history shows it only at an entry with angles
  that was calculated in another mode than the one set now. In the display a result stays as it
  is when the mode is changed, without a mark; only `=` calculates again.
- The language follows the browser until one is chosen, else English; "Automatic" in the settings
  goes back to that.
- On the computer keyboard every dead key writes `^` and the small `x` writes `×`. In HEX only the
  small letters `a` to `f` are digits: capital `A` to `D` stay variables, `E` is locked like EXP.
  After STO a typed variable stores too.
- A factor that would read as one with the number before it gets a drawn times dot (`2·10^(3)`,
  `0x1F·A`), and so does every factor behind a power of ten (`3×10⁸·π`) and behind a sign
  other than `+ − ×` in the same product (`6÷2·(1+2)`, `1⁄2·π`, `2^3·π`). `2π`, `4i` and
  `3(4+1)` stay as written at school.
- A number with a power of ten gets drawn brackets unless only `+ − ×`, a `÷` behind it,
  brackets, a factor without a times sign or the ends stand beside it: `(3×10⁸)²`, `6÷(3×10²)`.
  So does a power, or a value with `%`, `deg`, `rad` or `gon`, that is the second value of `^`,
  `ₐ√` or `ₐlog`: `2^(3^2)`, `₂log(8²)`, `2^(3%)`.
- Drawn brackets also stand around a power beside a fraction bar, `(2^1)⁄2` and `2⁄(3^2)`, around
  what `rnd` rounds and a rounded value that goes on, `((1+2.6) rnd 0)×3`, and around `mod`,
  `gcd` and `lcm` in a sum, `10+(7 mod 4)`.
- Dot and brackets are only drawn, they are no units. Screen readers hear them, and both brackets
  of a pair have the colour of the term around them.
- Pupils use the calculator: where an input could be misread, the display shows what is
  calculated.
- A pressed key changes brightness and shadow only, never its place or size: a key that shrinks
  loses clicks at its edge. The cursor keys are `◂ ▸`, which have no emoji form.
- First the value, then the key: on every key the small `x` is the value left of the cursor. A
  function key puts its function around it (`5`, `√` gives `√(5)`), `x²`, `x³`, `1/x`, `n!` and
  `%` write their mark behind it, after `=` the value is the result. Without a value there the
  key does nothing; there is no second way to type a function.
- That value is what `±` would change, a typed fraction (also `π⁄2`) or a polar number as a whole.
  `±` itself writes `−1⁄2`, but changes of `5∠30` only the angle and of `2×10³` the exponent.
  Behind a sign that binds stronger than a factor without a times sign it is only the last
  factor, as the drawn dot shows: `1÷2·π`, `√` gives `1÷2·√(π)`. A plain bracket becomes the
  bracket of the function.
- A sign always belongs to its value, who wants it otherwise sets brackets: `5`, `±`, `√` is
  `√(−5)` and `2`, `±`, `x²` is `(−2)²`. The keys write these brackets; how an input is read
  stays (`−2²` is −4, as `±` writes it behind `2²`). Such a minus sign before a power is
  shown with brackets around the power that are only drawn: `−(2²)`.
- `ₐ√x`, `ₐlog x` and `aˣ` take the value before them as `x` and ask for `a` like a formula:
  `a = `, the key `=` is called Enter and takes it, DEL takes an empty question back. No
  question inside a question. `aˣ` is on the start page too. What stands behind the cursor does
  not join `x`: before the `²` of `8²` the key gives `(₂log8)²`.
- The value typed for `a` is drawn lowered in the place of the small `a`: `₂log8`, `₃√8`. The
  units stay `a ˣ√ x`, `a ₐlog x` and `a ^ x`. On the computer keyboard `^` is written as
  typed, only a value with a sign before it gets its brackets: `-2^2` is `(−2)^2`.
- The other keys between two values (`nCr`, `nPr`, `mod`, `gcd`, `lcm`, `rnd`, `∠`, `a/b`) take
  the first value, the key, the second value.
- A complex number gets brackets when its `i` is typed, so real and imaginary part bind
  strongest: `3+4i` becomes `(3+4i)`, `5−3+4i` reads `5−(3+4i)`, `5∠30+4i` is `(5∠30+4i)`. None
  behind an opening bracket, none if a value stands directly before the number, and none as the
  second value of `∠`, `nCr`, `nPr`, `mod`, `gcd`, `lcm` and `rnd`, which must be real.
- No two ways for one function, and no semicolon: a function has one value in its bracket, and
  what needs two values is written between them, like `nCr`, `ₐ√`, `ₐlog`, `mod`, `gcd`, `lcm` and
  `rnd`.
- `rnd` rounds all that stands before it, half away from zero, and gives a decimal number. The
  setting "Decimal places" rounds only what is shown, and the key NORM shows it (`NORM₂`); a
  number that is not 0 is never shown as 0.
- `rand` has three places, and the preview shows the number that `=` takes. The marks `deg`,
  `rad`, `gon` of the key DRG convert a single value into the angle mode; `°′″` stay as they are.
- The prime factors (key `p·q`) and the keys of ENG change only how the result is shown, until
  the input changes.
- The logo is the gecko on a calculator, its tail on the equals key (`icons/gecko.svg`). The
  drawing stays inside the middle circle of 80 % of the width and the background has one
  colour: Android cuts the icon, and the launcher icon of the app (`ic_launcher.xml`) places
  the logo by that circle and takes the colour around it from the corner of `icon-512.png`.
- The app is called "Geckulator - Der Rechner mit dem Gecko", translated in the other languages.
  Its main address is https://www.geckulator.com/: every page names it as canonical, so that a
  copy on another site counts for the main one.
- `android/` holds the wrapper for an Android app; inside it the page shows no tab for installing,
  no links below the calculator and registers no service worker. The app is written in Kotlin,
  asks for no permission of the system, keeps no copy of a web file and uses only androidx.webkit
  and androidx.core, which add a permission of the app's own and a receiver for the system.
- The address of the page in the app, the messages `view-open` and `view-closed` and the Escape
  for "back" must be the same in `js/ui` and in `MainActivity.kt`. An Escape that no key has
  typed only closes a view.
- The links to the legal notice and the privacy policy stand below the calculator and under
  Help → Info and open in a new tab. The Android app shows them only in the guide, and
  `legal/privacy.html` has a section of its own for it.
- `legal/privacy.html` and `legal/impressum.html` name both hosts: www.geckulator.com at STRATO in
  Germany, with the data processing agreement, and the copy at GitHub Pages. What they say about
  STRATO is from its FAQ, read on 2026-12-27. A copy on a further host needs a section of its own.
- The hint about a new version can be closed with ✕. It comes back at the next start, when another
  window has switched to the new version, and for one more version. The browser looks for a new
  version when the app is opened, an app that stays open at most once a day;
  `legal/privacy.html` says so.
- Decided not to do: the service worker does not compare its files with `VERSION`, and its cache
  name has no folder (a second copy on the same origin empties the cache of the first one; it
  refills when online).
- "Reset completely" in the settings asks first and removes only Geckulator's own entry of
  `localStorage`.
- English and Chinese write a decimal point, the others a comma; input accepts both, and the core
  writes a comma unless told otherwise.
- Powers of ten are shown as ×10ⁿ (ui), never ×10⁰; the result keeps a field for two exponent
  digits, so the digits stay in place and only a longer exponent pushes them left; the core writes
  `e`.

## Open points (2026-12-27)

- To check on devices, built in but not tested there. Android: pulling down beside the middle
  field must not reload the page; a tap right after a fast swipe must count; a key held for 0.4 s
  shows its explanation, a shorter press types; the small `a` of `ₐ√x` and `ₐlog x` and the
  lowered index of `₂log8` can be read; no tap on `0` or `=` hits the links below; in the app a
  large font size of the system cuts off no key. iPhone: `◂ ▸` are drawn as text. Mac: `|` with
  the option key. Firefox on Windows: Help → Install says "installed". Firefox on Windows and
  Safari with a German keyboard: `2^10` and `2^-3`.
- Typing fast with two thumbs may lose digits in Chrome on Android, because two fingers down at
  once give no click. Test `78787878` on a phone first. The fix would press the key on
  `pointerup` if two fingers were down, and drop a click that still follows.
- Still missing compared with the fx-50F PLUS: BIN and OCT with the logic operators, statistics,
  regression, programs.
- The Android app is a trial build: not signed for release, not tested on a device.
- Tests that are proposed but not written: one value for each direction of every unit
  conversion, and how its two equations are drawn; `√2×√2−2` is 0 in "rounding noise of sums"
  (typed numbers are exact now and do not test `addReal` any more); an example with real noise
  such as `√2×√2` for HEX. For the Android app: address, messages and Escape are the same in
  `MainActivity.kt` and `js/ui`; the APK asks for no permission that starts with
  `android.permission.`; the copy list of `app/build.gradle.kts` covers the list of the service
  worker; the page under the address of the app, with "back".

## After every change

- `node tools/update-version.js`, then `node --test`; for changes of the user interface also
  `npm run test:browser`.
- After a change of a file of the app, build the Android app again if it is to be tried
  (`android/README.md`): it holds a copy of the web files from the time of its build.
- `code_introduction.md` must match the code: if a name or value in it changes, adapt it and measure
  the affected experiments of section 13 again.
