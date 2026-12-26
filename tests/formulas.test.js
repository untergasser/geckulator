/*
 * Geckulator - tests of the formulas (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the results of the built-in formulas, their names, tabs and explanations in all
 * languages, and the variables of a formula of the user. Run with: node --test
 * Not here: entering the values (state.test.js, tests/browser/run.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { core, ui } = load('js/core/', 'js/ui/texts.js');

// A value typed as an input whose units are separated by spaces.
function valueOf(input) {
  const answer = core.calculate(input.split(' '));
  assert.equal(answer.ok, true, `${input}: ${answer.error}`);
  return answer.value;
}

// The results as texts, e.g. ["x₁=2", "x₂=1"].
function solve(id, inputs) {
  const answer = core.solveFormula(id, inputs.map(valueOf));
  assert.equal(answer.ok, true, `${id}: ${answer.error}`);
  return answer.results.map(({ symbol, value }) => `${symbol}=${core.format(value)}`);
}

test('pq and the quadratic formula give both solutions', () => {
  assert.deepEqual(solve('pq', ['− 3', '2']), ['x₁=2', 'x₂=1']);
  assert.deepEqual(solve('pq', ['2', '5']), ['x₁=-1+2i', 'x₂=-1-2i']);
  assert.deepEqual(solve('abc', ['2', '− 6', '4']), ['x₁=2', 'x₂=1']);
  // A solution much smaller than the other one keeps its digits.
  assert.deepEqual(solve('pq', ['− 1 E 8', '1']), ['x₁=100000000', 'x₂=0,00000001']);
});

test('the other formulas of the maths tab', () => {
  assert.deepEqual(solve('hypotenuse', ['3', '4']), ['c=5']);
  assert.deepEqual(solve('leg', ['5', '3']), ['a=4']);
  assert.deepEqual(solve('circle', ['1']), ['A=3,14159265359', 'circumference=6,28318530718']);
  assert.deepEqual(solve('sphere', ['3']), ['V=113,097335529', 'surface=113,097335529']);
  assert.deepEqual(solve('cylinder', ['1', '2']), ['V=6,28318530718']);
  assert.deepEqual(solve('triangle', ['3', '4']), ['A=6']);
  assert.deepEqual(solve('triangle', ['1 ⁄ 3', '1 ⁄ 2']), ['A=1⁄12']);
  assert.deepEqual(solve('interest', ['1 0 0 0', '5', '2']), ['endCapital=1102,5']);
  assert.deepEqual(solve('ruleOfThree', ['2', '1 0', '3']), ['x=15']);
});

test('the formulas of physics', () => {
  assert.deepEqual(solve('speed', ['1 0 0', '8']), ['v=12,5']);
  assert.deepEqual(solve('fall', ['3']), ['h=44,129925', 'v=29,41995']);
  assert.deepEqual(solve('force', ['2', '3']), ['F=6']);
  assert.deepEqual(solve('kinetic', ['2', '3']), ['E=9']);
  assert.deepEqual(solve('ohm', ['1 0', '2']), ['voltage=20', 'P=40']);
  assert.deepEqual(solve('density', ['1 0 0', '4 0']), ['ρ=2,5']);
});

test('the formulas of chemistry', () => {
  assert.deepEqual(solve('amount', ['3 6 , 0 3', '1 8 , 0 1 5']), ['n=2']);
  assert.deepEqual(solve('weighOut', ['0 , 5', '2', '5 8 , 4 4']), ['m=58,44']);
  assert.deepEqual(solve('dilution', ['1 0', '1', '1 0 0']), ['V₁=10']);
  // 1 mol at 0 °C and 101325 Pa takes 22.4 litres.
  assert.deepEqual(solve('gas', ['1', '2 7 3 , 1 5', '1 0 1 3 2 5']), ['V=0,022413969545']);
  assert.deepEqual(solve('ph', ['0 , 0 0 1']), ['pH=3', 'pOH=11']);
});

test('the formulas of biology', () => {
  assert.deepEqual(solve('pcr', ['1 0 0', '1 0 0', '1 0']), ['N=102400']);
  // 1 ng of a DNA with 1000 base pairs.
  assert.deepEqual(solve('dnaCopies', ['1', '1 0 0 0']), ['N=926483193,846']);
  assert.deepEqual(solve('dnaConc', ['0 , 5', '1 0']), ['c=250']);
  assert.deepEqual(solve('doubling', ['1 0 0', '8 0 0', '6']), ['t₂=2']);
  assert.deepEqual(solve('hardyWeinberg', ['0 , 0 4']), ['q=0,2', '2pq=0,32']);
});

test('a formula that cannot be calculated says why', () => {
  const zero = valueOf('0');
  const one = valueOf('1');
  assert.equal(core.solveFormula('ruleOfThree', [zero, one, one]).error, 'divisionByZero');
  assert.equal(core.solveFormula('abc', [zero, one, one]).error, 'divisionByZero');
});

test('in SCI a result is written without ×10⁰', () => {
  const [{ value }] = core.solveFormula('triangle', [valueOf('3'), valueOf('4')]).results;
  assert.equal(core.format(value, { numberFormat: 'sci' }), '6');
});

test('every formula and its tab have a name in every language', () => {
  for (const [code, texts] of Object.entries(ui.LANGUAGES)) {
    for (const formula of core.FORMULAS) {
      assert.ok(texts.formulas.names[formula.id], `${code}: ${formula.id}`);
      assert.ok(texts.formulas.tabs[formula.area], `${code}: ${formula.area}`);
    }
    assert.ok(texts.formulas.tabs.own, code);
  }
});

// "?" shows the purpose, the method and an example.
test('every formula has an explanation in every language', () => {
  for (const [code, texts] of Object.entries(ui.LANGUAGES)) {
    for (const formula of core.FORMULAS) {
      const explanation = texts.formulas.explanations[formula.id];
      assert.equal(explanation?.length, 3, `${code}: ${formula.id}`);
      assert.ok(explanation.every((sentences) => sentences.length > 0), `${code}: ${formula.id}`);
    }
  }
});

test('the variables of a formula of the user in the order of their first use', () => {
  assert.deepEqual(core.formulaVariables(['X', '×', 'A', '+', 'X']).variables, ['X', 'A']);
  // The memory M is not asked.
  assert.deepEqual(core.formulaVariables(['M', '+', 'X']).variables, ['X']);
  assert.equal(core.formulaVariables(['2', '+', '3']).error, 'noVariable');
  assert.equal(core.formulaVariables(['X', '+']).error, 'incomplete');
});
