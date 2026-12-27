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

test('triangles from sides and angles, and surveying', () => {
  assert.deepEqual(solve('cosineRule', ['5', '8', '6 0']), ['a=7']);
  assert.deepEqual(solve('cosineRule', ['3', '4', '9 0']), ['a=5']);
  assert.deepEqual(solve('heron', ['3', '4', '5']), ['A=6']);
  assert.deepEqual(solve('heron', ['7', '8', '9']), ['A=26,83281573']);
  // There is no triangle with these sides.
  assert.deepEqual(solve('heron', ['1', '1', '3']), ['A=1,67705098312i']);
  assert.deepEqual(solve('stadiaHeight', ['1 0 0', '0', '1 , 5', '3 0']), ['h=64,9519052838']);
  assert.deepEqual(solve('stadiaDistance', ['1 0 0', '0', '1 , 5', '3 0']), ['distance=112,5']);
});

test('rectangular and polar coordinates follow the angle mode', () => {
  assert.deepEqual(solve('toPolar', ['3', '4']), ['r=5', 'φ=53,1301023542']);
  assert.deepEqual(solve('toPolar', ['− 1', '0']), ['r=1', 'φ=180']);
  assert.deepEqual(solve('toPolar', ['0', '− 2']), ['r=2', 'φ=-90']);
  assert.deepEqual(solve('toRect', ['1 0', '6 0']), ['x=5', 'y=8,66025403784']);
  assert.deepEqual(solve('toRect', ['2', '9 0']), ['x=0', 'y=2']);
  const inGon = core.solveFormula('toPolar', [valueOf('1'), valueOf('1')], 'GON');
  assert.equal(core.format(inGon.results[1].value), '50');
});

test('the normal distribution keeps its digits far from 0', () => {
  assert.deepEqual(solve('normal', ['0']), ['P=0,5', 'Q=0']);
  assert.deepEqual(solve('normal', ['1']), ['P=0,841344746069', 'Q=0,341344746069']);
  assert.deepEqual(solve('normal', ['− 1']), ['P=0,158655253931', 'Q=0,341344746069']);
  assert.deepEqual(solve('normal', ['1 , 9 6']), ['P=0,975002104852', 'Q=0,475002104852']);
  assert.deepEqual(solve('normal', ['− 3']), ['P=0,00134989803163', 'Q=0,498650101968']);
  // Values of mpmath: erfc(8/√2)/2, and for a tiny x the density 1/√(2π) times x.
  assert.deepEqual(solve('normal', ['− 8']), ['P=6,22096057427e-16', 'Q=0,5']);
  assert.deepEqual(solve('normal', ['− 2 0']), ['P=2,75362411861e-89', 'Q=0,5']);
  assert.deepEqual(solve('normal', ['1 E − 2 0']), ['P=0,5', 'Q=3,98942280401e-21']);
  assert.deepEqual(solve('normal', ['1 E 3 0 0']), ['P=1', 'Q=0,5']);
  assert.equal(core.solveFormula('normal', [valueOf('i')]).error, 'undefinedResult');
});

test('the formulas of physics', () => {
  assert.deepEqual(solve('speed', ['1 0 0', '8']), ['v=12,5']);
  assert.deepEqual(solve('fall', ['3']), ['h=44,129925', 'v=29,41995']);
  assert.deepEqual(solve('force', ['2', '3']), ['F=6']);
  assert.deepEqual(solve('kinetic', ['2', '3']), ['E=9']);
  assert.deepEqual(solve('ohm', ['1 0', '2']), ['voltage=20', 'P=40']);
  assert.deepEqual(solve('density', ['1 0 0', '4 0']), ['ρ=2,5']);
});

test('more formulas of mechanics', () => {
  assert.deepEqual(solve('drop', ['5', '2']), ['distance=29,6133']);
  assert.deepEqual(solve('drop', ['0', '3']), ['distance=44,129925']);
  assert.deepEqual(solve('centrifugal', ['1 0 0 0', '2 0', '5 0']), ['F=8000']);
  assert.deepEqual(solve('elastic', ['2 0 0', '0 , 1']), ['E=1']);
  assert.deepEqual(solve('pendulum', ['1']), ['T=2,00640929259']);
  assert.deepEqual(solve('spring', ['0 , 5', '2 0 0']), ['T=0,314159265359']);
  assert.deepEqual(solve('doppler', ['4 4 0', '3 4 0', '2 0', '0']), ['f=467,5']);
  assert.deepEqual(solve('doppler', ['4 4 0', '3 4 0', '0', '− 2 0']), ['f=465,882352941']);
  assert.deepEqual(solve('bernoulli', ['2', '1 0 0 0 0 0', '1 0 0 0', '5']), ['C=151,03325']);
  // A source as fast as the sound.
  const sonic = ['4 4 0', '3 4 0', '3 4 0', '0'].map(valueOf);
  assert.equal(core.solveFormula('doppler', sonic).error, 'divisionByZero');
});

test('more formulas of electricity', () => {
  assert.deepEqual(solve('resistance', ['0 , 0 1 7', '1 0 0', '1 , 5']), ['R=1,13333333333']);
  assert.deepEqual(solve('coulomb', ['1 E − 6', '2 E − 6', '0 , 1']), ['F=1,79751035723']);
  assert.deepEqual(solve('magneticForce', ['5', '0 , 2', '0 , 3', '3 0']), ['F=0,15']);
  const charged = ['1 2', '1 0 0 0', '1 E − 3', '1'];
  assert.deepEqual(solve('rcVoltage', charged), ['voltageT=4,41455329406']);
  assert.deepEqual(solve('gain', ['1', '1 0 0']), ['G=40']);
  assert.deepEqual(solve('gain', ['2', '1']), ['G=-6,02059991328']);
  const circuit = ['1 0 0', '5 0', '0 , 5', '1 0 E − 6'];
  assert.deepEqual(solve('impedanceSeries', circuit), ['Z=189,723995965']);
  assert.deepEqual(solve('impedanceParallel', circuit), ['Z=95,174201982']);
  assert.deepEqual(solve('resonance', ['0 , 1', '1 0 E − 6']), ['f=159,154943092']);
});

test('the formulas of chemistry', () => {
  assert.deepEqual(solve('amount', ['3 6 , 0 3', '1 8 , 0 1 5']), ['n=2']);
  assert.deepEqual(solve('weighOut', ['0 , 5', '2', '5 8 , 4 4']), ['m=58,44']);
  assert.deepEqual(solve('dilution', ['1 0', '1', '1 0 0']), ['V₁=10']);
  // 1 mol at 0 °C and 101325 Pa takes 22.4 litres.
  assert.deepEqual(solve('gas', ['1', '2 7 3 , 1 5', '1 0 1 3 2 5']), ['V=0,022413969545']);
  assert.deepEqual(solve('ph', ['0 , 0 0 1']), ['pH=3', 'pOH=11']);
  // The pressure of the same mole of gas in the volume that "gas" gives.
  const molarVolume = '0 , 0 2 2 4 1 3 9 6 9 5 4 5';
  assert.deepEqual(solve('gasPressure', ['1', '2 7 3 , 1 5', molarVolume]), ['p=101325']);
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

// The values go into the variables A to Y, and the display has two lines for results.
test('a formula has at most six variables and at most two results', () => {
  for (const formula of core.FORMULAS) {
    assert.ok(formula.variables.length <= core.VARIABLE_NAMES.length, formula.id);
    const symbols = Object.keys(formula.results ?? {});
    assert.ok(symbols.length <= 2, formula.id);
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
