/*
 * Geckulator - tests of exact fractions (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the fraction bar, exact calculation, and when a result is shown as a
 * fraction. Run with: node --test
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
  assert.equal(core.format(third, { showFractions: false }), '0,333333333333');
  assert.equal(core.format(third, { decimalMark: '.' }), '1⁄3');
  // More than 12 digits are not shown as a fraction.
  assert.equal(core.format(valueOf('1 ⁄ 9 9 9 9 9 9 9 9 9 9 9 9 9')), '1e-13');
  assert.equal(core.calculate(['1', '⁄', '0']).error, 'divisionByZero');
});

test('Ans and variables keep the fraction', () => {
  const third = valueOf('1 ⁄ 3');
  check([['Ans × 2', '2⁄3']], { ans: third });
  check([['A + 1 ⁄ 6', '1⁄2']], { variables: { A: third } });
});
