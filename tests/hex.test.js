/*
 * Geckulator - tests of the number format HEX (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: typing numbers in base 16 and showing results in base 16. Run with: node --test
 * Not here: the keys and marks of the display (tests/browser/run.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { core } = load('js/core/');

const HEX_FORMAT = { numberFormat: 'hex' };

// The units that the keys of HEX type, e.g. "FF" as ["hF", "hF"].
const hexUnits = (digits) => [...digits].map((digit) => `h${digit}`);

function valueOf(units) {
  const answer = core.calculate(units);
  assert.equal(answer.ok, true, `${units.join(' ')}: ${answer.error}`);
  return answer.value;
}

test('typed digits of HEX are numbers in base 16', () => {
  assert.equal(core.format(valueOf(hexUnits('1F'))), '31');
  assert.equal(core.format(valueOf([...hexUnits('FF'), '+', ...hexUnits('1')]), HEX_FORMAT), '100');
  assert.equal(core.format(valueOf(['−', ...hexUnits('FF')]), HEX_FORMAT), '-FF');
  // Complex numbers have both parts in base 16.
  const complexNumber = [...hexUnits('A'), '+', ...hexUnits('B'), 'i'];
  assert.equal(core.format(valueOf(complexNumber), HEX_FORMAT), 'A+Bi');
});

test('HEX shows whole numbers only', () => {
  const half = valueOf(['7', '÷', '2']);
  assert.equal(core.format(half, HEX_FORMAT), null);
  assert.equal(core.hexProblem(half), 'hexInteger');
  const large = valueOf(['2', '^', '6', '0']);
  assert.equal(core.format(large, HEX_FORMAT), null);
  assert.equal(core.hexProblem(large), 'hexRange');
  // Rounding noise does not count: 0.1 × 30 is 3.
  assert.equal(core.format(valueOf(['0', ',', '1', '×', '3', '0']), HEX_FORMAT), '3');
});

test('a typed fraction is no whole number, however close it is', () => {
  const close = valueOf([...'255+1E-13']);
  assert.equal(core.hexProblem(close), 'hexInteger');
  assert.equal(core.factorsText(close), null);
});

test('decimal and hexadecimal digits do not mix', () => {
  assert.equal(core.calculate(['2', ...hexUnits('5')]).error, 'missingOperator');
  assert.equal(core.calculate(hexUnits('F'.repeat(14))).error, 'hexRange');
});
