/*
 * Geckulator - core: the formulas of the key "Formulas"
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: each formula with the variables it asks for, its text, and how its results
 * are calculated, with the same rules as the calculator.
 *   area       the tab of the list: "math", "physics", "chemistry", "biology" or "units"
 *   template   the formula as shown: {r} is a variable or result, ^{n} is raised,
 *              {const:NA} a constant; any other {name} is written as its symbol
 *   variables  asked one by one, in this order
 *   results    each an input with a space between the units, {r} stands for a value; a
 *              number such as 100 stays in one piece
 *   solve      instead of "results", for results that need their own calculation
 * Not here: no names and explanations (texts.js), no state of the entry (state/formula.js).
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { CalcError, VARIABLE_NAMES, checkRange } = core;
  // core.FUNCTIONS is a Map; from an object the functions can be called by their name.
  const FUNCTIONS = Object.fromEntries(core.FUNCTIONS);
  // The normal distribution far from 0: from this x on a continued fraction with this many
  // steps, which is enough for all digits.
  const TAIL_FRACTION_FROM = 2;
  const TAIL_FRACTION_STEPS = 200;
  const DENSITY_END = 40;

  const FORMULAS = [
    {
      id: 'pq',
      area: 'math',
      template: 'x² + {p}·x + {q} = 0',
      variables: ['p', 'q'],
      solve: ([p, q], angleMode) => solveQuadratic(angleMode, p, q),
    },
    {
      id: 'abc',
      area: 'math',
      template: '{a}·x² + {b}·x + {c} = 0',
      variables: ['a', 'b', 'c'],
      // The same as pq with p = b/a and q = c/a.
      solve: ([a, b, c], angleMode) => {
        // Too large here means: no result, not "undefined".
        const p = checkRange(FUNCTIONS.divide(angleMode, b, a));
        const q = checkRange(FUNCTIONS.divide(angleMode, c, a));
        return solveQuadratic(angleMode, p, q);
      },
    },
    {
      id: 'hypotenuse',
      area: 'math',
      template: '{c} = √({a}² + {b}²)',
      variables: ['a', 'b'],
      results: { c: '√( {a} ² + {b} ² )' },
    },
    {
      id: 'leg',
      area: 'math',
      template: '{a} = √({c}² − {b}²)',
      variables: ['c', 'b'],
      results: { a: '√( {c} ² − {b} ² )' },
    },
    {
      id: 'cosineRule',
      area: 'math',
      template: '{a} = √({b}² + {c}² − 2·{b}·{c}·cos {α})',
      variables: ['b', 'c', 'α'],
      results: { a: '√( {b} ² + {c} ² − 2 × {b} × {c} × cos( {α} ) )' },
    },
    {
      id: 'circle',
      area: 'math',
      template: '{A} = π·{r}², {circumference} = 2π·{r}',
      variables: ['r'],
      results: { A: 'π × {r} ²', circumference: '2 × π × {r}' },
    },
    {
      id: 'sphere',
      area: 'math',
      template: '{V} = 4⁄3·π·{r}³, {surface} = 4π·{r}²',
      variables: ['r'],
      results: { V: '4 × π × {r} ³ ÷ 3', surface: '4 × π × {r} ²' },
    },
    {
      id: 'cylinder',
      area: 'math',
      template: '{V} = π·{r}²·{h}',
      variables: ['r', 'h'],
      results: { V: 'π × {r} ² × {h}' },
    },
    {
      id: 'triangle',
      area: 'math',
      template: '{A} = {a}·{h} ÷ 2',
      variables: ['a', 'h'],
      results: { A: '{a} × {h} ÷ 2' },
    },
    {
      id: 'heron',
      area: 'math',
      template: '{A} = √(s·(s − {a})·(s − {b})·(s − {c})), s = ({a} + {b} + {c}) ÷ 2',
      variables: ['a', 'b', 'c'],
      // The same without halves: 16·A² = (a+b+c)·(b+c−a)·(a+c−b)·(a+b−c).
      results: {
        A: '√( ( {a} + {b} + {c} ) × ( {b} + {c} − {a} ) × ( {a} + {c} − {b} ) × ' +
          '( {a} + {b} − {c} ) ) ÷ 4',
      },
    },
    {
      id: 'toPolar',
      area: 'math',
      template: '{r} = √({x}² + {y}²), {φ} = arg({x} + {y}·i)',
      variables: ['x', 'y'],
      results: { r: 'abs( {x} + {y} × i )', φ: 'arg( {x} + {y} × i )' },
    },
    {
      id: 'toRect',
      area: 'math',
      template: '{x} = {r}·cos {φ}, {y} = {r}·sin {φ}',
      variables: ['r', 'φ'],
      results: { x: '{r} × cos( {φ} )', y: '{r} × sin( {φ} )' },
    },
    {
      id: 'interest',
      area: 'math',
      template: '{endCapital} = {capital}·(1 + {p} ÷ 100)^{n}',
      variables: ['capital', 'p', 'n'],
      results: { endCapital: '{capital} × ( 1 + {p} ÷ 100 ) ^ {n}' },
    },
    {
      id: 'ruleOfThree',
      area: 'math',
      template: '{a} → {b}, {c} → x = {b}·{c} ÷ {a}',
      variables: ['a', 'b', 'c'],
      results: { x: '{b} × {c} ÷ {a}' },
    },
    {
      id: 'normal',
      area: 'math',
      // Φ is the standard normal distribution: P below x, Q between 0 and x.
      template: '{P} = Φ({x}), {Q} = Φ(|{x}|) − ½',
      variables: ['x'],
      solve: ([x]) => normalDistribution(x),
    },
    {
      id: 'stadiaHeight',
      area: 'math',
      // Surveying with a levelling rod: K and C are the constants of the instrument.
      template: '{h} = ½·{K}·{l}·sin(2·{α}) + {C}·sin {α}',
      variables: ['K', 'C', 'l', 'α'],
      results: { h: '{K} × {l} × sin( 2 × {α} ) ÷ 2 + {C} × sin( {α} )' },
    },
    {
      id: 'stadiaDistance',
      area: 'math',
      template: '{distance} = {K}·{l}·cos² {α} + {C}·cos {α}',
      variables: ['K', 'C', 'l', 'α'],
      results: { distance: '{K} × {l} × cos( {α} ) ² + {C} × cos( {α} )' },
    },
    {
      id: 'speed',
      area: 'physics',
      template: '{v} = {distance} ÷ {t}',
      variables: ['distance', 't'],
      results: { v: '{distance} ÷ {t}' },
    },
    {
      id: 'fall',
      area: 'physics',
      template: '{h} = ½·g·{t}², {v} = g·{t}',
      variables: ['t'],
      results: { h: 'const:g × {t} ² ÷ 2', v: 'const:g × {t}' },
    },
    {
      id: 'drop',
      area: 'physics',
      template: '{distance} = {v₀}·{t} + ½·g·{t}²',
      variables: ['v₀', 't'],
      results: { distance: '{v₀} × {t} + const:g × {t} ² ÷ 2' },
    },
    {
      id: 'force',
      area: 'physics',
      template: '{F} = {m}·{a}',
      variables: ['m', 'a'],
      results: { F: '{m} × {a}' },
    },
    {
      id: 'centrifugal',
      area: 'physics',
      template: '{F} = {m}·{v}² ÷ {r}',
      variables: ['m', 'v', 'r'],
      results: { F: '{m} × {v} ² ÷ {r}' },
    },
    {
      id: 'kinetic',
      area: 'physics',
      template: '{E} = ½·{m}·{v}²',
      variables: ['m', 'v'],
      results: { E: '{m} × {v} ² ÷ 2' },
    },
    {
      id: 'elastic',
      area: 'physics',
      template: '{E} = ½·{springConstant}·{x}²',
      variables: ['springConstant', 'x'],
      results: { E: '{springConstant} × {x} ² ÷ 2' },
    },
    {
      id: 'pendulum',
      area: 'physics',
      template: '{T} = 2π·√({l} ÷ g)',
      variables: ['l'],
      results: { T: '2 × π × √( {l} ÷ const:g )' },
    },
    {
      id: 'spring',
      area: 'physics',
      template: '{T} = 2π·√({m} ÷ {springConstant})',
      variables: ['m', 'springConstant'],
      results: { T: '2 × π × √( {m} ÷ {springConstant} )' },
    },
    {
      id: 'doppler',
      area: 'physics',
      // c is the speed of the wave, v₁ the speed of the source and v₂ that of the observer,
      // both counted in the direction from the source to the observer.
      template: '{f} = {f₀}·({c} − {v₂}) ÷ ({c} − {v₁})',
      variables: ['f₀', 'c', 'v₁', 'v₂'],
      results: { f: '{f₀} × ( {c} − {v₂} ) ÷ ( {c} − {v₁} )' },
    },
    {
      id: 'ohm',
      area: 'physics',
      template: '{voltage} = {R}·{I}, {P} = {voltage}·{I}',
      variables: ['R', 'I'],
      results: { voltage: '{R} × {I}', P: '{R} × {I} ²' },
    },
    {
      id: 'resistance',
      area: 'physics',
      template: '{R} = {ρ}·{l} ÷ {A}',
      variables: ['ρ', 'l', 'A'],
      results: { R: '{ρ} × {l} ÷ {A}' },
    },
    {
      id: 'coulomb',
      area: 'physics',
      template: '{F} = {Q₁}·{Q₂} ÷ (4π·{const:eps0}·{r}²)',
      variables: ['Q₁', 'Q₂', 'r'],
      results: { F: '{Q₁} × {Q₂} ÷ ( 4 × π × const:eps0 × {r} ² )' },
    },
    {
      id: 'magneticForce',
      area: 'physics',
      template: '{F} = {I}·{B}·{l}·sin {α}',
      variables: ['I', 'B', 'l', 'α'],
      results: { F: '{I} × {B} × {l} × sin( {α} )' },
    },
    {
      id: 'rcVoltage',
      area: 'physics',
      // The voltage across R while C is charged through it.
      template: '{voltageT} = {voltage0}·e^(−{t} ÷ ({R}·{C}))',
      variables: ['voltage0', 'R', 'C', 't'],
      results: { voltageT: '{voltage0} × ℯ^( − {t} ÷ ( {R} × {C} ) )' },
    },
    {
      id: 'gain',
      area: 'physics',
      // In decibels.
      template: '{G} = 20·log({voltageOut} ÷ {voltageIn})',
      variables: ['voltageIn', 'voltageOut'],
      results: { G: '20 × log( {voltageOut} ÷ {voltageIn} )' },
    },
    {
      id: 'impedanceSeries',
      area: 'physics',
      template: '{Z} = √({R}² + (2π·{f}·{L} − 1 ÷ (2π·{f}·{C}))²)',
      variables: ['R', 'f', 'L', 'C'],
      results: {
        Z: '√( {R} ² + ( 2 × π × {f} × {L} − 1 ÷ ( 2 × π × {f} × {C} ) ) ² )',
      },
    },
    {
      id: 'impedanceParallel',
      area: 'physics',
      template: '{Z} = 1 ÷ √((1 ÷ {R})² + (2π·{f}·{C} − 1 ÷ (2π·{f}·{L}))²)',
      variables: ['R', 'f', 'L', 'C'],
      results: {
        Z: '1 ÷ √( ( 1 ÷ {R} ) ² + ( 2 × π × {f} × {C} − 1 ÷ ( 2 × π × {f} × {L} ) ) ² )',
      },
    },
    {
      id: 'resonance',
      area: 'physics',
      template: '{f} = 1 ÷ (2π·√({L}·{C}))',
      variables: ['L', 'C'],
      results: { f: '1 ÷ ( 2 × π × √( {L} × {C} ) )' },
    },
    {
      id: 'density',
      area: 'physics',
      template: '{ρ} = {m} ÷ {V}',
      variables: ['m', 'V'],
      results: { ρ: '{m} ÷ {V}' },
    },
    {
      id: 'bernoulli',
      area: 'physics',
      // The energy of a flowing liquid per kilogram, the same all along a streamline.
      template: '{C} = ½·{v}² + {p} ÷ {ρ} + g·{h}',
      variables: ['v', 'p', 'ρ', 'h'],
      results: { C: '{v} ² ÷ 2 + {p} ÷ {ρ} + const:g × {h}' },
    },
    {
      id: 'amount',
      area: 'chemistry',
      template: '{n} = {m} ÷ {M}',
      variables: ['m', 'M'],
      results: { n: '{m} ÷ {M}' },
    },
    {
      id: 'weighOut',
      area: 'chemistry',
      template: '{m} = {c}·{V}·{M}',
      variables: ['c', 'V', 'M'],
      results: { m: '{c} × {V} × {M}' },
    },
    {
      id: 'dilution',
      area: 'chemistry',
      template: '{V₁} = {c₂}·{V₂} ÷ {c₁}',
      variables: ['c₁', 'c₂', 'V₂'],
      results: { 'V₁': '{c₂} × {V₂} ÷ {c₁}' },
    },
    {
      id: 'gas',
      area: 'chemistry',
      template: '{V} = {n}·R·{T} ÷ {p}',
      variables: ['n', 'T', 'p'],
      results: { V: '{n} × const:R × {T} ÷ {p}' },
    },
    {
      id: 'gasPressure',
      area: 'chemistry',
      template: '{p} = {n}·R·{T} ÷ {V}',
      variables: ['n', 'T', 'V'],
      results: { p: '{n} × const:R × {T} ÷ {V}' },
    },
    {
      id: 'ph',
      area: 'chemistry',
      template: '{pH} = −log({c(H⁺)}), {pOH} = 14 − {pH}',
      variables: ['c(H⁺)'],
      results: { pH: '− log( {c(H⁺)} )', pOH: '14 + log( {c(H⁺)} )' },
    },
    {
      id: 'pcr',
      area: 'biology',
      // E is the efficiency in percent, 100 doubles in every cycle.
      template: '{N} = {N₀}·(1 + {E} ÷ 100)^{n}',
      variables: ['N₀', 'E', 'n'],
      results: { N: '{N₀} × ( 1 + {E} ÷ 100 ) ^ {n}' },
    },
    {
      id: 'dnaCopies',
      area: 'biology',
      // m in ng, L in base pairs.
      template: '{N} = {m}·10⁻⁹·{const:NA} ÷ ({L}·{const:Mbp})',
      variables: ['m', 'L'],
      results: { N: '{m} × 1E−9 × const:NA ÷ ( {L} × const:Mbp )' },
    },
    {
      id: 'dnaConc',
      area: 'biology',
      // ng/µl of double-stranded DNA, F is the dilution factor.
      template: '{c} = {A₂₆₀}·50·{F}',
      variables: ['A₂₆₀', 'F'],
      results: { c: '{A₂₆₀} × 50 × {F}' },
    },
    {
      id: 'doubling',
      area: 'biology',
      template: '{t₂} = {t}·ln 2 ÷ ln({N} ÷ {N₀})',
      variables: ['N₀', 'N', 't'],
      results: { 't₂': '{t} × ln( 2 ) ÷ ln( {N} ÷ {N₀} )' },
    },
    {
      id: 'hardyWeinberg',
      area: 'biology',
      // From the share q² of the recessive trait: q and the share 2pq of carriers.
      template: '{q} = √({q²}), {2pq} = 2·(1 − {q})·{q}',
      variables: ['q²'],
      results: { q: '√( {q²} )', '2pq': '2 × ( 1 − √( {q²} ) ) × √( {q²} )' },
    },
    // The conversions of units: one number x is read in both units of a pair, so each has
    // two results, named by the unit they are in. The first one goes into the metric unit
    // and becomes Ans. Everyday units and those of the USA come first. All factors are
    // exact by the definition of the units.
    {
      id: 'fahrenheit',
      area: 'units',
      template: '{x} {°F} → {°C}, {x} {°C} → {°F}',
      variables: ['x'],
      results: { '°C': '( {x} − 32 ) × 5 ÷ 9', '°F': '{x} × 9 ÷ 5 + 32' },
    },
    {
      id: 'mile',
      area: 'units',
      template: '{x} {mi} → {km}, {x} {km} → {mi}',
      variables: ['x'],
      results: { km: '{x} × 1.609344', mi: '{x} ÷ 1.609344' },
    },
    {
      id: 'inch',
      area: 'units',
      template: '{x} {in} → {cm}, {x} {cm} → {in}',
      variables: ['x'],
      results: { cm: '{x} × 2.54', in: '{x} ÷ 2.54' },
    },
    {
      id: 'foot',
      area: 'units',
      template: '{x} {ft} → {m}, {x} {m} → {ft}',
      variables: ['x'],
      results: { m: '{x} × 0.3048', ft: '{x} ÷ 0.3048' },
    },
    {
      id: 'yard',
      area: 'units',
      template: '{x} {yd} → {m}, {x} {m} → {yd}',
      variables: ['x'],
      results: { m: '{x} × 0.9144', yd: '{x} ÷ 0.9144' },
    },
    {
      id: 'pound',
      area: 'units',
      template: '{x} {lb} → {kg}, {x} {kg} → {lb}',
      variables: ['x'],
      results: { kg: '{x} × 0.45359237', lb: '{x} ÷ 0.45359237' },
    },
    {
      id: 'ounce',
      area: 'units',
      template: '{x} {oz} → {g}, {x} {g} → {oz}',
      variables: ['x'],
      results: { g: '{x} × 28.349523125', oz: '{x} ÷ 28.349523125' },
    },
    {
      id: 'gallonUS',
      area: 'units',
      // The liquid gallon of the USA: 231 cubic inches.
      template: '{x} {US gal} → {liter}, {x} {liter} → {US gal}',
      variables: ['x'],
      results: { liter: '{x} × 3.785411784', 'US gal': '{x} ÷ 3.785411784' },
    },
    {
      id: 'mph',
      area: 'units',
      template: '{x} {mph} → {km/h}, {x} {km/h} → {mph}',
      variables: ['x'],
      results: { 'km/h': '{x} × 1.609344', mph: '{x} ÷ 1.609344' },
    },
    {
      id: 'psi',
      area: 'units',
      // A pound-force (0.45359237 kg × 9.80665 m/s²) on a square inch (0.0254 m)², in Pa,
      // and 1 bar is 100000 Pa.
      template: '{x} {psi} → {bar}, {x} {bar} → {psi}',
      variables: ['x'],
      results: {
        bar: '{x} × 0.45359237 × 9.80665 ÷ 0.0254 ² ÷ 100000',
        psi: '{x} × 100000 × 0.0254 ² ÷ 0.45359237 ÷ 9.80665',
      },
    },
    {
      id: 'kcal',
      area: 'units',
      // The thermochemical calorie of chemistry and nutrition: 4.184 J.
      template: '{x} {kcal} → {kJ}, {x} {kJ} → {kcal}',
      variables: ['x'],
      results: { kJ: '{x} × 4.184', kcal: '{x} ÷ 4.184' },
    },
    {
      id: 'horsepower',
      area: 'units',
      // The metric horsepower: 75 kg lifted 1 m in 1 s, 75 × 9.80665 W.
      template: '{x} {metricHorsepower} → {kW}, {x} {kW} → {metricHorsepower}',
      variables: ['x'],
      results: { kW: '{x} × 0.73549875', metricHorsepower: '{x} ÷ 0.73549875' },
    },
    {
      id: 'kmh',
      area: 'units',
      template: '{x} {km/h} → {m/s}, {x} {m/s} → {km/h}',
      variables: ['x'],
      results: { 'm/s': '{x} ÷ 3.6', 'km/h': '{x} × 3.6' },
    },
    {
      id: 'kwh',
      area: 'units',
      template: '{x} {kWh} → {MJ}, {x} {MJ} → {kWh}',
      variables: ['x'],
      results: { MJ: '{x} × 3.6', kWh: '{x} ÷ 3.6' },
    },
    {
      id: 'kelvin',
      area: 'units',
      template: '{x} {°C} → {K}, {x} {K} → {°C}',
      variables: ['x'],
      results: { K: '{x} + 273.15', '°C': '{x} − 273.15' },
    },
    {
      id: 'gallonUK',
      area: 'units',
      // The imperial gallon.
      template: '{x} {UK gal} → {liter}, {x} {liter} → {UK gal}',
      variables: ['x'],
      results: { liter: '{x} × 4.54609', 'UK gal': '{x} ÷ 4.54609' },
    },
    {
      id: 'nauticalMile',
      area: 'units',
      template: '{x} {nauticalMile} → {km}, {x} {km} → {nauticalMile}',
      variables: ['x'],
      results: { km: '{x} × 1.852', nauticalMile: '{x} ÷ 1.852' },
    },
    {
      id: 'knot',
      area: 'units',
      // A nautical mile per hour.
      template: '{x} {kn} → {km/h}, {x} {km/h} → {kn}',
      variables: ['x'],
      results: { 'km/h': '{x} × 1.852', kn: '{x} ÷ 1.852' },
    },
    {
      id: 'atm',
      area: 'units',
      // The standard atmosphere: 101325 Pa.
      template: '{x} {atm} → {hPa}, {x} {hPa} → {atm}',
      variables: ['x'],
      results: { hPa: '{x} × 1013.25', atm: '{x} ÷ 1013.25' },
    },
    {
      id: 'mmHg',
      area: 'units',
      // A millimetre of mercury: 13595.1 kg/m³ × 9.80665 m/s² × 0.001 m = 133.322387415 Pa.
      template: '{x} {mmHg} → {hPa}, {x} {hPa} → {mmHg}',
      variables: ['x'],
      results: { hPa: '{x} × 1.33322387415', mmHg: '{x} ÷ 1.33322387415' },
    },
  ];

  function absoluteValue(value) {
    return Math.hypot(value.re, value.im);
  }

  // The two solutions of x² + px + q = 0. A solution much smaller than the other one
  // would lose digits in −p/2 ± √((p/2)² − q), so it comes from x₁·x₂ = q instead.
  function solveQuadratic(angleMode, p, q) {
    const minusP = FUNCTIONS.negate(angleMode, p);
    const minusHalfP = FUNCTIONS.divide(angleMode, minusP, core.fractions.literalValue(2));
    // With exact values the difference below is exact, so that two solutions close to each
    // other keep their digits.
    const halfPSquared = FUNCTIONS.square(angleMode, minusHalfP);
    const root = FUNCTIONS.sqrt(angleMode, FUNCTIONS.subtract(angleMode, halfPSquared, q));
    let first = FUNCTIONS.add(angleMode, minusHalfP, root);
    let second = FUNCTIONS.subtract(angleMode, minusHalfP, root);
    if (absoluteValue(first) * 2 < absoluteValue(second)) {
      first = FUNCTIONS.divide(angleMode, q, second);
    } else if (absoluteValue(second) * 2 < absoluteValue(first)) {
      second = FUNCTIONS.divide(angleMode, q, first);
    }
    return { 'x₁': first, 'x₂': second };
  }

  // The density of the standard normal distribution, e^(−x²/2) ÷ √(2π). x² is split into a
  // part that is exact and a small rest, so that all digits stay where x² is large.
  function normalDensity(x) {
    // Out there it is smaller than the smallest number, and x² would become too large.
    if (x > DENSITY_END) {
      return 0;
    }
    const coarse = Math.trunc(x * 16) / 16;
    const rest = (x - coarse) * (x + coarse);
    return (Math.exp((-coarse * coarse) / 2) * Math.exp(-rest / 2)) / Math.sqrt(2 * Math.PI);
  }

  // The share between 0 and x, for 0 ≤ x < 2, as a sum of positive terms, so that no digits
  // cancel: density · (x + x³/3 + x⁵/(3·5) + x⁷/(3·5·7) + …).
  function shareFromZero(x) {
    let term = x;
    let sum = x;
    for (let n = 1; term > sum * Number.EPSILON; n += 1) {
      term *= (x * x) / (2 * n + 1);
      sum += term;
    }
    return normalDensity(x) * sum;
  }

  // The share above x, for x ≥ 2, as a continued fraction that keeps the digits of a very
  // small result: density ÷ (x + 1/(x + 2/(x + 3/(x + …)))).
  function shareAbove(x) {
    let fraction = x;
    for (let n = TAIL_FRACTION_STEPS; n >= 1; n -= 1) {
      fraction = x + n / fraction;
    }
    return normalDensity(x) / fraction;
  }

  // The standard normal distribution: P is the share of all values below x, Q the share
  // between 0 and x.
  function normalDistribution(x) {
    if (x.im !== 0) {
      throw new CalcError('undefinedResult');
    }
    const distance = Math.abs(x.re);
    let between = 0;
    let outside = 0;
    if (distance < TAIL_FRACTION_FROM) {
      between = shareFromZero(distance);
      outside = 0.5 - between;
    } else {
      outside = shareAbove(distance);
      between = 0.5 - outside;
    }
    let below = outside;
    if (x.re > 0) {
      below = 1 - outside;
    }
    return { P: core.makeValue(below), Q: core.makeValue(between) };
  }

  // Calculates a result such as "{a} × {h} ÷ 2". The formula values are passed to the
  // calculator as its variables A, B, C.
  function calculateResult(formula, expression, values, angleMode) {
    const units = expression.split(' ').map((word) => {
      if (!word.startsWith('{')) {
        return word;
      }
      return VARIABLE_NAMES[formula.variables.indexOf(word.slice(1, -1))];
    });
    const variables = {};
    values.forEach((value, index) => {
      variables[VARIABLE_NAMES[index]] = value;
    });
    const answer = core.calculate(units, { angleMode, variables });
    if (!answer.ok) {
      throw new CalcError(answer.error, answer.detail);
    }
    return answer.value;
  }

  // The results by their symbol, e.g. { A, circumference }.
  function calculateResults(formula, values, angleMode) {
    if (formula.solve) {
      return formula.solve(values, angleMode);
    }
    const results = {};
    for (const [symbol, expression] of Object.entries(formula.results)) {
      results[symbol] = calculateResult(formula, expression, values, angleMode);
    }
    return results;
  }

  /**
   * Calculates the results of a formula.
   * @param {string} id of an entry of core.FORMULAS
   * @param {object[]} values one value for each of its variables, in this order
   * @param {string} [angleMode] "DEG", "RAD" or "GON"
   * @returns {{ok: true, results: {symbol: string, value: object}[]} |
   *           {ok: false, error: string, detail: (string|undefined)}}
   */
  function solveFormula(id, values, angleMode = 'DEG') {
    const formula = FORMULAS.find((entry) => entry.id === id);
    try {
      const results = [];
      for (const [symbol, value] of Object.entries(calculateResults(formula, values, angleMode))) {
        checkRange(value);
        results.push({ symbol, value });
      }
      return { ok: true, results };
    } catch (error) {
      if (error instanceof CalcError) {
        return { ok: false, error: error.code, detail: error.detail };
      }
      // A programming error: show it in the console, but keep the calculator usable.
      console.error(error);
      return { ok: false, error: 'internal' };
    }
  }

  core.FORMULAS = FORMULAS;
  core.solveFormula = solveFormula;
})();
