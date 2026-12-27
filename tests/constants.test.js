/*
 * Geckulator - tests of the constants (js/core, js/ui/texts.js)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the values of the constants against each other, what can be saved of them, and
 * their names and descriptions in all languages. Run with: node --test
 * Not here: the choice on the page (tests/browser/run.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { core, ui } = load('js/core/', 'js/ui/texts.js');

const valueOf = (id) => core.CONSTANTS.find((constant) => constant.id === id).value;

// True if both numbers agree in the given count of digits.
function agree(first, second, digits) {
  return Math.abs(first - second) <= Math.abs(second) * 10 ** -digits;
}

test('constants that follow from others fit them', () => {
  const planck = valueOf('h');
  const light = valueOf('c');
  // [id, the same from other constants, digits that CODATA gives for both]
  const relations = [
    ['Z0', valueOf('mu0') * light, 11],
    ['re', valueOf('alpha') ** 2 * valueOf('a0'), 9],
    ['lamC', planck / (valueOf('me') * light), 11],
    ['lamCp', planck / (valueOf('mp') * light), 11],
    ['lamCn', planck / (valueOf('mn') * light), 11],
    ['gamp', (2 * valueOf('mup')) / valueOf('hbar'), 10],
    ['c1', 3.741771852e-16, 9],
    ['c2', 1.438776877e-2, 9],
    ['G0', 7.748091729e-5, 9],
    ['ke', 1 / (4 * Math.PI * valueOf('eps0')), 15],
    ['hbar', planck / (2 * Math.PI), 15],
  ];
  for (const [id, expected, digits] of relations) {
    assert.ok(agree(valueOf(id), expected, digits), `${id}: ${valueOf(id)} and ${expected}`);
  }
});

test('every constant can be typed, calculated and saved', () => {
  const ids = core.CONSTANTS.map((constant) => constant.id);
  assert.equal(new Set(ids).size, ids.length, 'every id once');
  for (const constant of core.CONSTANTS) {
    // The storage keeps units of at most 12 characters, see js/state/storage.js.
    assert.ok(constant.input.length <= 12, constant.input);
    const answer = core.calculate([constant.input]);
    assert.equal(answer.ok, true, constant.id);
    assert.deepEqual(answer.value, { re: constant.value, im: constant.im }, constant.id);
  }
});

test('every constant and its group have a name and a description in every language', () => {
  for (const [code, texts] of Object.entries(ui.LANGUAGES)) {
    for (const group of core.CONSTANT_GROUPS) {
      assert.ok(texts.constants.groups[group.id], `${code}: ${group.id}`);
    }
    for (const constant of core.CONSTANTS) {
      const names = texts.constants.names[constant.id];
      assert.equal(names?.length, 2, `${code}: ${constant.id}`);
      assert.ok(names.every((name) => name.length > 0), `${code}: ${constant.id}`);
      // The short name stands on the key.
      assert.ok(names[1].length <= 10, `${code}: ${constant.id} "${names[1]}"`);
      assert.ok(texts.constants.about[constant.id], `${code}: ${constant.id}`);
    }
    const known = core.CONSTANTS.map((constant) => constant.id);
    const unused = Object.keys(texts.constants.names).filter((id) => !known.includes(id));
    assert.deepEqual(unused, [], `${code}: names without a constant`);
  }
});
