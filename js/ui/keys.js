/*
 * Geckulator - ui: the table of all keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: which keys exist, where they are, what is on them and what they do.
 * To move a key, change only its row and col here.
 * Not here: no drawing (keypad.js), no swiping (pages.js), no calculation.
 *
 * Fields of a key:
 *   id      name of the key, also used for its name in texts.js
 *   row     row in its block, starting at 1
 *   col     column in its block, starting at 1
 *   span    number of columns, 1 if left out
 *   label   what is on the key; empty for a word, see keyLabels in texts.js
 *   action  what app.js does, with its values; screen.js does "view", pages.js "storeMode"
 *   kind    look of the key: number, operator, function, memory, accent or danger
 *   base    "hex": works only in HEX; "decimal": only outside of HEX
 *   prefix  written in grey before the label
 *   keepPage  true: the page of the middle field stays after this key
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // One entry of the tables, see the header.
  function key(id, row, col, label, action, kind = 'function', span = 1) {
    return { id, row, col, span, label, action, kind };
  }

  // Keys that are on several pages of the middle field.
  const piKey = (row, col) => key('pi', row, col, 'π', ['insert', 'π']);
  const ansKey = (row, col) => key('ans', row, col, 'Ans', ['insert', 'Ans']);
  const openBracketKey = (row, col) => key('open', row, col, '(', ['insert', '(']);
  const closeBracketKey = (row, col) => key('close', row, col, ')', ['insert', ')']);
  const semicolonKey = (row, col) => key('semicolon', row, col, ';', ['insert', ';']);
  const sqrtKey = (row, col) => key('sqrt', row, col, '√', ['insert', '√(']);
  const squareKey = (row, col) => key('square', row, col, 'x²', ['insert', '²']);

  function variableKey(name, row, col) {
    return key(`variable${name}`, row, col, name, ['insert', name], 'number');
  }

  // Written in grey before every number in HEX and on the keys of its digits.
  ui.HEX_MARK = '0x';

  // A digit of HEX. Several are typed in a row, so the page stays.
  function hexKey(digit, col) {
    const digitKey = key(`hex${digit}`, 3, col, digit, ['insert', `h${digit}`], 'number');
    return { ...digitKey, base: 'hex', prefix: ui.HEX_MARK, keepPage: true };
  }

  // Keys that HEX has no use for.
  function decimalOnly(entry) {
    return { ...entry, base: 'decimal' };
  }

  // The number of columns of each block.
  ui.keyColumns = { top: 6, page: 6, numbers: 5 };

  ui.keys = {
    // The row above the middle field stays.
    top: [
      key('constants', 1, 1, 'cons', ['view', 'constants']),
      // These three show the setting that is in use, see screen.js.
      key('angle', 1, 2, 'DEG', ['toggleSetting', 'angleMode']),
      key('format', 1, 3, 'NORM', ['toggleSetting', 'numberFormat']),
      key('complexFormat', 1, 4, 'a+bi', ['toggleSetting', 'complexFormat']),
      key('history', 1, 5, '', ['view', 'history']),
      key('guide', 1, 6, '', ['view', 'guide'], 'accent'),
    ],

    // The middle field, one table per page. The bottom row follows a pattern: to base
    // 10 in the start page, to base x on the left, to base e and 3 on the right, and the
    // digits of HEX below, under the keys to base 2. The row above it holds each kind of
    // sine: sin at the start, sinh on the left, arcsin on the right, arsinh from the top.
    pages: {
      // Shown at the start.
      start: [
        key('reciprocal', 1, 1, '1/x', ['insert', '⁻¹']),
        key('fraction', 1, 2, 'a/b', ['insert', '⁄']),
        // Shows a fraction result as a decimal number and back.
        key('decimal', 1, 3, '', ['toggleDecimal']),
        semicolonKey(1, 4),
        key('e', 1, 5, 'e', ['insert', 'ℯ']),
        // The list of formulas, below the key "guide".
        key('formulas', 1, 6, '', ['view', 'formulas']),

        key('sin', 2, 1, 'sin', ['insert', 'sin(']),
        key('cos', 2, 2, 'cos', ['insert', 'cos(']),
        key('tan', 2, 3, 'tan', ['insert', 'tan(']),
        key('percent', 2, 4, '%', ['insert', '%']),
        piKey(2, 5),
        ansKey(2, 6),

        sqrtKey(3, 1),
        squareKey(3, 2),
        key('log', 3, 3, 'log', ['insert', 'log(']),
        key('exp10', 3, 4, '10ˣ', ['insert', '⏨^(']),
        openBracketKey(3, 5),
        closeBracketKey(3, 6),
      ],
      // Pulled in from the left: hyperbolic functions and base x.
      left: [
        key('sinh', 2, 1, 'sinh', ['insert', 'sinh(']),
        key('cosh', 2, 2, 'cosh', ['insert', 'cosh(']),
        key('tanh', 2, 3, 'tanh', ['insert', 'tanh(']),
        piKey(2, 5),
        ansKey(2, 6),

        key('root', 3, 1, 'ˣ√y', ['insert', 'ˣ√']),
        key('power', 3, 2, 'xʸ', ['insert', '^']),
        key('logBase', 3, 3, 'logₓ', ['insert', 'log(']),
        semicolonKey(3, 4),
        openBracketKey(3, 5),
        closeBracketKey(3, 6),
      ],
      // Pulled in from the right: counting, inverse functions, base e and 3.
      right: [
        key('factorial', 1, 1, 'n!', ['insert', '!']),
        key('combinations', 1, 2, 'nCr', ['insert', 'nCr']),
        key('permutations', 1, 3, 'nPr', ['insert', 'nPr']),

        key('arcsin', 2, 1, 'arcsin', ['insert', 'arcsin(']),
        key('arccos', 2, 2, 'arccos', ['insert', 'arccos(']),
        key('arctan', 2, 3, 'arctan', ['insert', 'arctan(']),
        piKey(2, 5),
        ansKey(2, 6),

        key('cbrt', 3, 1, '³√', ['insert', '∛(']),
        key('cube', 3, 2, 'x³', ['insert', '³']),
        key('ln', 3, 3, 'ln', ['insert', 'ln(']),
        key('exp', 3, 4, 'eˣ', ['insert', 'ℯ^(']),
        openBracketKey(3, 5),
        closeBracketKey(3, 6),
      ],
      // Pulled in from the top: memory, inverse hyperbolic functions and variables.
      memory: [
        key('memoryStore', 1, 1, 'MS', ['memory', 'store'], 'memory'),
        key('memoryRecall', 1, 2, 'MR', ['insert', 'M'], 'memory'),
        key('memoryAdd', 1, 3, 'M+', ['memory', 'add'], 'memory'),
        key('memorySubtract', 1, 4, 'M−', ['memory', 'subtract'], 'memory'),
        key('memoryClear', 1, 5, 'MC', ['memory', 'clear'], 'memory'),
        // style.css shows its label in two lines.
        key('clearVariables', 1, 6, 'A–Y\nDEL', ['clearVariables'], 'memory'),

        key('arsinh', 2, 1, 'arsinh', ['insert', 'arsinh(']),
        key('arcosh', 2, 2, 'arcosh', ['insert', 'arcosh(']),
        key('artanh', 2, 3, 'artanh', ['insert', 'artanh(']),
        // STO, then a variable: see pages.js.
        key('store', 2, 4, 'STO', ['storeMode'], 'memory'),
        openBracketKey(2, 5),
        closeBracketKey(2, 6),

        variableKey('A', 3, 1),
        variableKey('B', 3, 2),
        variableKey('C', 3, 3),
        variableKey('D', 3, 4),
        variableKey('X', 3, 5),
        variableKey('Y', 3, 6),
      ],
      // Pulled in from below: complex numbers, base 2 and the digits of HEX.
      complex: [
        key('abs', 1, 1, '|z|', ['insert', 'abs(']),
        key('arg', 1, 2, 'arg', ['insert', 'arg(']),
        key('conj', 1, 3, '', ['insert', 'conj(']),
        key('re', 1, 4, 'Re', ['insert', 'Re(']),
        key('im', 1, 5, 'Im', ['insert', 'Im(']),

        key('i', 2, 1, 'i', ['insert', 'i'], 'number'),
        key('polar', 2, 2, '∠', ['insert', '∠'], 'number'),
        key('log2', 2, 3, 'log₂', ['insert', 'log₂(']),
        key('exp2', 2, 4, '2ˣ', ['insert', '②^(']),
        piKey(2, 5),
        ansKey(2, 6),

        hexKey('A', 1),
        hexKey('B', 2),
        hexKey('C', 3),
        hexKey('D', 4),
        hexKey('E', 5),
        hexKey('F', 6),
      ],
    },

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
      decimalOnly(key('comma', 4, 3, ',', ['insert', ','], 'number')),
      decimalOnly(key('exponent', 4, 4, 'EXP', ['insert', 'E'], 'number')),
      key('equals', 4, 5, '=', ['equals'], 'accent'),
    ],
  };
})();
