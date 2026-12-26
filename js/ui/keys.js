/*
 * Geckulator - ui: the table of all keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: which keys exist, where they are, what is on them and what they do.
 * To move a key, change only its row and col here.
 * Not here: no drawing (keypad.js), no calculation.
 *
 * Fields of a key:
 *   id      name of the key, also used for its name in texts.js
 *   row     row in its block, starting at 1
 *   col     column in its block, starting at 1
 *   span    number of columns, 1 if left out
 *   label   what is on the key; empty for a word, see keyLabels in texts.js
 *   action  what app.js (or screen.js for "panel" and "constants") does, with its values
 *   kind    look of the key: number, operator, function, memory, accent or danger
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  function key(id, row, col, label, action, kind = 'function', span = 1) {
    return { id, row, col, span, label, action, kind };
  }

  // The number of columns of each block.
  ui.keyColumns = { top: 1, functions: 6, numbers: 5, more: 6, hyp: 3 };

  ui.keys = {
    top: [key('menu', 1, 1, '···', ['panel', 'menu'])],

    functions: [
      key('constants', 1, 1, 'cons', ['constants']),
      key('i', 1, 2, 'i', ['insert', 'i']),
      key('polar', 1, 3, '∠', ['insert', '∠']),
      key('pi', 1, 4, 'π', ['insert', 'π']),
      key('ans', 1, 5, 'Ans', ['insert', 'Ans']),
      key('reciprocal', 1, 6, '1/x', ['insert', '⁻¹']),

      key('more', 2, 1, '', ['panel', 'more'], 'accent'),
      // Shows the angle mode that is set, see screen.js.
      key('angle', 2, 2, 'DEG', ['toggleSetting', 'angleMode']),
      key('format', 2, 3, 'FSE', ['toggleSetting', 'numberFormat']),
      key('memoryRecall', 2, 4, 'MR', ['insert', 'M'], 'memory'),
      key('memoryStore', 2, 5, 'MS', ['memory', 'store'], 'memory'),
      key('memoryAdd', 2, 6, 'M+', ['memory', 'add'], 'memory'),

      key('hyp', 3, 1, 'hyp', ['panel', 'hyp']),
      key('sin', 3, 2, 'sin', ['insert', 'sin(']),
      key('cos', 3, 3, 'cos', ['insert', 'cos(']),
      key('tan', 3, 4, 'tan', ['insert', 'tan(']),
      key('ln', 3, 5, 'ln', ['insert', 'ln(']),
      key('log', 3, 6, 'log', ['insert', 'log(']),

      key('power', 4, 1, 'yˣ', ['insert', '^']),
      key('sqrt', 4, 2, '√', ['insert', '√(']),
      key('square', 4, 3, 'x²', ['insert', '²']),
      key('percent', 4, 4, '%', ['insert', '%']),
      key('open', 4, 5, '(', ['insert', '(']),
      key('close', 4, 6, ')', ['insert', ')']),
    ],

    numbers: [
      key('digit7', 1, 1, '7', ['insert', '7'], 'number'),
      key('digit8', 1, 2, '8', ['insert', '8'], 'number'),
      key('digit9', 1, 3, '9', ['insert', '9'], 'number'),
      key('delete', 1, 4, 'DEL', ['delete'], 'danger'),
      key('clear', 1, 5, 'AC', ['clear'], 'danger'),

      key('digit4', 2, 1, '4', ['insert', '4'], 'number'),
      key('digit5', 2, 2, '5', ['insert', '5'], 'number'),
      key('digit6', 2, 3, '6', ['insert', '6'], 'number'),
      key('multiply', 2, 4, '×', ['insert', '×'], 'operator'),
      key('divide', 2, 5, '÷', ['insert', '÷'], 'operator'),

      key('digit1', 3, 1, '1', ['insert', '1'], 'number'),
      key('digit2', 3, 2, '2', ['insert', '2'], 'number'),
      key('digit3', 3, 3, '3', ['insert', '3'], 'number'),
      key('add', 3, 4, '+', ['insert', '+'], 'operator'),
      key('subtract', 3, 5, '−', ['insert', '−'], 'operator'),

      key('digit0', 4, 1, '0', ['insert', '0'], 'number'),
      key('sign', 4, 2, '±', ['toggleSign'], 'number'),
      key('comma', 4, 3, ',', ['insert', ','], 'number'),
      key('exponent', 4, 4, 'EXP', ['insert', 'E'], 'number'),
      key('equals', 4, 5, '=', ['equals'], 'accent'),
    ],

    more: [
      key('arcsin', 1, 1, 'arcsin', ['insert', 'arcsin(']),
      key('arccos', 1, 2, 'arccos', ['insert', 'arccos(']),
      key('arctan', 1, 3, 'arctan', ['insert', 'arctan(']),
      key('exp', 1, 4, 'eˣ', ['insert', 'ℯ^(']),
      key('exp10', 1, 5, '10ˣ', ['insert', '⏨^(']),
      key('reciprocal', 1, 6, '1/x', ['insert', '⁻¹']),

      key('cube', 2, 1, 'x³', ['insert', '³']),
      key('cbrt', 2, 2, '³√', ['insert', '∛(']),
      key('root', 2, 3, 'ˣ√y', ['insert', 'ˣ√']),
      key('factorial', 2, 4, 'n!', ['insert', '!']),
      key('combinations', 2, 5, 'nCr', ['insert', 'nCr']),
      key('permutations', 2, 6, 'nPr', ['insert', 'nPr']),

      key('i', 3, 1, 'i', ['insert', 'i'], 'number'),
      key('polar', 3, 2, '∠', ['insert', '∠'], 'number'),
      key('abs', 3, 3, '|z|', ['insert', 'abs(']),
      key('arg', 3, 4, 'arg', ['insert', 'arg(']),
      key('conj', 3, 5, '', ['insert', 'conj(']),
      key('pi', 3, 6, 'π', ['insert', 'π'], 'number'),

      key('re', 4, 1, 'Re', ['insert', 'Re(']),
      key('im', 4, 2, 'Im', ['insert', 'Im(']),
      // Two columns wide.
      key('complexFormat', 4, 3, 'a+bi ⇄ r∠φ', ['toggleSetting', 'complexFormat'],
        'function', 2),
      key('e', 4, 5, 'e', ['insert', 'ℯ'], 'number'),
      key('ans', 4, 6, 'Ans', ['insert', 'Ans'], 'number'),

      key('store', 5, 1, 'STO', ['panel', 'store'], 'memory'),
      key('recall', 5, 2, 'RCL', ['panel', 'variables'], 'memory'),
      key('memorySubtract', 5, 3, 'M−', ['memory', 'subtract'], 'memory'),
      key('memoryClear', 5, 4, 'MC', ['memory', 'clear'], 'memory'),

      key('variableA', 6, 1, 'A', ['insert', 'A'], 'number'),
      key('variableB', 6, 2, 'B', ['insert', 'B'], 'number'),
      key('variableC', 6, 3, 'C', ['insert', 'C'], 'number'),
      key('variableD', 6, 4, 'D', ['insert', 'D'], 'number'),
      key('variableX', 6, 5, 'X', ['insert', 'X'], 'number'),
      key('variableY', 6, 6, 'Y', ['insert', 'Y'], 'number'),
    ],

    hyp: [
      key('sinh', 1, 1, 'sinh', ['insert', 'sinh(']),
      key('cosh', 1, 2, 'cosh', ['insert', 'cosh(']),
      key('tanh', 1, 3, 'tanh', ['insert', 'tanh(']),
      key('arsinh', 2, 1, 'arsinh', ['insert', 'arsinh(']),
      key('arcosh', 2, 2, 'arcosh', ['insert', 'arcosh(']),
      key('artanh', 2, 3, 'artanh', ['insert', 'artanh(']),
    ],
  };
})();
