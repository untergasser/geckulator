/*
 * Geckulator - core: the formulas of the key "Formulas"
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: each formula with the variables it asks for, its text, and how its results
 * are calculated, with the same rules as the calculator.
 *   area       the tab of the list: "math", "physics", "chemistry" or "biology"
 *   template   the formula as shown: {r} is a variable or result, ^{n} is raised,
 *              {const:NA} a constant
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
        const p = FUNCTIONS.divide(angleMode, b, a);
        const q = FUNCTIONS.divide(angleMode, c, a);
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
      id: 'force',
      area: 'physics',
      template: '{F} = {m}·{a}',
      variables: ['m', 'a'],
      results: { F: '{m} × {a}' },
    },
    {
      id: 'kinetic',
      area: 'physics',
      template: '{E} = ½·{m}·{v}²',
      variables: ['m', 'v'],
      results: { E: '{m} × {v} ² ÷ 2' },
    },
    {
      id: 'ohm',
      area: 'physics',
      template: '{voltage} = {R}·{I}, {P} = {voltage}·{I}',
      variables: ['R', 'I'],
      results: { voltage: '{R} × {I}', P: '{R} × {I} ²' },
    },
    {
      id: 'density',
      area: 'physics',
      template: '{ρ} = {m} ÷ {V}',
      variables: ['m', 'V'],
      results: { ρ: '{m} ÷ {V}' },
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
  ];

  function absoluteValue(value) {
    return Math.hypot(value.re, value.im);
  }

  // The two solutions of x² + px + q = 0. A solution much smaller than the other one
  // would lose digits in −p/2 ± √((p/2)² − q), so it comes from x₁·x₂ = q instead.
  function solveQuadratic(angleMode, p, q) {
    const minusP = FUNCTIONS.negate(angleMode, p);
    const minusHalfP = FUNCTIONS.divide(angleMode, minusP, core.makeValue(2));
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
   * @param {string} [angleMode] "DEG" or "RAD"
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
