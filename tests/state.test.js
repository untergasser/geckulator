/*
 * Geckulator - tests of the state (js/state)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: editing the input, the keys that take the value before them, the brackets of a
 * complex number, the keys "°′″" and ⇄, Ans after "=", variables, memory, history
 * with its angle mode, settings, the values of a formula, formulas of the user, exact
 * fractions and the marks of a value, and starting with defaults if the storage is broken or
 * blocked. Run with: node --test
 * Not here: the calculation (core.test.js) and the page (tests/browser/run.js).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { state } = load('js/state/');

const VARIABLES = ['A', 'B', 'C', 'D', 'X', 'Y'];

// A localStorage in memory.
function memoryStorage(content = {}) {
  const items = new Map(Object.entries(content));
  return {
    getItem(key) {
      if (items.has(key)) {
        return items.get(key);
      }
      return null;
    },
    setItem: (key, value) => items.set(key, String(value)),
  };
}

function newStore(storage = memoryStorage()) {
  return state.createStore({ storage, variableNames: VARIABLES });
}

// The input as text with "|" at the cursor.
function line(store) {
  const { units, cursor } = store.getState();
  return `${units.slice(0, cursor).join('')}|${units.slice(cursor).join('')}`;
}

// A store into which these units were typed.
function typed(units, store = newStore()) {
  for (const unit of units) {
    store.insert(unit);
  }
  return store;
}

// A store whose input line holds these units, as after an entry of the history was taken.
function loaded(units) {
  const store = newStore();
  store.loadInput(units);
  return store;
}

test('insert, delete and move the cursor', () => {
  const store = typed(['3', '0', 'sin(']);
  assert.equal(line(store), 'sin(30)|');
  store.moveCursor(-2);
  assert.equal(line(store), 'sin(3|0)');
  store.insert('1');
  assert.equal(line(store), 'sin(31|0)');
  store.deleteBackward();
  assert.equal(line(store), 'sin(3|0)');
  store.deleteForward();
  assert.equal(line(store), 'sin(3|)');
  store.moveCursor(-10);
  assert.equal(line(store), '|sin(3)');
  store.deleteBackward();
  assert.equal(line(store), '|sin(3)');
  store.moveCursor(1);
  store.deleteBackward();
  assert.equal(line(store), '|3)', 'a function name is deleted as a whole');
  store.setCursor(100);
  assert.equal(line(store), '3)|');
  store.clearInput();
  assert.equal(line(store), '|');
});

test('after "=" a digit starts anew and an operator goes on with Ans', () => {
  const evaluated = () => {
    const store = typed(['2', '+', '3']);
    store.acceptResult({ re: 5, im: 0 });
    return store;
  };
  let store = evaluated();
  assert.equal(store.getState().justEvaluated, true);
  store.insert('7');
  assert.equal(line(store), '7|');
  const goOn = [
    '+', '−', '×', '÷', '^', 'ˣ√', 'ₐlog', 'mod', 'gcd', 'lcm', 'rnd',
    '²', '!', '%', '∠', '°', 'deg',
  ];
  for (const unit of goOn) {
    store = evaluated();
    store.insert(unit);
    assert.equal(line(store), `Ans${unit}|`);
  }
  for (const unit of ['π', '(', 'Ans', 'A']) {
    store = evaluated();
    store.insert(unit);
    assert.equal(line(store), `${unit}|`);
  }
  // A function key goes on with the result too: its function goes around it.
  store = evaluated();
  store.insert('sin(');
  assert.equal(line(store), 'sin(Ans)|');
  store = evaluated();
  store.deleteBackward();
  assert.equal(line(store), '2+|', 'DEL edits the last input');
  store = evaluated();
  store.moveCursor(-1);
  store.insert('4');
  assert.equal(line(store), '2+4|3', 'the cursor keys edit the last input');
  store = evaluated();
  store.toggleSign();
  assert.equal(line(store), '−Ans|');
});

test('± changes the sign of the value left of the cursor', () => {
  const cases = [
    [[], '−|'],
    [['5'], '−5|'],
    [['1', ',', '5'], '−1,5|'],
    [['3', '+', '4'], '3+−4|'],
    [['3', '−', '4'], '3−−4|'],
    [['2', '×'], '2×−|'],
    [['π'], '−π|'],
    [['2', 'π'], '−2π|'],
    [['2', 'sin(', '3', ')'], '−2sin(3)|'],
    [['sin(', '3', ')'], '−sin(3)|'],
    [['2', '×', '(', '1', '+', '1', ')'], '2×−(1+1)|'],
    [['3', '²'], '−3²|'],
    [['1', 'E', '2'], '1E−2|'],
    [['A', 'ˣ√', '8'], 'Aˣ√−8|'],
    [['2', 'ₐlog', '8'], '2ₐlog−8|'],
    [['2', '°', '3', '0', '′'], '−2°30′|'],
    // A typed fraction and a mixed number change their sign as a whole.
    [['2', '⁄', '1', '⁄', '3'], '−2⁄1⁄3|'],
    [['5', '+', '2', '⁄', '1', '⁄', '3', '²'], '5+−2⁄1⁄3²|'],
    [['2', '⁄', '1', '⁄', '−', '3'], '−2⁄1⁄−3|'],
    [['1', '⁄', '3'], '−1⁄3|'],
    [['A', '⁄', '1', '⁄', '3'], '−A⁄1⁄3|'],
    [['1', ',', '5', '⁄', '1', '⁄', '3'], '−1,5⁄1⁄3|'],
    [['2', 'π', '⁄', '3'], '−2π⁄3|'],
    [['1', '⁄', '(', '2', '+', '3', ')'], '−1⁄(2+3)|'],
    [['6', '÷', '2', 'π', '⁄', '3'], '6÷2(−π⁄3)|'],
    // Of a polar number only the angle changes its sign.
    [['5', '∠', '1', '⁄', '2'], '5∠−1⁄2|'],
    // Behind ^ and ₐlog only the last number is a value of the line.
    [['2', '^', '2', '⁄', '1', '⁄', '3'], '2^2⁄1⁄−3|'],
    [['2', 'ₐlog', '2', '⁄', '1', '⁄', '3'], '2ₐlog2⁄1⁄−3|'],
  ];
  for (const [units, expected] of cases) {
    const store = loaded(units);
    store.toggleSign();
    assert.equal(line(store), expected, units.join(''));
    store.toggleSign();
    assert.equal(line(store), `${units.join('')}|`, `twice: ${units.join('')}`);
  }
  // A minus that stands before the denominator goes away there.
  const typedSign = loaded(['1', '⁄', '−', '2']);
  typedSign.toggleSign();
  assert.equal(line(typedSign), '1⁄2|');
});

test('a function key puts its function around the value left of the cursor', () => {
  const cases = [
    [['5', '√('], '√(5)|'],
    [['2', '+', '3', '√('], '2+√(3)|'],
    [['(', '2', '+', '3', ')', '√('], '√(2+3)|'],
    [['3', '0', 'cos(', 'sin('], 'sin(cos(30))|'],
    [['2', 'π', 'sin('], 'sin(2π)|'],
    [['5', '²', '√('], '√(5²)|'],
    [['3', '⏨^('], '⏨^(3)|'],
    // The sign belongs to the value, a minus between two values does not.
    [['−', '5', '√('], '√(−5)|'],
    [['2', '−', '5', '√('], '2−√(5)|'],
    [['2', '×', '−', '5', '√('], '2×√(−5)|'],
    // A typed fraction, a mixed number and a polar number are one value.
    [['1', '⁄', '2', 'sin('], 'sin(1⁄2)|'],
    [['2', '⁄', '1', '⁄', '3', '√('], '√(2⁄1⁄3)|'],
    [['2', '^', '1', '⁄', '2', '√('], '2^1⁄√(2)|'],
    [['5', '∠', '3', '0', 'abs('], 'abs(5∠30)|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  const signed = typed(['5']);
  signed.toggleSign();
  signed.insert('√(');
  assert.equal(line(signed), '√(−5)|', 'the sign of "±" belongs to the value');
  const middle = typed(['2', '+', '3']);
  middle.moveCursor(-2);
  middle.insert('sin(');
  assert.equal(line(middle), 'sin(2)|+3', 'the value left of the cursor');
});

test('every typed fraction counts as a whole, with its sign', () => {
  const cases = [
    [['π', '⁄', '2', 'sin('], 'sin(π⁄2)|'],
    [['1', ',', '5', '⁄', '2', '²'], '(1,5⁄2)²|'],
    [['1', '⁄', '2', 'π', '√('], '√(1⁄2π)|'],
    [['A', '⁄', '2', '⁄', '3', '²'], '(A⁄2⁄3)²|'],
    [['h6', '⁄', 'h2', '²'], '(h6⁄h2)²|'],
    // Behind ÷ only the last number is the value.
    [['π', '÷', '2', 'sin('], 'π÷sin(2)|'],
    // The 2 is the exponent of 3 and no numerator.
    [['3', '^', '2', '⁄', '1', '⁄', '3', 'sin('], '3^2⁄1⁄sin(3)|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  // "±" writes its minus sign before the fraction, the key "−" can write one behind the bar.
  const negative = typed(['3', '⁄', '4']);
  negative.toggleSign();
  negative.insert('sin(');
  assert.equal(line(negative), 'sin(−3⁄4)|');
  assert.equal(line(typed(['3', '⁄', '−', '4', 'sin('])), 'sin(3⁄−4)|');
});

test('behind a sign such as ÷ or ^ a key takes only the last factor', () => {
  const cases = [
    [['1', '÷', '2', 'π', '√('], '1÷2√(π)|'],
    [['1', '÷', '2', 'π', '²'], '1÷2π²|'],
    [['6', '÷', '2', '(', '1', '+', '2', ')', 'sin('], '6÷2sin(1+2)|'],
    [['6', '÷', '2', 'π', '⁄', '3', 'sin('], '6÷2sin(π⁄3)|'],
    // 2^5∠30 is (2^5)∠30.
    [['2', '^', '5', '∠', '3', '0', 'sin('], '2^5∠sin(30)|'],
    // Elsewhere 2π is one value.
    [['8', '×', '2', 'π', 'sin('], '8×sin(2π)|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  // "±" puts the factor into brackets, and takes them away again.
  const power = typed(['2', '^', '3', 'π']);
  power.toggleSign();
  assert.equal(line(power), '2^3(−π)|');
  power.toggleSign();
  assert.equal(line(power), '2^3π|');
  // So does a question: without them its a would grow together with the 2.
  const root = typed(['1', '÷', '2', 'π']);
  root.ask('ˣ√');
  typed(['3'], root);
  root.answerQuestion();
  assert.equal(line(root), '1÷2(3ˣ√π)|');
});

test('the keys 10ˣ, 2ˣ and eˣ give one value for the next key', () => {
  const cases = [
    [['3', '⏨^(', '²'], '(⏨^(3))²|'],
    [['3', '②^(', '!'], '(②^(3))!|'],
    [['2', '×', '2', 'ℯ^(', '⁻¹'], '2×(ℯ^(2))⁻¹|'],
    [['3', '⏨^(', '^', '2'], '(⏨^(3))^2|'],
    [['3', '⏨^(', '√('], '√(⏨^(3))|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  const root = typed(['8']);
  root.ask('ˣ√');
  typed(['3', '②^('], root);
  root.answerQuestion();
  assert.equal(line(root), '(②^(3))ˣ√8|');
});

test('the marks of %, °′″ and DRG stand for a fraction as a whole', () => {
  const cases = [
    [['1', '⁄', '2', '%'], '(1⁄2)%|'],
    [['2', '0', '0', '+', '2', '⁄', '1', '⁄', '3', '%'], '200+(2⁄1⁄3)%|'],
    [['2', '0', '0', '+', '1', '0', '%'], '200+10%|'],
    [['2', '⏨^(', '%'], '(⏨^(2))%|'],
    [['2', '+', '%'], '2+|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  // [units, after the key "°′″", after the key "DRG"]
  const angles = [
    [['1', '⁄', '2'], '(1⁄2)°|', '(1⁄2)deg|'],
    [['3', '⏨^('], '(⏨^(3))°|', '(⏨^(3))deg|'],
    [['6', '÷', '2', 'π', '⁄', '3'], '6÷2(π⁄3)°|', '6÷2(π⁄3)deg|'],
    // Behind a polar number the mark belongs to the angle.
    [['5', '∠', '3', '0'], '5∠30°|', '5∠30deg|'],
    [['2', '°', '3', '0'], '2°30′|', '2°30deg|'],
  ];
  for (const [units, minutes, degrees] of angles) {
    const sexagesimal = typed(units);
    sexagesimal.insertSexagesimal();
    assert.equal(line(sexagesimal), minutes, units.join(' '));
    const unit = typed(units);
    unit.insertAngleUnit();
    assert.equal(line(unit), degrees, units.join(' '));
  }
});

test('rand and a typed e are values like π', () => {
  const cases = [
    [['rand', '²'], 'rand²|'],
    [['2', '×', 'rand', '+', '4', 'i'], '2×(rand+4i)|'],
    [['−', 'rand', '^', '2'], '(−rand)^2|'],
    [['−', 'e', '^', '2'], '(−e)^2|'],
    [['2', '×', 'e', '+', '4', 'i'], '2×(e+4i)|'],
    // Between a number and digits the e is the sign of a power of ten.
    [['2', 'e', '3', '²'], '2e3²|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
});

test('absolute values typed with bars inside one another', () => {
  // The last bar of an expected line is the cursor.
  const cases = [
    [['|', '2', '−', '|', '3', 'sin('], '|2−|sin(3)|'],
    [['|', '2', '−', '|', '3', '|', '²'], '|2−(|3|)²|'],
    [['|', '2', '−', '|', '3', '−', '5', '|', '|', 'sin('], 'sin(|2−|3−5||)|'],
    [['−', '|', '3', '|', '^', '2'], '(−|3|)^2|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
});

test('without a value left of the cursor a function key does nothing', () => {
  for (const units of [[], ['2', '+'], ['('], ['2', '×', '(']]) {
    const store = typed(units);
    let changes = 0;
    store.subscribe(() => {
      changes += 1;
    });
    for (const unit of ['sin(', '√(']) {
      store.insert(unit);
      assert.equal(line(store), `${units.join('')}|`, `${units.join('')} and ${unit}`);
    }
    for (const unit of ['ˣ√', 'ₐlog', '^']) {
      store.ask(unit);
      assert.equal(line(store), `${units.join('')}|`, `${units.join('')} and ${unit}`);
      assert.equal(store.getState().question, null);
    }
    assert.equal(changes, 0, 'the subscribers hear nothing');
  }
});

test('a complex number gets brackets when its i is typed', () => {
  const cases = [
    [['3', '+', '4', 'i'], '(3+4i)|'],
    [['3', '−', 'i'], '(3−i)|'],
    [['−', '3', '+', '4', 'i'], '(−3+4i)|'],
    [['1', '⁄', '2', '+', '4', 'i'], '(1⁄2+4i)|'],
    [['2', 'E', '3', '+', '4', 'i'], '(2E3+4i)|'],
    [['A', '+', 'B', 'i'], '(A+Bi)|'],
    // The two parts stay together, whatever stands before them.
    [['2', '×', '3', '+', '4', 'i'], '2×(3+4i)|'],
    [['5', '−', '3', '+', '4', 'i'], '5−(3+4i)|'],
    // None without a real part, in brackets of the user and behind another value.
    [['4', 'i'], '4i|'],
    [['−', 'i'], '−i|'],
    [['2', 'E', '+', '4', 'i'], '2E+4i|'],
    [['(', '3', '+', '4', 'i'], '(3+4i|'],
    [['2', 'π', '+', '4', 'i'], '2π+4i|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  // What follows takes the whole number.
  assert.equal(line(typed(['3', '+', '4', 'i', '²'])), '(3+4i)²|');
  assert.equal(line(typed(['3', '+', '4', 'i', 'abs('])), 'abs(3+4i)|');
  // After "=" the result is the real part.
  const evaluated = typed(['5']);
  evaluated.acceptResult({ re: 5, im: 0 });
  typed(['+', '4', 'i'], evaluated);
  assert.equal(line(evaluated), '(Ans+4i)|');
});

test('the brackets of a complex number take a fraction and a polar number as a whole', () => {
  const cases = [
    [['π', '⁄', '2', '+', '4', 'i'], '(π⁄2+4i)|'],
    [['5', '∠', '3', '0', '+', '4', 'i'], '(5∠30+4i)|'],
    [['2', '×', '5', '∠', '3', '0', '+', '4', 'i'], '2×(5∠30+4i)|'],
    // None where the second value must be real.
    [['7', 'mod', '3', '+', '4', 'i'], '7mod3+4i|'],
    [['5', 'nCr', '2', '+', '4', 'i'], '5nCr2+4i|'],
    [['2', ',', '5', 'rnd', '1', '+', '4', 'i'], '2,5rnd1+4i|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
});

test('the keys of the root, the logarithm and the power take x and ask for a', () => {
  const store = typed(['1', '+', '8']);
  store.ask('ₐlog');
  const question = { unit: 'ₐlog', before: ['1', '+'], value: ['8'], after: [] };
  assert.deepEqual(store.getState().question, question);
  assert.equal(line(store), '|', 'the input holds what is typed for a');
  assert.deepEqual(state.input.withAnswer(question, []).units, ['1', '+', 'ₐlog', '8']);
  typed(['2'], store);
  assert.equal(line(store), '2|');
  assert.deepEqual(state.input.withAnswer(question, ['2']), {
    units: ['1', '+', '2', 'ₐlog', '8'], start: 2, sign: 3, cursor: 5,
  });
  // A question inside a question does nothing.
  store.ask('ˣ√');
  store.ask('^');
  assert.equal(store.getState().question.unit, 'ₐlog');
  assert.equal(line(store), '2|');
  store.answerQuestion();
  assert.equal(store.getState().question, null);
  assert.equal(line(store), '1+2ₐlog8|', 'typing goes on behind x');
  // The power: the value before the key is x too, and a, the base, is asked for.
  const power = typed(['3', '×', '1', '0']);
  power.ask('^');
  const asked = { unit: '^', before: ['3', '×'], value: ['1', '0'], after: [] };
  assert.deepEqual(power.getState().question, asked);
  assert.deepEqual(state.input.withAnswer(asked, []).units, ['3', '×', '^', '1', '0']);
  typed(['2'], power);
  power.answerQuestion();
  assert.equal(line(power), '3×2^10|');
  // More than one number, name or bracket gets brackets, on both sides of the sign.
  const sums = typed(['1', '⁄', '2']);
  sums.ask('ₐlog');
  typed(['1', '+', '1'], sums);
  sums.answerQuestion();
  assert.equal(line(sums), '(1+1)ₐlog(1⁄2)|');
  // A sign belongs to its value: x keeps it, a gets brackets with it.
  const signed = typed(['−', '8']);
  signed.ask('ˣ√');
  typed(['3'], signed);
  signed.answerQuestion();
  assert.equal(line(signed), '3ˣ√−8|');
  const negative = typed(['−', '3']);
  negative.ask('^');
  typed(['−', '2'], negative);
  negative.answerQuestion();
  assert.equal(line(negative), '(−2)^−3|');
  // A function key works on what is typed for a.
  const root = typed(['8']);
  root.ask('ₐlog');
  typed(['4', '√('], root);
  root.answerQuestion();
  assert.equal(line(root), '√(4)ₐlog8|');
  // Without a typed value "=" does nothing, and DEL takes the question back.
  const empty = typed(['2', '×', '8']);
  empty.ask('ˣ√');
  empty.answerQuestion();
  assert.equal(empty.getState().question.unit, 'ˣ√');
  empty.deleteBackward();
  assert.equal(empty.getState().question, null);
  assert.equal(line(empty), '2×8|');
  // After "=" x is the result.
  const evaluated = typed(['8']);
  evaluated.acceptResult({ re: 8, im: 0 });
  evaluated.ask('ₐlog');
  typed(['2'], evaluated);
  evaluated.answerQuestion();
  assert.equal(line(evaluated), '2ₐlogAns|');
  // AC and an entry of the history end the question.
  const cleared = typed(['8']);
  cleared.ask('^');
  cleared.clearInput();
  assert.equal(cleared.getState().question, null);
  assert.equal(line(cleared), '|');
  const loaded = typed(['8']);
  loaded.ask('ₐlog');
  loaded.loadInput(['7']);
  assert.equal(loaded.getState().question, null);
  assert.equal(line(loaded), '7|');
});

test('what stands behind the cursor does not join the x of a question', () => {
  // The units, the cursor in them, the sign of the key, and the line after a = 2.
  const cases = [
    [['8', '²'], 1, 'ₐlog', '(2ₐlog8)|²'],
    [['3', '²'], 1, '^', '(2^3)|²'],
    [['3', '%'], 1, '^', '(2^3)|%'],
    [['8', '^', '2'], 1, 'ˣ√', '(2ˣ√8)|^2'],
    [['8', '5'], 1, 'ₐlog', '(2ₐlog8)|5'],
    [['5', '+', '8', '!'], 3, 'ₐlog', '5+(2ₐlog8)|!'],
    // A factor and the other signs do not join it: no brackets.
    [['8', 'π'], 1, 'ₐlog', '2ₐlog8|π'],
    [['8', '⁄', '2'], 1, 'ₐlog', '2ₐlog8|⁄2'],
    [['(', '8', ')'], 2, 'ₐlog', '(2ₐlog8|)'],
  ];
  for (const [units, cursor, sign, expected] of cases) {
    const store = typed(units);
    store.setCursor(cursor);
    const before = line(store);
    store.ask(sign);
    typed(['2'], store);
    store.answerQuestion();
    assert.equal(line(store), expected, units.join(' '));
    // DEL takes the empty question back and leaves no brackets.
    const empty = typed(units);
    empty.setCursor(cursor);
    empty.ask(sign);
    empty.deleteBackward();
    assert.equal(line(empty), before, units.join(' '));
  }
});

test('behind mod a polar number counts as a whole, behind ^ only its angle', () => {
  const cases = [
    [['7', 'mod', '5', '∠', '3', '0', 'abs('], '7modabs(5∠30)|'],
    [['7', 'gcd', '5', '∠', '3', '0', 'abs('], '7gcdabs(5∠30)|'],
    [['2', '^', '5', '∠', '3', '0', 'sin('], '2^5∠sin(30)|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
});

test('a sign belongs to its value: the marks of x², x³, 1/x and n! and a typed "^"', () => {
  const cases = [
    [['5', '²'], '5²|'],
    [['−', '2', '²'], '(−2)²|'],
    [['0', '−', '2', '²'], '0−2²|'],
    [['2', '×', '−', '3', '³'], '2×(−3)³|'],
    [['−', '4', '⁻¹'], '(−4)⁻¹|'],
    [['−', '5', '!'], '(−5)!|'],
    // The value is the same as for the function keys: 2π, a fraction, a complex number.
    [['2', 'π', '²'], '(2π)²|'],
    [['2', '⁄', '3', '²'], '(2⁄3)²|'],
    [['3', '+', '4', 'i', '²'], '(3+4i)²|'],
    [['(', '2', '+', '3', ')', '²'], '(2+3)²|'],
    [['5', '²', '²'], '5²²|'],
    // Without a value the key does nothing.
    [['²'], '|'],
    [['2', '+', '!'], '2+|'],
    // "^" of the computer keyboard is written as typed; only a sign takes its value along.
    [['2', '^', '1', '0'], '2^10|'],
    [['−', '2', '^', '2'], '(−2)^2|'],
    [['2', '^', '−', '3'], '2^−3|'],
    [['2', '×', '−', '3', '^', '2'], '2×(−3)^2|'],
    [['−', '2', 'π', '^', '2'], '−2π^2|'],
    [['2', '^', '3', '^', '2'], '2^3^2|'],
  ];
  for (const [units, expected] of cases) {
    assert.equal(line(typed(units)), expected, units.join(' '));
  }
  const signed = typed(['2']);
  signed.toggleSign();
  signed.insert('²');
  assert.equal(line(signed), '(−2)²|', 'the sign of "±" belongs to the value');
  // "±" after the mark changes the sign of all of it: −3² is −(3²).
  const squared = typed(['3', '²']);
  squared.toggleSign();
  assert.equal(line(squared), '−3²|');
});

test('the input has a maximum length', () => {
  const store = typed(Array(200).fill('1'));
  assert.equal(store.getState().units.length, state.MAX_UNITS);
});

test('without room for its brackets a key changes nothing and says so', () => {
  // A full line but for "room" units; it ends with the given ones.
  const filled = (room, end) => {
    const start = Array(state.MAX_UNITS - room - end.length).fill('1');
    return loaded([...start, ...end]);
  };
  // [units at the end, the key, how many units it adds]
  const cases = [
    [['×', '3', '+', '4'], (store) => store.insert('i'), 3],
    [['×', '−', '7'], (store) => store.insert('^'), 3],
    [['+', '1', '⁄', '2'], (store) => store.insert('%'), 3],
    [['+', '1', '⁄', '2'], (store) => store.insertAngleUnit(), 3],
    [['+', '7'], (store) => store.ask('^'), 2],
  ];
  for (const [end, press, added] of cases) {
    const fits = filled(added, end);
    press(fits);
    assert.equal(fits.getState().error, null, `${end.join('')} has room`);
    const full = filled(added - 1, end);
    const before = line(full);
    press(full);
    assert.equal(line(full), before, `${end.join('')} stays`);
    assert.deepEqual(full.getState().error, { code: 'tooLong' });
    assert.equal(full.getState().question, null);
  }
  // "±" behind an exponent only changes its sign: that needs no room.
  const exponent = filled(0, ['+', '2', 'E', '+', '5']);
  exponent.toggleSign();
  assert.equal(exponent.getState().error, null);
  assert.equal(line(exponent).endsWith('+2E−5|'), true);
});

test('± with the cursor directly behind the E leaves the cursor there', () => {
  const store = loaded(['2', 'E', '−', '5']);
  store.setCursor(2);
  store.toggleSign();
  assert.equal(line(store), '2E|5');
});

test('"=" sets Ans and the history, the next change clears errors', () => {
  const store = typed(['1', '+', '1']);
  store.showError({ code: 'syntax' });
  assert.deepEqual(store.getState().error, { code: 'syntax' });
  store.insert('0');
  assert.equal(store.getState().error, null);
  store.acceptResult({ re: 11, im: 0 });
  store.acceptResult({ re: 11, im: 0 });
  const { ans, history } = store.getState();
  assert.deepEqual(ans, { re: 11, im: 0 });
  assert.equal(history.length, 1, 'the same "=" twice is one entry');
  const expected = { units: ['1', '+', '1', '0'], value: { re: 11, im: 0 }, angleMode: 'DEG' };
  assert.deepEqual(history[0], expected);
});

test('the key "°′″" writes the marks in turn, and changes the mark before it', () => {
  const store = typed(['2']);
  store.insertSexagesimal();
  typed(['3', '0'], store);
  store.insertSexagesimal();
  typed(['1', '5', ',', '5'], store);
  store.insertSexagesimal();
  assert.equal(line(store), '2°30′15,5″|');
  // A new number starts with ° again.
  typed(['+', '4'], store);
  store.insertSexagesimal();
  assert.equal(line(store), '2°30′15,5″+4°|');
  // Directly behind a mark the key changes it: 30 and the key twice are 30 minutes.
  const minutes = typed(['3', '0']);
  minutes.insertSexagesimal();
  minutes.insertSexagesimal();
  assert.equal(line(minutes), '30′|');
  minutes.insertSexagesimal();
  minutes.insertSexagesimal();
  assert.equal(line(minutes), '30°|');
  // After "=" it goes on with Ans, to show the result in degrees, minutes and seconds.
  const evaluated = typed(['2', ',', '5']);
  evaluated.acceptResult({ re: 2.5, im: 0 });
  evaluated.insertSexagesimal();
  assert.equal(line(evaluated), 'Ans°|');
  // A full input stays as it is and says so.
  const full = typed(Array(state.MAX_UNITS).fill('1'));
  full.insertSexagesimal();
  assert.equal(full.getState().units.length, state.MAX_UNITS);
  assert.deepEqual(full.getState().error, { code: 'tooLong' });
});

test('the key "DRG" writes deg, rad and gon in turn', () => {
  const store = loaded(['sin(', '3', '0']);
  store.insertAngleUnit();
  assert.equal(line(store), 'sin(30deg|');
  store.insertAngleUnit();
  assert.equal(line(store), 'sin(30rad|');
  store.insertAngleUnit();
  assert.equal(line(store), 'sin(30gon|');
  store.insertAngleUnit();
  assert.equal(line(store), 'sin(30deg|');
  // After "=" it goes on with Ans.
  const evaluated = typed(['9', '0']);
  evaluated.acceptResult({ re: 90, im: 0 });
  evaluated.insertAngleUnit();
  assert.equal(line(evaluated), 'Ansdeg|');
  // A full input stays as it is and says so.
  const full = typed(Array(state.MAX_UNITS).fill('1'));
  full.insertAngleUnit();
  assert.equal(full.getState().units.length, state.MAX_UNITS);
  assert.deepEqual(full.getState().error, { code: 'tooLong' });
});

test('the keys of ENG, the prime factors and the count of calculations', () => {
  const store = typed(['1', '2', '3']);
  store.shiftEng(1);
  store.shiftEng(1);
  assert.equal(store.getState().engShift, 2);
  // Not further than four steps to each side.
  for (let press = 0; press < 10; press += 1) {
    store.shiftEng(-1);
  }
  assert.equal(store.getState().engShift, -4);
  store.toggleFactors();
  assert.equal(store.getState().showFactors, true);
  // The key ⇄ shows a form of the number again.
  store.nextForm();
  assert.equal(store.getState().showFactors, false);
  store.toggleFactors();
  // Both end when the input changes.
  store.insert('4');
  assert.equal(store.getState().engShift, 0);
  assert.equal(store.getState().showFactors, false);
  // Every calculation that is taken over counts, so that it gets new random numbers.
  assert.equal(store.getState().calculations, 0);
  store.acceptResult({ re: 1234, im: 0 });
  store.acceptResult({ re: 1234, im: 0 });
  assert.equal(store.getState().calculations, 2);
});

test('a constant and the results of a formula are shown without ENG shift and factors', () => {
  const store = state.createStore({
    storage: memoryStorage(), variableNames: VARIABLES, constantIds: ['c'],
  });
  const shift = () => {
    store.shiftEng(1);
    store.toggleFactors();
  };
  const shown = () => [store.getState().engShift, store.getState().showFactors];
  typed(['1', '2'], store);
  shift();
  store.insertConstant('c', 'const:c');
  assert.deepEqual(shown(), [0, false]);
  store.startFormula('circle', 1);
  typed(['3', '6', '0'], store);
  shift();
  store.finishFormula({ re: 360, im: 0 }, [{ symbol: 'A', value: { re: 2, im: 0 } }]);
  assert.deepEqual(shown(), [0, false]);
});

test('a stored value is taken over like "=": the next rand is a new number', () => {
  const store = newStore();
  store.setVariable('A', { re: 1, im: 0 });
  store.setMemory({ re: 1, im: 0 });
  assert.equal(store.getState().calculations, 2);
  // MC takes no value over.
  store.clearMemory();
  assert.equal(store.getState().calculations, 2);
});

test('the places behind the comma are a setting that is kept', () => {
  const storage = memoryStorage();
  const store = newStore(storage);
  assert.equal(store.getState().settings.decimals, 'auto');
  store.setSetting('decimals', 2);
  assert.equal(newStore(storage).getState().settings.decimals, 2);
  // Only "auto" and 0 to 9 are allowed.
  store.setSetting('decimals', 10);
  store.setSetting('decimals', '2');
  assert.equal(store.getState().settings.decimals, 2);
  store.resetSettings();
  assert.equal(store.getState().settings.decimals, 'auto');
});

test('⇄ counts its presses until the input changes', () => {
  const store = typed(['7', '⁄', '3']);
  assert.equal(store.getState().formPresses, 0);
  store.nextForm();
  store.nextForm();
  assert.equal(store.getState().formPresses, 2);
  store.insert('1');
  assert.equal(store.getState().formPresses, 0);
  store.nextForm();
  store.acceptResult({ re: 7 / 31, im: 0 });
  assert.equal(store.getState().formPresses, 1, '"=" keeps the form of the preview');
  store.clearInput();
  assert.equal(store.getState().formPresses, 0);
});

test('a history entry keeps the angle mode of its calculation', () => {
  const storage = memoryStorage();
  const store = typed(['3', '0', 'sin('], newStore(storage));
  store.acceptResult({ re: 0.5, im: 0 });
  store.setSetting('angleMode', 'GON');
  store.acceptResult({ re: 0.45, im: 0 });
  const modes = (history) => history.map((entry) => entry.angleMode);
  assert.deepEqual(modes(store.getState().history), ['GON', 'DEG']);
  assert.deepEqual(modes(newStore(storage).getState().history), ['GON', 'DEG']);
  // An entry of an older version has no angle mode, and an unknown one is dropped.
  const one = { units: ['1'], value: { re: 1, im: 0 } };
  const content = JSON.stringify({ history: [one, { ...one, angleMode: 'GRAD' }] });
  const loaded = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(loaded.history, [one, one]);
});

test('the store keeps what Ans was: before "=" for the display, and in the history', () => {
  const storage = memoryStorage();
  const store = typed(['2', '+', '3'], newStore(storage));
  assert.equal(store.getState().ansBefore, null);
  store.acceptResult({ re: 5, im: 0 });
  // The line 2+3 was calculated while Ans was 0.
  assert.equal(store.getState().ansBefore.re, 0);
  // A new line means the new Ans.
  store.insert('×');
  assert.equal(line(store), 'Ans×|');
  assert.equal(store.getState().ansBefore, null);
  store.insert('2');
  store.acceptResult({ re: 10, im: 0 });
  assert.equal(store.getState().ansBefore.re, 5);
  assert.equal(store.getState().ans.re, 10);
  // An entry that uses Ans keeps its value, another one has none.
  const answers = (history) => history.map((entry) => entry.ans && entry.ans.re);
  assert.deepEqual(answers(store.getState().history), [5, undefined]);
  assert.deepEqual(answers(newStore(storage).getState().history), [5, undefined]);
  // An error makes the line an input again, and so does a constant.
  store.showError({ code: 'syntax' });
  assert.equal(store.getState().ansBefore, null);
  const withConstant = state.createStore({
    storage: memoryStorage(),
    variableNames: VARIABLES,
    constantIds: ['c'],
  });
  typed(['2'], withConstant).acceptResult({ re: 2, im: 0 });
  assert.equal(withConstant.getState().ansBefore.re, 0);
  withConstant.insertConstant('c', 'const:c');
  assert.equal(withConstant.getState().ansBefore, null);
  // A broken value of Ans in a stored entry is dropped, the entry stays.
  const entry = { units: ['Ans', '²'], value: { re: 4, im: 0 } };
  const content = JSON.stringify({ history: [{ ...entry, ans: { re: 'two' } }] });
  const loaded = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(loaded.history, [entry]);
});

test('the angle mode has three values', () => {
  const store = newStore();
  const seen = [];
  for (let press = 0; press < 3; press += 1) {
    store.toggleSetting('angleMode');
    seen.push(store.getState().settings.angleMode);
  }
  assert.deepEqual(seen, ['RAD', 'GON', 'DEG']);
});

test('history: newest first, limited, deletable', () => {
  const store = newStore();
  for (let number = 0; number < 60; number += 1) {
    store.clearInput();
    store.insert(String(number % 10));
    store.acceptResult({ re: number, im: 0 });
  }
  assert.equal(store.getState().history.length, state.MAX_HISTORY);
  assert.equal(store.getState().history[0].value.re, 59);
  store.deleteHistoryEntry(0);
  assert.equal(store.getState().history[0].value.re, 58);
  store.loadInput(store.getState().history[1].units);
  assert.equal(line(store), '7|');
  store.clearHistory();
  assert.deepEqual(store.getState().history, []);
});

test('variables, memory and settings are kept after a reload', () => {
  const storage = memoryStorage();
  const store = newStore(storage);
  store.setVariable('A', { re: 1, im: 2 });
  store.setVariable('B', { re: 3, im: 0 });
  store.setVariable('i', { re: 3, im: 0 });
  store.setVariable('e', { re: 3, im: 0 });
  store.setMemory({ re: 4, im: 0 });
  store.toggleSetting('angleMode');
  store.toggleSetting('numberFormat');
  store.toggleSetting('complexFormat');
  store.setSetting('angleMode', 'GRAD');
  store.insert('9');
  store.acceptResult({ re: 9, im: 0 });

  const reloaded = newStore(storage).getState();
  assert.deepEqual(reloaded.variables, { A: { re: 1, im: 2 }, B: { re: 3, im: 0 } });
  assert.deepEqual(reloaded.memory, { re: 4, im: 0 });
  assert.deepEqual(reloaded.ans, { re: 9, im: 0 });
  assert.equal(reloaded.history.length, 1);
  assert.deepEqual(reloaded.settings, {
    angleMode: 'RAD',
    numberFormat: 'sci',
    complexFormat: 'polar',
    decimals: 'auto',
    language: 'auto',
  });
  assert.deepEqual(reloaded.units, [], 'the input is not kept');

  const changed = newStore(storage);
  changed.clearMemory();
  assert.deepEqual(newStore(storage).getState().variables,
    { A: { re: 1, im: 2 }, B: { re: 3, im: 0 } });
  assert.deepEqual(newStore(storage).getState().memory, { re: 0, im: 0, exact: '0' });
  changed.clearVariables();
  assert.deepEqual(newStore(storage).getState().variables, {});
});

test('number formats cycle normal, sci, eng, hex', () => {
  const store = newStore();
  const seen = [];
  for (let step = 0; step < 5; step += 1) {
    seen.push(store.getState().settings.numberFormat);
    store.toggleSetting('numberFormat');
  }
  assert.deepEqual(seen, ['normal', 'sci', 'eng', 'hex', 'normal']);
});

test('subscribers hear about every change', () => {
  const store = newStore();
  let calls = 0;
  store.subscribe(() => {
    calls += 1;
  });
  store.insert('1');
  store.setSetting('angleMode', 'RAD');
  store.showError({ code: 'syntax' });
  assert.equal(calls, 3);
});

test('a formula asks for one value after the other', () => {
  const store = newStore();
  store.startFormula('pq', 2);
  typed(['−', '3'], store);
  store.confirmValue({ re: -3, im: 0 });
  assert.equal(store.getState().formula.index, 1);
  assert.equal(line(store), '|');
  store.insert('2');
  store.previousVariable();
  assert.equal(line(store), '−3|', 'back to the value typed before');
  store.confirmValue({ re: -3, im: 0 });
  assert.equal(line(store), '2|', 'what was typed is still there');
  store.finishFormula({ re: 2, im: 0 }, [{ symbol: 'x₁', value: { re: 2, im: 0 } }]);
  const finished = store.getState();
  assert.deepEqual(finished.formula.values, [{ re: -3, im: 0 }, { re: 2, im: 0 }]);
  assert.deepEqual(finished.ans, { re: 2, im: 0 });
  assert.deepEqual(finished.history, [], 'formulas do not go into the history');
  store.insert('7');
  assert.equal(store.getState().formula.results, null, 'a digit starts the formula again');
  assert.equal(store.getState().formula.index, 0);
  assert.equal(line(store), '7|');
  store.endFormula();
  assert.equal(store.getState().formula, null);
});

test('after an error under the results of a formula an operator goes on with Ans', () => {
  const store = newStore();
  store.startFormula('circle', 1);
  store.finishFormula({ re: 1, im: 0 }, [{ symbol: 'A', value: { re: 3, im: 0 } }]);
  store.showError({ code: 'tooLarge' });
  store.insert('+');
  assert.equal(line(store), 'Ans+|');
});

test('formulas of the user are saved, the one used last first', () => {
  const storage = memoryStorage();
  const store = newStore(storage);
  store.saveFormula(['X', '²']);
  store.saveFormula(['A', '+', '1']);
  // The same formula again is not saved twice, it moves to the top.
  store.saveFormula(['X', '²']);
  assert.deepEqual(store.getState().formulas, [{ units: ['X', '²'] }, { units: ['A', '+', '1'] }]);
  assert.deepEqual(newStore(storage).getState().formulas, store.getState().formulas);
  store.deleteFormula(0);
  assert.deepEqual(newStore(storage).getState().formulas, [{ units: ['A', '+', '1'] }]);
  for (let number = 0; number < 40; number += 1) {
    store.saveFormula(['X', '+', String(number)]);
  }
  assert.equal(store.getState().formulas.length, state.MAX_OWN_FORMULAS);
});

test('exact fractions are kept after a reload, broken ones are dropped', () => {
  const storage = memoryStorage();
  const store = typed(['1', '⁄', '3'], newStore(storage));
  const third = { re: 1 / 3, im: 0, exact: '1/3', fraction: true };
  store.setVariable('A', third);
  store.acceptResult(third);
  const reloaded = newStore(storage).getState();
  assert.deepEqual(reloaded.variables.A, third);
  assert.deepEqual(reloaded.ans, third);
  assert.deepEqual(reloaded.history[0].value, third);
  const content = JSON.stringify({
    variables: { A: { re: 1, im: 0, exact: '1/0', fraction: true } },
  });
  const broken = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(broken.variables.A, { re: 1, im: 0 });
});

test('a stored fraction counts only if it is the same number as the decimal value', () => {
  const content = JSON.stringify({
    ans: { re: 5, im: 0, exact: '1/3', fraction: true },
    memory: { re: 1, im: 2, exact: '1' },
    // The core would write 3/2.
    variables: { A: { re: 1.5, im: 0, exact: '6/4', fraction: true } },
  });
  const loadedState = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(loadedState.ans, { re: 5, im: 0 });
  assert.deepEqual(loadedState.memory, { re: 1, im: 2 });
  assert.deepEqual(loadedState.variables.A, { re: 1.5, im: 0 });
});

test('a stored 0 of version 1.0.0 is the exact 0 of the start', () => {
  const content = JSON.stringify({ ans: { re: 0, im: 0 }, memory: { re: 0, im: 0 } });
  const loadedState = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(loadedState.ans, { re: 0, im: 0, exact: '0' });
  assert.deepEqual(loadedState.memory, { re: 0, im: 0, exact: '0' });
});

test('the marks of a mixed number and of degrees are kept after a reload', () => {
  const storage = memoryStorage();
  const store = newStore(storage);
  const mixed = { re: 7 / 3, im: 0, exact: '7/3', fraction: true, mixed: true };
  const angle = { re: 2.5, im: 0, exact: '5/2', sexagesimal: true };
  store.setVariable('A', mixed);
  store.setMemory(angle);
  const reloaded = newStore(storage).getState();
  assert.deepEqual(reloaded.variables.A, mixed);
  assert.deepEqual(reloaded.memory, angle);
  // Only a fraction can be a mixed number, and a mark is true or missing.
  const content = JSON.stringify({
    variables: { A: { re: 1, im: 0, exact: '1', mixed: true, sexagesimal: 'yes' } },
  });
  const broken = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(broken.variables.A, { re: 1, im: 0, exact: '1' });
});

const DEFAULTS = {
  units: [],
  cursor: 0,
  justEvaluated: false,
  formPresses: 0,
  engShift: 0,
  showFactors: false,
  calculations: 0,
  ansBefore: null,
  formula: null,
  draftingFormula: false,
  question: null,
  error: null,
  ans: { re: 0, im: 0, exact: '0' },
  memory: { re: 0, im: 0, exact: '0' },
  variables: {},
  history: [],
  settings: {
    angleMode: 'DEG',
    numberFormat: 'normal',
    complexFormat: 'rect',
    decimals: 'auto',
    language: 'auto',
  },
  recentConstants: [],
  formulas: [],
};

test('broken stored content gives the defaults', () => {
  const contents = [
    'not json{',
    'null',
    '42',
    '"text"',
    '[]',
    JSON.stringify({ variables: 'x', history: {}, settings: 5, ans: 'x', memory: [] }),
    JSON.stringify({ variables: { A: { re: 'x', im: 0 }, i: { re: 1, im: 0 } } }),
    JSON.stringify({ history: [null, 5, { units: 'x' }, { units: [5], value: { re: 1, im: 0 } }] }),
    JSON.stringify({ history: [{ units: ['1'], value: { re: null, im: 0 } }] }),
    JSON.stringify({ settings: { angleMode: 'toString', numberFormat: 1 } }),
  ];
  for (const content of contents) {
    const store = newStore(memoryStorage({ [state.STORAGE_KEY]: content }));
    assert.deepEqual(store.getState(), DEFAULTS, content);
  }
});

test('one broken field does not lose the others', () => {
  const content = JSON.stringify({
    ans: { re: 2, im: 0 },
    memory: 'broken',
    variables: { A: { re: 1, im: 0 } },
    settings: { angleMode: 'RAD' },
  });
  const loaded = newStore(memoryStorage({ [state.STORAGE_KEY]: content })).getState();
  assert.deepEqual(loaded.ans, { re: 2, im: 0 });
  assert.deepEqual(loaded.memory, { re: 0, im: 0, exact: '0' });
  assert.deepEqual(loaded.variables, { A: { re: 1, im: 0 } });
  assert.equal(loaded.settings.angleMode, 'RAD');
});

test('a blocked or missing storage does not stop the calculator', () => {
  const blocked = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  for (const storage of [blocked, null, undefined]) {
    const store = state.createStore({ storage, variableNames: VARIABLES });
    assert.deepEqual(store.getState(), DEFAULTS);
    store.setVariable('A', { re: 1, im: 0 });
    assert.deepEqual(store.getState().variables, { A: { re: 1, im: 0 } });
  }
});

test('getState returns copies', () => {
  const store = typed(['1']);
  store.setVariable('A', { re: 1, im: 0 });
  const snapshot = store.getState();
  snapshot.units.push('2');
  snapshot.variables.A.re = 99;
  snapshot.settings.angleMode = 'RAD';
  assert.deepEqual(store.getState().units, ['1']);
  assert.equal(store.getState().variables.A.re, 1);
  assert.equal(store.getState().settings.angleMode, 'DEG');
});
