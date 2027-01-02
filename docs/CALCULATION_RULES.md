# Calculation rules

How Geckulator reads an input and calculates it. In the examples the angle mode is DEG (degrees),
unless RAD or GON is given. The examples are written with the decimal point of the English and
Chinese interface; German, Spanish and French show a comma. Both marks can be typed.

## Precedence

From strong to weak:

| Rank | What | Note |
|---|---|---|
| 1 | brackets, functions, `\|x\|`, `√` `₃√` | a root applies to the next number or bracket |
| 2 | `²` `³` `⁻¹` `!` `%`, `deg` `rad` `gon`, and `°` `′` `″` behind a value that is no typed number | stand behind the value |
| 3 | `^` (key `aˣ`), `ₐ√` (key `ₐ√x`), `ₐlog` (key `ₐlog x`) | from right to left |
| 4 | sign `−` | |
| 5 | `⁄` (key `a/b`) | from left to right; `2⁄1⁄3` is a mixed number, see below |
| 6 | `∠` `nCr` `nPr` | stand between their two values |
| 7 | `×` `÷` `mod` `gcd` `lcm` and times without a sign | from left to right |
| 8 | `+` `−`, and `rnd` | from left to right; `rnd` rounds all that stands before it |

| Input | Mode | Result | read as |
|---|---|---|---|
| `−2^2` | | `-4` | −(2²) |
| `2^3^2` | | `512` | 2^(3²) |
| `2^1⁄2` | | `1` | (2^1)⁄2, not 2^(1⁄2) |
| `0^0` | | `1` | set to 1 |
| `6÷2(1+2)` | | `9` | (6÷2)×(1+2) |
| `1÷2π` | | `1.57079632679` | (1÷2)×π |
| `1⁄2÷3⁄4` | | `2⁄3` | (1⁄2)÷(3⁄4) |
| `2⁄3²` | | `2⁄9` | 2⁄(3²) |
| `√9+16` | | `19` | (√9)+16 |
| `√16²` | | `16` | (√16)² |
| `2√9` | | `6` | 2×√9 |
| `2+3×4` | | `14` | 2+(3×4) |
| `5nCr2×3` | | `30` | (5 nCr 2)×3 |
| `2×7 mod 4` | | `2` | (2×7) mod 4 |
| `10+7 mod 4` | | `13` | 10+(7 mod 4) |
| `3ₐ√8` | | `2` | cube root of 8 |
| `−3ₐ√8` | | `-2` | −(3ₐ√8) |
| `2^3ₐ√8` | | `4` | 2^(3ₐ√8) |
| `2ₐ√16²` | | `16` | square root of 16² |
| `2ₐlog8` | | `3` | logarithm of 8 to base 2 |
| `−2ₐlog8` | | `-3` | −(2ₐlog8) |
| `2ₐlog8²` | | `6` | logarithm of 8² to base 2 |

A power behind `^`, `ₐ√` or `ₐlog` is calculated first. The display draws brackets around it,
so that this can be seen: `2^(3^2)`, `2^(3²)`, `₂log(8²)`, `₃√(8!)`. They are only drawn. So are
the brackets in other places where a line could be read in another way:

- around such a second value with a mark that belongs only to it: `2^(3%)`, `₂log(30deg)`,
- around a power beside a fraction bar: `(2^1)⁄2`, `2⁄(3^2)`, `(₂log8)⁄2`,
- around all that `rnd` rounds, and around the rounded value if something follows:
  `((1+2.6) rnd 0)×3`,
- around a product with `mod`, `gcd` or `lcm` in a sum: `10+(7 mod 4)`,
- around a power behind a sign, `−(2²)`, and a number with a power of ten, `6÷(3×10²)`, see below.

Both brackets of such a pair have the colour of the term around them. Screen readers hear them,
and also the times dots that are only drawn.

`∠` binds stronger than `×` and `÷`: `5∠30×2` is (5∠30)×2. A calculated angle therefore needs
brackets, for example `5∠(180÷6)`.

Closing brackets and a closing bar of the absolute value may be missing at the end: `2×(3+4` is 14.

## Times without a sign

Before `π`, `e`, `i`, constants, variables, `Ans`, brackets, functions and roots the `×` may be
left out: `2π`, `3(4+1)`, `2sin(30)`, `4i`, `2c`. Before a number and after `%` there must be an
operator. With the keys `2sin(30)` comes about as `2×sin(30)`: a function key takes the value
before it, see "First the value, then the key".

Such a factor has the rank of `×` and `÷`, so a product is calculated from left to right:
`6÷2(1+2)` is (6÷2)×(1+2) = 9, `1÷2π` is (1÷2)×π and `2^3π` is 2³×π. So that this can be
seen, the display draws a times dot before the factor wherever a sign other than `+`, `−` or
`×` stands before it in the same product: `6÷2·(1+2)`, `1÷2·π`, `1⁄2·π`, `2^3·π`, `₃√8·π`.
`2π`, `4i` and `3(4+1)` stay as they are. The dot is only drawn.

## Fractions (key `a/b`)

- `a/b` enters a fraction bar: numerator, `a/b`, denominator. It binds stronger than `×`, `÷`,
  `∠` and `nCr`.
- Pressed twice, `a/b` types a mixed number: `2 a/b 1 a/b 3` is 2 1⁄3, and the input shows a gap
  in place of the first bar. This holds for two typed whole numbers and a second bar: `2⁄1⁄3` is
  2 + 1⁄3. A sign in front belongs to all of it, `−2⁄1⁄3` is −(2 + 1⁄3). A fourth part as in
  `1⁄2⁄3⁄4` is an error. All other bars divide from left to right: `A⁄2⁄3` is (A⁄2)⁄3.
- A result that came through a fraction bar is shown as a fraction, exactly, also after `Ans`,
  variables, memory and history. If a mixed number was typed, the result is a mixed number.
- `+` `−` `×` `÷`, signs, percent, powers with whole exponents and counting keep fractions.
  Roots, `sin`, `log` and constants such as `π` give decimal numbers.
- The key `½⇄0.5` shows such a result in its next form, until the input changes: mixed number,
  fraction, decimal number and back to the first one. A fraction below 1 has no mixed form.
- A fraction with more than 12 digits above or below is shown as a decimal number. Typed numbers
  with more than 15 digits, or whole numbers above 9×10¹⁵, are not taken as exact.

| Input | Mode | Result |
|---|---|---|
| `1⁄3+1⁄6` | | `1⁄2` |
| `1⁄3+0.5` | | `5⁄6` |
| `2⁄1⁄3+1⁄2` | | `2 5⁄6` |
| `7⁄3` | | `7⁄3`, after `½⇄0.5` `2 1⁄3` |
| `2⁄1⁄3²` | | `2 1⁄9` |
| `√(1⁄4)` | | `0.5` |
| `1⁄3∠90` | | `0.333333333333i` |

## Degrees, minutes, seconds (key `°′″`)

- `2°30′15″` is 2 + 30⁄60 + 15⁄3600. Each part may be missing: `30′` is 0.5. It is also the way to
  write hours, minutes and seconds.
- The key writes `°`, `′` and `″` in turn. Pressed again directly behind a mark, it changes that
  mark: `30` and the key twice is `30′`. The page of the key stays until another key of the middle
  field is pressed. On the computer keyboard `°` is this key, `'` and `"` write `′` and `″`.
- The marks only write a number. The angle mode stays what it is: in RAD, `sin(30°)` is the sine
  of 30 radians.
- A result of such numbers is shown in degrees, minutes and seconds again: through `+` `−`, signs,
  percent, `mod` and `|z|`, and through `×` `÷` with a plain number. An angle divided by an angle,
  a product of two angles, powers and all other functions give plain numbers.
- Behind a value that is no typed number the marks work too: after `=` the key writes `Ans°` and
  shows the result in degrees, minutes and seconds; `Ans′` takes it as minutes, `Ans″` as seconds.
  More minutes are added with `+`, as in `Ans°+30′`.
- The key `½⇄0.5` shows the decimal number and back. The seconds are rounded so that 12 digits are
  shown in all. A value of more than 10¹² seconds, or one so small that it would read 0°0′0″, is
  shown as a decimal number.

| Input | Mode | Result |
|---|---|---|
| `1°45′+50′` | | `2°35′0″` |
| `2°30′×2` | | `5°0′0″` |
| `10°÷3` | | `3°20′0″` |
| `1°÷7` | | `0°8′34.285714286″` |
| `2.5°` | | `2°30′0″` |
| `5°÷2°30′` | | `2` |

## Percent

If exactly one value with `%` stands right of `+` or `−`, it is the share of the value left of it.
Otherwise `%` simply means "divided by 100".

| Input | Mode | Result | read as |
|---|---|---|---|
| `200+10%` | | `220` | 200 + 10 % of 200 |
| `200−10%` | | `180` | 200 − 10 % of 200 |
| `200×10%` | | `20` | 200 × 0.1 |
| `10%` | | `0.1` | 10 ÷ 100 |
| `100+10%+10%` | | `121` | first 110, then 10 % of 110 |
| `200+(10%)` | | `200.1` | the bracket is a value of its own |
| `200+(1⁄2)%` | | `201` | 200 + ½ % of 200; the keys write the brackets |
| `200+10%×2` | | `200.2` | right stands a product, not a plain percent value |

## Angle mode

The key shows the mode and switches it: DEG (degrees, a full turn is 360), RAD (radians, 2π) and
GON (gon, also called gradians, 400). The mode applies to `sin`, `cos`, `tan`, their inverses,
`∠`, `arg`, the display `r∠φ` and the angles of the formulas. The hyperbolic functions and `e^`
always calculate in radians.

Whole quarter turns are exact: `sin(180)` gives 0 and not 1.22×10⁻¹⁶. Other small results stay as
they are. In RAD this holds up to 10⁶ quarter turns, beyond them the rounding of π shows:
`sin(500001π)` is 3.07×10⁻¹³.

The history keeps the angle mode of every calculation. An entry with `sin`, `cos`, `tan`, their
inverses, `∠` or `arg` that was calculated in another mode than the one set now shows that mode.
Taken back into the input, it is calculated in the mode that is set.

| Input | Mode | Result |
|---|---|---|
| `sin(30)` | | `0.5` |
| `sin(180)` | | `0` |
| `cos(90)` | | `0` |
| `sin(π)` | RAD | `0` |
| `arcsin(0.5)` | | `30` |
| `sin(1×10⁻²⁰)` | RAD | `1×10⁻²⁰` |
| `sin(100)` | GON | `1` |
| `arctan(1)` | GON | `50` |

`tan(90)` is an error, the tangent has no value there.

A single value can be given in another unit than the mode (key `DRG`, which writes `deg`, `rad`
and `gon` in turn behind the value): the value is converted into the unit of the mode. So
`sin(30deg)` is 0.5 in every mode, `πrad` is 180 in DEG and `90deg` is 100 in GON. Between
degrees and gon the result stays exact. The mark takes only the value directly before it, like `²`:
`π÷2rad` is π÷(2 rad), and `(π÷2)rad` is 90 in DEG. These marks are not the marks `°′″`, which
only write a number.

## Complex numbers

- Input as `a+bi` with the key `i`, or as `r∠φ` with the key `∠`. The angle φ must be real and is
  taken in the set angle mode. The key `i` puts `a+bi` into brackets, see "First the value, then
  the key".
- The key `a+bi ⇄ r∠φ` switches the display. In `r∠φ`, φ is above −180° and at most 180° (in
  RAD π, in GON 200).
- A result without an imaginary part is shown as a real number in both formats.
- `|z|`, `arg`, `conj` (German: `konj`), `Re` and `Im` are on the page of the complex numbers:
  drag the middle field upwards.
- Functions with several values (roots, logarithms, inverse functions) give the principal value.
  Only the root keys `₃√` and `ₐ√x` give the real value for real negative numbers and odd roots.

| Input | Mode | Result |
|---|---|---|
| `√(−4)` | | `2i` |
| `₃√(−8)` | | `-2` |
| `(−8)^(1÷3)` | | `1+1.73205080757i` |
| `(3+4i)×(1−2i)` | | `11-2i` |
| `\|3+4i\|` | | `5` |
| `e^(iπ)` | RAD | `-1` |
| `ln(−1)` | RAD | `3.14159265359i` |
| `arcsin(2)` | RAD | `1.57079632679-1.31695789692i` |
| `5∠30` | | `4.33012701892+2.5i` |

## Constants (key `cons`)

- A constant goes into the input as its symbol, like `π`, and counts with all its digits.
- Values are in SI units, except `K_w` in mol²/L² and the values for DNA and proteins in g/mol.
- Physics and chemistry follow CODATA 2022; `au`, `ly`, `pc`, the Julian year and the nominal
  radius and luminosity of the Sun the IAU; the masses of Sun and Earth the Particle Data Group;
  the mean radius of the Earth and the values of the Moon NASA. The values for DNA and proteins
  are round averages. All values are in `js/core/constants.js`.
- `ly` is the way of light in a Julian year of 365.25 days. `V_m` and `V_25` are the molar volume
  of an ideal gas at 0 °C and at 25 °C, both at the normal pressure `atm` of 101325 Pa.

| Group | Constants |
|---|---|
| Mathematics | π, e, i, φ (golden ratio), γ (Euler–Mascheroni), ζ(3), δ (Feigenbaum) |
| Physics | c, h, ħ, G, g, q_e, eV, m_e, m_μ, m_p, m_n, ε_0, μ_0, Z_0, k_e, k_B, σ, c_1, c_2, α, a_0, r_e, λ_C, λ_C,p, λ_C,n, R_∞, μ_B, μ_N, μ_e, μ_μ, μ_p, μ_n, γ_p, Φ_0, G_0, b (Wien), ℓ_P, m_P, t_P |
| Chemistry | N_A, R, F, u, V_m, V_25, T_0 (0 °C), atm, cal, K_w |
| Astronomy | au, ly, pc, a_J (Julian year), M_☉, R_☉, L_☉, M_⊕, R_⊕, M_☽, d_☽ |
| Biology | M_bp (650 per base pair), M_nt (330 per nucleotide), M_aa (110 per amino acid) |

## First the value, then the key

The rules above say how an input is read. The keys write it in this way:

- On every key the small `x` is the value left of the cursor. A function key such as `√`, `sin`
  or `log` puts its function around it: `5` and `√` give `√(5)`, `(2+3)` and `√` give `√(2+3)`.
  The keys `x²`, `x³`, `1/x`, `n!` and `%` write their mark behind it. After `=` the value is the
  result. Without a value there the key does nothing.
- The value is what `±` would change: a number, a name, a bracket, a function with its bracket, or
  a product without a times sign such as `2π`, with marks such as `²` behind it. A typed fraction
  (`1⁄2`, `π⁄2`, `1.5⁄2`), a mixed number and a polar number (`5∠30`) count as a whole. `±` itself
  puts its minus before the whole fraction, `−1⁄2`, but of a polar number it changes only the
  angle, `5∠−30`, and of a number with a power of ten only the exponent, `2×10⁻³`.
- Behind a sign that binds stronger than a factor without a times sign, such as `÷`, `^` or `mod`,
  the value is only the last factor, as the drawn dot shows: `1÷2·π` and `√` give `1÷2·√(π)`. `±`
  puts such a factor into brackets: `2^3·π` becomes `2^3·(−π)`.
- A sign always belongs to its value; who wants it otherwise sets brackets. `5`, `±` and `√` give
  `√(−5)`, and `2`, `±` and `x²` give `(−2)²`, which is 4, while `2−5` and `√` give `2−√(5)`: a
  minus behind a value subtracts. The keys write the brackets that this needs, also around `2π`
  or `2⁄3` before a mark: `(2π)²`, `(2⁄3)²`, `(2⁄3)%`, and with the keys `°′″` and `DRG` `(2⁄3)°`.
  An input is still read as the rules above say: `−2²` without brackets is −4, and that is what
  `±` writes behind `2²`. The display then draws brackets around the power, `−(2²)`, so that it
  cannot be taken for `(−2)²`. It does so for every sign before a power: `−(2^10)`, `−(5!)`,
  `−((2+3)²)`. These brackets are only drawn; a minus behind another value, as in `0−2²`, needs
  none.
- `nCr`, `nPr`, `mod`, `gcd`, `lcm`, `rnd`, `∠` and `a/b` stand between their two values: the
  first value, the key, the second value.
- `ₐ√x`, `ₐlog x` and `aˣ` take the value before them as `x` and ask for `a` like a formula: the
  input line shows `a = `, the key `=` is called `Enter` and takes the typed value, and `DEL`
  takes an empty question back. So `8`, `ₐlog x`, `2` and `Enter` give the logarithm of 8 to the
  base 2, which is 3, and `10`, `aˣ`, `2` and `Enter` give `2^10`, which is 1024. What stands
  behind the cursor does not join `x`: with the cursor before the `²` of `8²`, `ₐlog x` gives
  `(₂log8)²`. There is no question inside a question.
- The value `a` of a root or logarithm is written lowered in the place of the small `a`: `₂log8`,
  `₃√8`. A value that is more than one number, name or bracket gets brackets, and so does a base
  with a sign: `(−2)^2`. On the computer keyboard `^` is written as it is typed, `2^10`; only a
  value with a sign before it gets its brackets: `-2^2` becomes `(−2)^2`.
- A complex number gets brackets when its `i` is typed: `3+4i` becomes `(3+4i)`. Its real and its
  imaginary part bind strongest, whatever stands before them: `2×3+4i` reads `2×(3+4i)` and
  `5−3+4i` reads `5−(3+4i)`. A polar number counts as a whole: `(5∠30+4i)`. There are no such
  brackets behind an opening bracket, none if a value stands directly before the number, as in
  `2π+4i`, and none as the second value of `∠`, `nCr`, `nPr`, `mod`, `gcd`, `lcm` and `rnd`, which
  must be real: `7 mod 3+4i` is 1+4i.

## Entering numbers

- Comma and point both work; the display uses the mark of the language.
- A function has one value in its bracket; there is no sign that separates several values. The
  input `2ₐlog8`, drawn `₂log8`, is the logarithm of 8 to the base 2, which is 3, and `3ₐ√8`,
  drawn `₃√8`, is 2.
- `log` is the logarithm to base 10, the key `₂log x` the one to base 2 (`₂log(8)` is 3) and `ln`
  the one to base e.
- `EXP` enters a power of ten, shown as ×10 with a raised exponent: `1.5×10³` is 1500. On the
  computer keyboard `E` does the same, and so does an `e` with digits directly after a number,
  also with a sign: `2e3` is `2×10³`, `2e-3` is `2×10⁻³`. The key `e` is always Euler's number,
  also after a number. Such a number is one number, also where its `×10` could be taken for a
  multiplication: `2^3E1` is 2 to the power of 30 and `3E8²` is (3×10⁸)². The display therefore
  draws brackets around it, `2^(3×10¹)`, `(3×10⁸)²` and `6÷(3×10²)`, unless only `+ − ×`, a `÷`
  behind it, brackets, a factor without a times sign such as `π`, or the ends of the input
  stand beside it. Such a factor gets a times dot, `3×10⁸·π`, which is (3×10⁸)×π. Brackets and
  dot are only drawn.
- Results show a power of ten in a field of its own at the right end, so the digits stay in place
  with and without one. Only an exponent of three digits pushes them to the left.

## Rounding

The calculation uses double precision (about 15 to 16 digits), the display shows 12 digits. Small
numbers are not simply set to 0. Only rounding noise is removed:

- If the parts of a sum of non-integers cancel up to the rounding error, the result is 0:
  `0.1+0.2−0.3` is 0. Whole numbers are never taken as rounding noise, also above 9×10¹⁵, where
  they are no longer exact: `1×10²³+2×10²³−3×10²³` is −33554432.
- After `×` `÷`, powers and functions: if the real or the imaginary part is vanishingly small
  compared to the other (below 10⁻¹⁴), it becomes 0, and the result is real or purely imaginary;
  a sum keeps what was typed.

| Input | Mode | Result |
|---|---|---|
| `0.1+0.2` | | `0.3` |
| `0.1+0.2−0.3` | | `0` |
| `1×10⁻²⁰` | | `1×10⁻²⁰` |
| `1÷3` | | `0.333333333333` |
| `170!` | | `7.25741561531×10³⁰⁶` |

The key `rnd` rounds a value for the calculation, and the setting "Decimal places" rounds only
what is shown:

- `x rnd n` is `x` rounded to `n` places behind the comma (`n` from −12 to 12, a negative one
  rounds before the comma), half away from zero: `2.675 rnd 2` is 2.68 and `−2.675 rnd 2` is
  −2.68. A typed number is rounded as it was typed, any other value as the display shows it, with
  12 digits. `rnd` rounds all that stands before it, and what follows goes on with the rounded
  value: `1÷3 rnd 2` is 0.33 and `1÷3 rnd 2 × 3` is 0.99. The result is a decimal number, also
  if `x` was a fraction.
- With "Decimal places" set to 0 to 9 (Help → ⚙), every decimal number is shown with exactly so
  many places, rounded half away from zero, and the key `NORM` shows the number, as in `NORM₂`.
  The values themselves keep all digits: `1÷3` shows `0.33`, times 3 it is `1.00`. A number that
  is not 0 is never shown as 0, it gets a power of ten instead: 0.004 with 2 places is
  `4.00×10⁻³`. Not more than 12 digits are shown. In SCI and ENG the places are those of the
  number before the power of ten. Fractions and degrees with minutes and seconds stay as they
  are. "Automatic" shows all digits, as before.

## Whole numbers and random numbers

- `Int(x)` is the part before the comma: `Int(2.7)` is 2 and `Int(−2.7)` is −2.
- `a mod b` is what is left when `a` is divided by `b`. The quotient is rounded down, so the
  result has the sign of `b`: `7 mod 3` is 1, `−7 mod 3` is 2 and `7.5 mod 2` is 1.5. Above about
  9×10¹⁵ only an exact number still knows its last digit: `7^30 mod 10` is 9, but `1×10¹⁶ mod 3`
  and `20! mod 7` give the error "Number is too large" instead of a wrong result.
- `a gcd b` is the greatest common divisor and `a lcm b` the least common multiple of two whole
  numbers; signs do not count. The keys show the words of the language (German `ggT`, `kgV`).
- `mod`, `gcd` and `lcm` are calculated with `×` and `÷`, from left to right: `2×7 mod 4` is 2.
- A calculated value that is only rounding noise away from a whole number counts as that number:
  `Int(√3×√3)` is 3. `Int`, `mod` and `rnd` are for real numbers only.
- The key `p·q` shows a whole result from 2 to 10¹² (or its negative) as the product of its prime
  factors, e.g. `2³×3²×5` for 360, and the number again when pressed once more. Only the display
  changes.
- `rand` is a random number from 0 to 0.999 with three places. The preview already shows the
  number that `=` takes; every further `=` gives a new one, and so does every `rand` in one
  input.

| Input | Mode | Result |
|---|---|---|
| `Int(−2.7)` | | `-2` |
| `−7 mod 3` | | `2` |
| `12 gcd 18` | | `6` |
| `4 lcm 6` | | `12` |
| `2.675 rnd 2` | | `2.68` |
| `1÷3 rnd 2 + 1` | | `1.33` |
| `1234 rnd −2` | | `1200` |
| `7.5 rnd 0 mod 3` | | `2` |

## Number formats (key `NORM` / `SCI` / `ENG` / `HEX`)

| Format | Example for 12345.678 | Rule |
|---|---|---|
| Normal | `12345.678` | power of ten only from 10¹² or below 10⁻⁹ |
| SCI | `1.2345678×10⁴` | one digit before the decimal mark |
| ENG | `12.345678×10³` | exponent divisible by 3 |
| HEX | an error | whole numbers in base 16 only, e.g. `1F` for 31 |

An exponent of 0 is not written: SCI shows `5`, not `5×10⁰`.

In ENG the keys `◂ENG` and `ENG▸` move the comma of the result by three places, up to four times
to each side: `12.345×10³` becomes `0.012345×10⁶` with `◂ENG` and `12345` with `ENG▸`. In the
other formats these keys are locked. The shift ends when the input changes.

In HEX:

- The digit keys and `A` to `F` (page from below; on the computer keyboard `a` to `f`) type numbers
  in base 16. The comma and `EXP` are locked.
- Every number of HEX has a grey `0x` in front, in the input and in the results, also in the format
  HEX; a number without it is decimal. A number typed in HEX stays in base 16 when the format
  changes. Mixing both without an operator is an error.
- A value that is no whole number shows "HEX only for whole numbers", one above 9×10¹⁵ "Too
  large for HEX"; lists show both as decimal numbers. Differences by rounding noise count as
  whole: `√2×√2` is `2`.
- A formula calculates in HEX as in every format: a value or result that is no whole number stands
  there as a decimal number, and the first result is stored as `Ans`.

## Memory, variables, Ans

- `Ans` is the last result of `=`, at the start 0. `STO`, `MS`, `M+` and `M−` finish a typed
  calculation like `=` does. After `=`, an operator goes on with `Ans`, a function key puts its
  function around `Ans`, and a digit starts a new calculation.
- The input line and the history show the value in place of `Ans`, in brackets unless it is a
  plain number: after `0−5 =`, the key `x²` shows `(-5)²`. It is only written so; the calculation
  uses the exact value, so `√2 =` and then `x²` gives 2.
- Variables: `A`, `B`, `C`, `D`, `X`, `Y`. `STO` stores the result; an empty variable is an error.
- Memory `M`: `MS` stores, `M+` and `M−` add to it or subtract from it, `MR` puts `M` into the
  input, `MC` clears it. At the start `M` is 0.

## Formulas (key `Formulas`)

- The built-in formulas are in `js/core/formulas.js`, one tab for each area:

| Tab | Formulas |
|---|---|
| Maths | pq, quadratic formula, Pythagoras, law of cosines, circle, sphere, cylinder, triangle, Heron's formula, rectangular to polar coordinates and back, compound interest, rule of three, normal distribution, stadia surveying (height and distance) |
| Physics | speed, free fall, fall with a starting speed, force, centrifugal force, kinetic energy, energy of a spring, pendulum, mass on a spring, Doppler effect, Ohm's law with power, resistance of a wire, Coulomb's law, force on a wire in a magnetic field, RC circuit, voltage gain in dB, impedance of R, L, C in series and in parallel, natural frequency of an LC circuit, density, Bernoulli's equation |
| Chemistry | amount of substance, mass to weigh, dilution, ideal gas (volume and pressure), pH and pOH (25 °C) |
| Biology | PCR copies, DNA copy number (650 g/mol per base pair), DNA concentration from A₂₆₀ (50 ng/µl), doubling time, Hardy-Weinberg |
| Units | °F and °C, mile and km, inch and cm, foot and m, yard and m, pound and kg, ounce and g, US gallon and litre, mph and km/h, psi and bar, kcal and kJ, metric horsepower and kW, km/h and m/s, kWh and MJ, °C and K, UK gallon and litre, nautical mile and km, knot and km/h, atm and hPa, mmHg and hPa |

- A formula with units names them, e.g. the ideal gas needs `p` in Pa and `T` in K; the constants
  `g`, `R` and `ε_0` are built in. An angle of a formula counts in the set angle mode.
- The normal distribution gives, for the standard normal distribution, the share `P` of all values
  below `x` and the share `Q` between 0 and `x`. Both keep their digits far from 0 too: for
  `x = −8`, `P` is 6.22096057427×10⁻¹⁶.
- A unit conversion asks for one number `x` and reads it in both units of its pair. The results
  are written as two equations: `mile` with `x = 5` shows `5 mi = 8.04672 km` and below it
  `5 km = 3.10685596119 mi`, the equals signs in the middle of the line, one above the other.
  The first result goes into the metric unit and becomes `Ans`. Everyday units and those of
  the USA come first in the list.
- The factors are the exact definitions of the units: 1 in = 2.54 cm, 1 ft = 0.3048 m,
  1 yd = 0.9144 m, 1 mi = 1.609344 km, 1 nautical mile = 1.852 km, 1 lb = 0.45359237 kg,
  1 oz = 28.349523125 g, 1 US gallon = 3.785411784 l, 1 UK gallon = 4.54609 l,
  1 atm = 1013.25 hPa, 1 mmHg = 1.33322387415 hPa, 1 kWh = 3.6 MJ, K = °C + 273.15 and
  °F = °C × 9⁄5 + 32. 1 psi is the weight of a pound on a square inch,
  0.45359237 × 9.80665 ÷ 0.0254² Pa, and the metric horsepower is 75 × 9.80665 W. The calorie
  is the thermochemical one of chemistry and nutrition, 1 kcal = 4.184 kJ; the calorie of
  the steam tables would be 4.1868 kJ.
- The values are asked one by one; each is an input of its own and may use `Ans`, variables,
  constants and fractions. **Enter** confirms it, `◂` goes back one value, **AC** leaves the
  formula. After the last value the results are shown, and `Ans` is the first one. They do not go
  into the history. **Enter** then starts the formula again. An operator leaves the formula and
  goes on with `Ans`, like after `=`. The key `½⇄0.5` changes all results on the screen; the keys
  `◂ENG`, `ENG▸` and `p·q` do nothing there.
- Quadratic equations show both solutions, also complex ones. A solution much smaller than the other
  one is calculated from their product, so it keeps all its digits.
- An own formula is typed with the variables `A` `B` `C` `D` `X` `Y`; they are asked in the order of
  their first use. It only calculates, it cannot be solved for another variable. It is saved in the
  browser, the one used last comes first.

## Limits

| What | Limit |
|---|---|
| largest number | about 1.8×10³⁰⁸, above it "Result is too large" |
| smallest number | about 5×10⁻³²⁴, below it 0 |
| `n!` | whole numbers from 0 to 170 |
| `nCr`, `nPr` | whole numbers with 0 ≤ r ≤ n ≤ 10¹⁵ |
| `mod` | numbers up to about 9×10¹⁵, larger ones only if they are exact, such as `7^30` |
| `gcd`, `lcm` | whole numbers up to about 9×10¹⁵, also the result |
| input with the keys | 150 signs; a function key writes two of them, such as `√(` and `)` |
| history | 50 entries |
| own formulas | 30 |
| fraction shown as such | 12 digits above and below the bar |
| degrees, minutes, seconds shown as such | below 10¹² seconds, about 2.7×10⁸ degrees |

Integers are exact up to about 9×10¹⁵. With very different magnitudes the small number gets
lost: `1×10²⁰+1−1×10²⁰` is 0. That is normal floating point arithmetic. Typed numbers with up to
15 digits lose nothing in `+` `−` `×` `÷`, because they are also calculated as exact fractions:
`67.99−67.98` is exactly 0.01, and `1×10¹⁵+0.3−1×10¹⁵` is 0.3. This holds while the numerator and
the denominator have at most 100 digits: very long products and typed numbers below about 10⁻⁸⁶
are only calculated in double precision.
