# Calculation rules

How Geckulator reads an input and calculates it. In the examples the angle mode is DEG (degrees),
unless RAD is given. The examples are written with the decimal point of the English and Chinese
interface; German, Spanish and French show a comma. Both marks can be typed.

## Precedence

From strong to weak:

| Rank | What | Note |
|---|---|---|
| 1 | brackets, functions, `\|x\|`, `√` `³√` | a root applies to the next number or bracket |
| 2 | `²` `³` `⁻¹` `!` `%` | stand behind the value |
| 3 | `^` (key `yˣ`) | from right to left |
| 4 | sign `−` | |
| 5 | `∠` `nCr` `nPr` `ˣ√` | |
| 6 | `×` `÷` and times without a sign | from left to right |
| 7 | `+` `−` | from left to right |

| Input | Mode | Result | read as |
|---|---|---|---|
| `−2^2` | | `-4` | −(2²) |
| `2^3^2` | | `512` | 2^(3²) |
| `6÷2(1+2)` | | `9` | (6÷2)×(1+2) |
| `1÷2π` | | `1.57079632679` | (1÷2)×π |
| `√9+16` | | `19` | (√9)+16 |
| `√16²` | | `16` | (√16)² |
| `2√9` | | `6` | 2×√9 |
| `2+3×4` | | `14` | 2+(3×4) |
| `5nCr2×3` | | `30` | (5 nCr 2)×3 |
| `3ˣ√8` | | `2` | cube root of 8 |

`∠` binds stronger than `×` and `÷`: `5∠30×2` is (5∠30)×2. A calculated angle therefore needs
brackets, for example `5∠(180÷6)`.

Closing brackets and a closing bar of the absolute value may be missing at the end: `2×(3+4` is 14.

## Times without a sign

Before `π`, `e`, `i`, constants, variables, `Ans`, brackets, functions and roots the `×` may be
left out: `2π`, `3(4+1)`, `2sin(30)`, `4i`, `2c`. Before a number and after `%` there must be an
operator.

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
| `200+10%×2` | | `200.2` | right stands a product, not a plain percent value |

## Angle mode

DEG and RAD apply to `sin`, `cos`, `tan`, their inverses, `∠`, `arg` and the display `r∠φ`. The
hyperbolic functions and `e^` always calculate in radians.

Whole quarter turns are exact: `sin(180)` gives 0 and not 1.22×10⁻¹⁶. Other small results stay as
they are.

| Input | Mode | Result |
|---|---|---|
| `sin(30)` | | `0.5` |
| `sin(180)` | | `0` |
| `cos(90)` | | `0` |
| `sin(π)` | RAD | `0` |
| `arcsin(0.5)` | | `30` |
| `sin(1×10⁻²⁰)` | RAD | `1×10⁻²⁰` |

`tan(90)` is an error, the tangent has no value there.

## Complex numbers

- Input as `a+bi` with the key `i`, or as `r∠φ` with the key `∠`. The angle φ must be real and is
  taken in the set angle mode.
- The key `a+bi ⇄ r∠φ` switches the display. In `r∠φ`, φ is above −180° and at most 180°.
- A result without an imaginary part is shown as a real number in both formats.
- `|z|`, `arg`, `conj` (German: `konj`), `Re` and `Im` are in the panel "More".
- Functions with several values (roots, logarithms, inverse functions) give the principal value.
  Only the root keys `³√` and `ˣ√y` give the real value for real negative numbers and odd roots.

| Input | Mode | Result |
|---|---|---|
| `√(−4)` | | `2i` |
| `³√(−8)` | | `-2` |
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
  radius and luminosity of the Sun the IAU; the masses of Sun and Earth and the radius of the Earth
  the Particle Data Group; those of the Moon NASA. The values for DNA and proteins are round
  averages. All values are in `js/core/constants.js`.
- `ly` is the way of light in a Julian year of 365.25 days. `V_m` and `V_25` are the molar volume
  of an ideal gas at 0 °C and at 25 °C, both at the normal pressure `atm` of 101325 Pa.

| Group | Constants |
|---|---|
| Mathematics | π, e, φ (golden ratio), γ (Euler–Mascheroni), ζ(3), δ (Feigenbaum) |
| Physics | c, h, ħ, G, g, q_e, eV, m_e, m_μ, m_p, m_n, ε_0, μ_0, k_e, k_B, σ, α, a_0, R_∞, μ_B, μ_N, Φ_0, b (Wien), ℓ_P, m_P, t_P |
| Chemistry | N_A, R, F, u, V_m, V_25, T_0 (0 °C), atm, cal, K_w |
| Astronomy | au, ly, pc, a_J (Julian year), M_☉, R_☉, L_☉, M_⊕, R_⊕, M_☽, d_☽ |
| Biology | M_bp (650 per base pair), M_nt (330 per nucleotide), M_aa (110 per amino acid) |

## Entering numbers

- Comma and point both work; the display uses the mark of the language.
- Several values in one bracket are separated by a semicolon: `log(8;2)` is the logarithm of 8 to
  the base 2 (only with the computer keyboard).
- `EXP` enters a power of ten, shown as ×10 with a raised exponent: `1.5×10³` is 1500. On the
  computer keyboard `E` does the same, and so does an `e` with digits directly after a number:
  `2e3` is `2×10³`. The key `e` in the panel "More" is always Euler's number, also after a number.
- Results show a power of ten in a field of its own at the right end, so the digits stay in place
  with and without one. Only an exponent of three digits pushes them to the left.

## Rounding

The calculation uses double precision (about 15 to 16 digits), the display shows 12 digits. Small
numbers are not simply set to 0. Only rounding noise is removed:

- If the parts of a sum of non-integers cancel up to the rounding error, the result is 0:
  `0.1+0.2−0.3` is 0.
- If the real or the imaginary part is vanishingly small compared to the other (below 10⁻¹⁴), it
  becomes 0, and the result is real or purely imaginary.

| Input | Mode | Result |
|---|---|---|
| `0.1+0.2` | | `0.3` |
| `0.1+0.2−0.3` | | `0` |
| `1×10⁻²⁰` | | `1×10⁻²⁰` |
| `1÷3` | | `0.333333333333` |
| `170!` | | `7.25741561531×10³⁰⁶` |

## Number formats (key `FSE`)

| Format | Example for 12345.678 | Rule |
|---|---|---|
| Normal | `12345.678` | power of ten only from 10¹² or below 10⁻⁹ |
| SCI | `1.2345678×10⁴` | one digit before the decimal mark |
| ENG | `12.345678×10³` | exponent divisible by 3 |

## Memory, variables, Ans

- `Ans` is the last result of `=`, at the start 0. After `=`, an operator goes on with `Ans`, a
  digit starts a new calculation.
- Variables: `A`, `B`, `C`, `D`, `X`, `Y`. `STO` stores the result; an empty variable is an error.
- Memory `M`: `MS` stores, `M+` and `M−` add to it or subtract from it, `MR` puts `M` into the
  input, `MC` clears it. At the start `M` is 0.

## Limits

| What | Limit |
|---|---|
| largest number | about 1.8×10³⁰⁸, above it "Result is too large" |
| smallest number | about 5×10⁻³²⁴, below it 0 |
| `n!` | whole numbers from 0 to 170 |
| `nCr`, `nPr` | whole numbers with 0 ≤ r ≤ n ≤ 10¹⁵ |
| input with the keys | 150 characters |
| history | 50 entries |

Integers are exact up to about 9×10¹⁵. With very different magnitudes the small number gets
lost: `1×10²⁰+1−1×10²⁰` is 0. That is normal floating point arithmetic.
