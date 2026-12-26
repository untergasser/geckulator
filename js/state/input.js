/*
 * Geckulator - state: editing the input line
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: pure functions that change the input { units, cursor, justEvaluated }.
 * A unit is what one key inserts, e.g. "7", "+" or "sin(". The cursor is the
 * number of units left of it. "justEvaluated" is true right after "=".
 * Not here: no calculation, no page, no storage.
 */
(function () {
  'use strict';

  const Geckulator = (globalThis.Geckulator = globalThis.Geckulator || {});
  const state = (Geckulator.state = Geckulator.state || {});

  const MAX_UNITS = 150;

  const BINARY_OPERATORS = ['+', '−', '×', '÷', '⁄', '^', '∠', 'nCr', 'nPr', 'ˣ√'];
  const POSTFIX_OPERATORS = ['²', '³', '⁻¹', '!', '%'];
  // After "=", these go on with the last result: "=" and then "+3" gives "Ans+3".
  const CONTINUES_WITH_ANS = [...BINARY_OPERATORS, ...POSTFIX_OPERATORS];
  // A value can start right after one of these. After "E" it is the exponent, so "±" turns
  // 2E5 into 2E−5.
  const SEPARATING_UNITS = [...BINARY_OPERATORS, ';', 'E'];

  /** @returns {object} an input without units */
  function emptyInput() {
    return { units: [], cursor: 0, justEvaluated: false };
  }

  /**
   * @param {string[]} units
   * @param {number} [cursor] number of units left of the cursor, the end if left out
   * @returns {object} the input with these units
   */
  function inputOf(units, cursor = units.length) {
    return { units, cursor, justEvaluated: false };
  }

  /**
   * Inserts a unit at the cursor. After "=" it starts a new input.
   * @param {object} input the current input
   * @param {string} unit e.g. "7" or "sin("
   * @returns {object} the new input
   */
  function insert(input, unit) {
    if (input.justEvaluated) {
      if (CONTINUES_WITH_ANS.includes(unit)) {
        return inputOf(['Ans', unit]);
      }
      return inputOf([unit]);
    }
    if (input.units.length >= MAX_UNITS) {
      return input;
    }
    const units = [...input.units];
    units.splice(input.cursor, 0, unit);
    return inputOf(units, input.cursor + 1);
  }

  // The input without the unit at "position"; the cursor goes to "cursor".
  function removeAt(input, position, cursor) {
    const units = [...input.units];
    units.splice(position, 1);
    return inputOf(units, cursor);
  }

  /**
   * Deletes the unit left of the cursor.
   * @param {object} input the current input
   * @returns {object} the new input
   */
  function deleteBackward(input) {
    if (input.cursor === 0) {
      return inputOf([...input.units], 0);
    }
    return removeAt(input, input.cursor - 1, input.cursor - 1);
  }

  /**
   * Deletes the unit right of the cursor.
   * @param {object} input the current input
   * @returns {object} the new input
   */
  function deleteForward(input) {
    if (input.cursor === input.units.length) {
      return inputOf([...input.units], input.cursor);
    }
    return removeAt(input, input.cursor, input.cursor);
  }

  /**
   * Puts the cursor at a position. Out of range values are limited.
   * @param {object} input the current input
   * @param {number} position number of units left of the cursor
   * @returns {object} the new input
   */
  function setCursor(input, position) {
    const cursor = Math.max(0, Math.min(position, input.units.length));
    return inputOf([...input.units], cursor);
  }

  // True if a value may start after this unit, e.g. after "×" or "sin(".
  function separates(unit) {
    return SEPARATING_UNITS.includes(unit) || unit.endsWith('(');
  }

  // True if the "−" at this position is a sign and not a subtraction.
  function isSign(units, position) {
    if (units[position] !== '−') {
      return false;
    }
    return position === 0 || separates(units[position - 1]);
  }

  // Position of the "(" that belongs to the ")" at "position", or 0 if it is missing.
  function findOpening(units, position) {
    let depth = 0;
    for (let index = position; index >= 0; index -= 1) {
      if (units[index] === ')') {
        depth += 1;
      } else if (units[index].endsWith('(')) {
        depth -= 1;
      }
      if (depth === 0) {
        return index;
      }
    }
    return 0;
  }

  // Start of the value that ends at "end": a number, a name, a bracket, or a product
  // without operator such as "2π" or "3sin(x)".
  function findOperandStart(units, end) {
    let start = end;
    while (start > 0 && !separates(units[start - 1])) {
      if (units[start - 1] === ')') {
        start = findOpening(units, start - 1);
      } else {
        start -= 1;
      }
    }
    return start;
  }

  /**
   * "±": adds or removes a minus sign in front of the value left of the cursor.
   * @param {object} input the current input
   * @returns {object} the new input
   */
  function toggleSign(input) {
    if (input.justEvaluated) {
      return inputOf(['−', 'Ans']);
    }
    const start = findOperandStart(input.units, input.cursor);
    if (isSign(input.units, start - 1)) {
      return removeAt(input, start - 1, input.cursor - 1);
    }
    if (input.units.length >= MAX_UNITS) {
      return input;
    }
    const units = [...input.units];
    units.splice(start, 0, '−');
    return inputOf(units, input.cursor + 1);
  }

  /**
   * The input after a successful "=".
   * @param {object} input the current input
   * @returns {object} the new input, marked as evaluated
   */
  function markEvaluated(input) {
    return { units: [...input.units], cursor: input.units.length, justEvaluated: true };
  }

  state.MAX_UNITS = MAX_UNITS;
  state.input = {
    emptyInput,
    inputOf,
    insert,
    deleteBackward,
    deleteForward,
    setCursor,
    toggleSign,
    markEvaluated,
  };
})();
