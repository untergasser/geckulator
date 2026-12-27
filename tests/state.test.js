/*
 * Geckulator - tests of the state (js/state)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: editing the input, the keys "°′″" and ⇄, Ans after "=", variables, memory, history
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
  const goOn = [
    '+', '−', '×', '÷', '^', 'ˣ√', 'ₐlog', 'mod', 'gcd', 'lcm', 'rnd',
    '²', '!', '%', '∠', '°', 'deg',
  ];
  for (const unit of goOn) {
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
    [['2', 'ₐlog', '8'], '2ₐlog−8|'],
    [['2', '°', '3', '0', '′'], '−2°30′|'],
    // A mixed number changes its sign as a whole, a chain of plain bars in its last part.
    [['2', '⁄', '1', '⁄', '3'], '−2⁄1⁄3|'],
    [['5', '+', '2', '⁄', '1', '⁄', '3', '²'], '5+−2⁄1⁄3²|'],
    [['1', '⁄', '3'], '1⁄−3|'],
    [['A', '⁄', '1', '⁄', '3'], 'A⁄1⁄−3|'],
    [['1', ',', '5', '⁄', '1', '⁄', '3'], '1,5⁄1⁄−3|'],
    [['2', '^', '2', '⁄', '1', '⁄', '3'], '2^2⁄1⁄−3|'],
    [['2', 'ₐlog', '2', '⁄', '1', '⁄', '3'], '2ₐlog2⁄1⁄−3|'],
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
  const store = typed(['sin(', '3', '0']);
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
  const store = typed(['sin(', '3', '0'], newStore(storage));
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
