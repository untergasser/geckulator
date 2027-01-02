/*
 * Geckulator - tests of exact fractions (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the fraction bar, mixed numbers, exact calculation, and when a result is shown as
 * a fraction, as a mixed number or as a decimal number. Run with: node --test
 * Not here: the table of expected values (core.test.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { core } = load('js/core/');

// The value of an input whose units are separated by spaces.
function valueOf(input, context) {
  const answer = core.calculate(input.split(' '), context);
  assert.equal(answer.ok, true, `${input}: ${answer.error}`);
  return answer.value;
}

// Every case is [input, expected result].
function check(cases, context) {
  for (const [input, expected] of cases) {
    assert.equal(core.format(valueOf(input, context)), expected, input);
  }
}

test('the fraction bar binds stronger than × and ÷', () => {
  check([
    ['1 ⁄ 2 ÷ 3 ⁄ 4', '2⁄3'],
    ['2 ⁄ 3 × 3 ⁄ 4', '1⁄2'],
    ['2 ⁄ 3 ²', '2⁄9'],
    ['1 ⁄ 2 π', '1,57079632679'],
    ['1 ⁄ 3 ∠ 9 0', '0,333333333333i'],
  ]);
});

test('sums, signs, percent, counting and whole powers stay exact', () => {
  check([
    ['1 ⁄ 3 + 1 ⁄ 6', '1⁄2'],
    ['1 ⁄ 3 + 0 , 5', '5⁄6'],
    ['− 1 ⁄ 3', '-1⁄3'],
    ['2 + 1 ⁄ 3', '7⁄3'],
    ['abs( − 1 ⁄ 3 )', '1⁄3'],
    ['1 ⁄ 2 + 5 0 %', '3⁄4'],
    ['( 2 ⁄ 3 ) ^ 2', '4⁄9'],
    ['( 1 ⁄ 3 ) ^ − 2', '9'],
    ['1 ⁄ 3 × 3', '1'],
    ['5 ! ⁄ 1 0', '12'],
    // The decimal value follows the fraction, also where rounding would lose it.
    ['1 0 0 0 0 0 0 0 0 0 0 + 1 ⁄ 3 − 1 0 0 0 0 0 0 0 0 0 0', '1⁄3'],
  ]);
});

test('roots, logarithms and complex numbers give decimal numbers', () => {
  check([
    ['√( 1 ⁄ 4 )', '0,5'],
    ['ln( 1 ⁄ 2 )', '-0,69314718056'],
    ['1 ⁄ 3 + i', '0,333333333333+i'],
  ]);
});

test('without the fraction bar a result is a decimal number', () => {
  check([
    ['1 ÷ 3 × 3', '1'],
    ['1 ÷ 4', '0,25'],
    ['0 , 1 + 0 , 2 − 0 , 3', '0'],
  ]);
});

test('a fraction can be shown as a decimal number', () => {
  const third = valueOf('1 ⁄ 3');
  assert.equal(core.format(third, { form: 'decimal' }), '0,333333333333');
  assert.equal(core.format(third, { decimalMark: '.' }), '1⁄3');
  // More than 12 digits are not shown as a fraction.
  assert.equal(core.format(valueOf('1 ⁄ 9 9 9 9 9 9 9 9 9 9 9 9 9')), '1e-13');
  assert.equal(core.calculate(['1', '⁄', '0']).error, 'divisionByZero');
});

// The whole part and the fraction of a mixed number are joined by a space that does not break.
const mixed = (whole, fraction) => `${whole}\u00a0${fraction}`;

test('the key a/b twice types a mixed number', () => {
  check([
    ['2 ⁄ 1 ⁄ 3', mixed('2', '1⁄3')],
    ['1 ⁄ 2 ⁄ 3', mixed('1', '2⁄3')],
    ['− 2 ⁄ 1 ⁄ 3', mixed('-2', '1⁄3')],
    ['2 ⁄ 1 ⁄ 3 + 1 ⁄ 2', mixed('2', '5⁄6')],
    ['5 − 2 ⁄ 1 ⁄ 3', mixed('2', '2⁄3')],
    ['2 ⁄ 1 ⁄ 3 × 3', '7'],
    // The bar binds weaker than a power, also in the last part.
    ['2 ⁄ 1 ⁄ 3 ²', mixed('2', '1⁄9')],
    // Below 1 it is a plain fraction.
    ['0 ⁄ 1 ⁄ 3', '1⁄3'],
    ['− 0 ⁄ 1 ⁄ 3', '-1⁄3'],
  ]);
  assert.equal(core.calculate('1⁄2⁄3⁄4').error, 'syntax');
  assert.equal(core.calculate('2⁄1⁄0').error, 'divisionByZero');
});

test('only two typed whole numbers start a mixed number', () => {
  const one = valueOf('1');
  check([
    ['A ⁄ 2 ⁄ 3', '1⁄6'],
    ['( 1 ) ⁄ 2 ⁄ 3', '1⁄6'],
    ['1 , 5 ⁄ 2 ⁄ 3', '1⁄4'],
    ['2 ^ 2 ⁄ 1 ⁄ 3', '4⁄3'],
    ['2 ⁄ A ⁄ 3', '2⁄3'],
    ['A ⁄ 2 ⁄ 3 ⁄ 4', '1⁄24'],
  ], { variables: { A: one } });
});

test('a result is a mixed number if one was typed, and ⇄ shows the other forms', () => {
  // The result after pressing ⇄ "presses" times.
  const shown = (value, presses) =>
    core.format(value, { form: core.resultForm([value], presses) });
  const forms = (value) => [0, 1, 2, 3].map((presses) => shown(value, presses));
  const typedMixed = valueOf('2 ⁄ 1 ⁄ 3');
  const improper = valueOf('7 ⁄ 3');
  const third = valueOf('1 ⁄ 3');
  const decimal = '2,33333333333';
  assert.deepEqual(forms(typedMixed), [mixed('2', '1⁄3'), '7⁄3', decimal, mixed('2', '1⁄3')]);
  assert.deepEqual(forms(improper), ['7⁄3', mixed('2', '1⁄3'), decimal, '7⁄3']);
  // Below 1 and without a fraction there is nothing to switch to.
  assert.deepEqual(forms(third), ['1⁄3', '0,333333333333', '1⁄3', '0,333333333333']);
  assert.deepEqual(forms(valueOf('2 , 5')), ['2,5', '2,5', '2,5', '2,5']);
  // Results that are shown together change together.
  assert.equal(core.resultForm([third, improper], 1), 'mixed');
  assert.equal(core.format(third, { form: 'mixed' }), '1⁄3');
  assert.equal(core.resultForm([third, improper], 2), 'decimal');
  // Ans and variables keep the form.
  check([['Ans + 1', mixed('3', '1⁄3')]], { ans: typedMixed });
});

test('a sign before the second number starts no mixed number', () => {
  check([
    ['2 ⁄ + 1 ⁄ 3', '2⁄3'],
    ['5 × 2 ⁄ + 1 ⁄ 3', '10⁄3'],
    ['+ 2 ⁄ 1 ⁄ 3', mixed('2', '1⁄3')],
  ]);
});

test('0, 1 and −1 stay exact with any exponent', () => {
  check([
    ['( − 1 ) ^ 1 0 0 1 ⁄ 3', '-1⁄3'],
    ['1 ^ 1 0 0 0 × 1 ⁄ 3', '1⁄3'],
  ]);
});

test('⇄ with two results leaves out a form that would change nothing', () => {
  // 1 1⁄2 foot in metres and back: only the second result has a whole part.
  const { results } = core.solveFormula('foot', [valueOf('1 ⁄ 1 ⁄ 2')]);
  const values = results.map(({ value }) => value);
  const shown = (presses) => {
    const form = core.resultForm(values, presses);
    return values.map((value) => core.format(value, { form }));
  };
  assert.deepEqual(shown(0), ['1143⁄2500', mixed('4', '117⁄127')]);
  assert.deepEqual(shown(1), ['1143⁄2500', '625⁄127']);
  assert.deepEqual(shown(2), ['0,4572', '4,92125984252']);
  assert.deepEqual(shown(3), shown(0));
});

test('Ans and variables keep the fraction', () => {
  const third = valueOf('1 ⁄ 3');
  check([['Ans × 2', '2⁄3']], { ans: third });
  check([['A + 1 ⁄ 6', '1⁄2']], { variables: { A: third } });
});
