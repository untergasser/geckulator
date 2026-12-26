/*
 * Geckulator - tests of the state (js/state)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: editing the input, Ans after "=", variables, memory, history, settings,
 * the values of a formula, formulas of the user, exact fractions, and starting with
 * defaults if the storage is broken or blocked. Run with: node --test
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

test('insert, delete and move the cursor', () => {
  const store = typed(['sin(', '3', '0', ')']);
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
  for (const unit of ['+', '−', '×', '÷', '^', '²', '!', '%', '∠']) {
    store = evaluated();
    store.insert(unit);
    assert.equal(line(store), `Ans${unit}|`);
  }
  for (const unit of ['sin(', 'π', '(', 'Ans', 'A']) {
    store = evaluated();
    store.insert(unit);
    assert.equal(line(store), `${unit}|`);
  }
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
  ];
  for (const [units, expected] of cases) {
    const store = typed(units);
    store.toggleSign();
    assert.equal(line(store), expected, units.join(''));
    store.toggleSign();
    assert.equal(line(store), `${units.join('')}|`, `twice: ${units.join('')}`);
  }
});

test('the input has a maximum length', () => {
  const store = typed(Array(200).fill('1'));
  assert.equal(store.getState().units.length, state.MAX_UNITS);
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
  assert.deepEqual(history[0], { units: ['1', '+', '1', '0'], value: { re: 11, im: 0 } });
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
    language: 'auto',
  });
  assert.deepEqual(reloaded.units, [], 'the input is not kept');

  const changed = newStore(storage);
  changed.clearMemory();
  assert.deepEqual(newStore(storage).getState().variables,
    { A: { re: 1, im: 2 }, B: { re: 3, im: 0 } });
  assert.deepEqual(newStore(storage).getState().memory, { re: 0, im: 0 });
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

const DEFAULTS = {
  units: [],
  cursor: 0,
  justEvaluated: false,
  showDecimal: false,
  formula: null,
  draftingFormula: false,
  error: null,
  ans: { re: 0, im: 0 },
  memory: { re: 0, im: 0 },
  variables: {},
  history: [],
  settings: {
    angleMode: 'DEG',
    numberFormat: 'normal',
    complexFormat: 'rect',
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
  assert.deepEqual(loaded.memory, { re: 0, im: 0 });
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
