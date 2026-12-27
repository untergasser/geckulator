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
  // The unit of the last result.
  const ANS_UNIT = 'Ans';

  const BINARY_OPERATORS = [
    '+', '−', '×', '÷', '⁄', '^', '∠', 'nCr', 'nPr', 'ˣ√', 'ₐlog', 'mod', 'gcd', 'lcm', 'rnd',
  ];
  // The marks of the key "°′″", in the order of a number such as 2°30′15″.
  const SEXAGESIMAL_MARKS = ['°', '′', '″'];
  // The marks of the key "DRG": the value before them is an angle in this unit.
  const ANGLE_UNIT_MARKS = ['deg', 'rad', 'gon'];
  const POSTFIX_OPERATORS = [
    '²', '³', '⁻¹', '!', '%', ...SEXAGESIMAL_MARKS, ...ANGLE_UNIT_MARKS,
  ];
  // After "=", these go on with the last result: "=" and then "+3" gives "Ans+3".
  const CONTINUES_WITH_ANS = [...BINARY_OPERATORS, ...POSTFIX_OPERATORS];
  // After one of these a whole number starts no mixed number: it is a part of another number
  // or the operand of a power, root or logarithm. Like readFraction in js/core/translate.js.
  const NOT_BEFORE_MIXED = [',', 'E', 'e', '^', 'ˣ√', 'ₐlog', '√', '∛', '³√', '⁄'];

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
        return inputOf([ANS_UNIT, unit]);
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

  // The mark that follows "mark" in a number; after ″, and without a mark before, it is °.
  function markAfter(mark) {
    const position = SEXAGESIMAL_MARKS.indexOf(mark);
    return SEXAGESIMAL_MARKS[(position + 1) % SEXAGESIMAL_MARKS.length];
  }

  /**
   * The key "°′″": inserts the mark that comes next in a number such as 2°30′15″. Directly
   * behind a mark it changes that mark instead, so 30 and the key twice gives 30′.
   * @param {object} input the current input
   * @returns {object} the new input; the same one if it is full
   */
  function insertSexagesimal(input) {
    if (input.justEvaluated) {
      return inputOf([ANS_UNIT, SEXAGESIMAL_MARKS[0]]);
    }
    const last = input.units[input.cursor - 1];
    if (SEXAGESIMAL_MARKS.includes(last)) {
      const units = [...input.units];
      units[input.cursor - 1] = markAfter(last);
      return inputOf(units, input.cursor);
    }
    // The mark before the digits left of the cursor belongs to the same number.
    let position = input.cursor - 1;
    while (position >= 0 && /^[0-9,]$/.test(input.units[position])) {
      position -= 1;
    }
    return insert(input, markAfter(input.units[position]));
  }

  /**
   * The key "DRG": writes "deg" behind the value left of the cursor. Directly behind such a
   * mark it changes the mark instead: deg, rad, gon and deg again.
   * @param {object} input the current input
   * @returns {object} the new input; the same one if it is full
   */
  function insertAngleUnit(input) {
    if (input.justEvaluated) {
      return inputOf([ANS_UNIT, ANGLE_UNIT_MARKS[0]]);
    }
    const last = input.units[input.cursor - 1];
    const position = ANGLE_UNIT_MARKS.indexOf(last);
    if (position === -1) {
      return insert(input, ANGLE_UNIT_MARKS[0]);
    }
    const units = [...input.units];
    units[input.cursor - 1] = ANGLE_UNIT_MARKS[(position + 1) % ANGLE_UNIT_MARKS.length];
    return inputOf(units, input.cursor);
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

  // True if the "|" at this position closes an absolute value: before it, one is open.
  function closesBars(units, position) {
    const barsBefore = units.slice(0, position).filter((unit) => unit === '|').length;
    return barsBefore % 2 === 1;
  }

  // True if a value may start after this unit, e.g. after "×", "sin(" or an opening "|".
  function separates(units, position) {
    const unit = units[position];
    const opensBars = unit === '|' && !closesBars(units, position);
    return BINARY_OPERATORS.includes(unit) || unit.endsWith('(') || opensBars;
  }

  // The position of the "E" of a number, if only its exponent stands before "end", else -1.
  // Like joinNumberUnits in read.js: an "e" counts only with digits on both sides.
  function findExponent(units, end) {
    let position = end - 1;
    while (/^[0-9]$/.test(units[position])) {
      position -= 1;
    }
    const digits = end - 1 - position;
    if (units[position] === '−' || units[position] === '+') {
      position -= 1;
    }
    const isSmall = units[position] === 'e' && digits > 0 && /^[0-9,]$/.test(units[position - 1]);
    if (units[position] === 'E' || isSmall) {
      return position;
    }
    return -1;
  }

  // True if the "−" at this position is a sign and not a subtraction.
  function isSign(units, position) {
    if (units[position] !== '−') {
      return false;
    }
    return position === 0 || separates(units, position - 1);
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
    while (start > 0) {
      const exponent = findExponent(units, start);
      if (exponent > 0) {
        start = exponent;
      } else if (separates(units, start - 1)) {
        return start;
      } else if (units[start - 1] === ')') {
        start = findOpening(units, start - 1);
      } else if (units[start - 1] === '|') {
        start = units.lastIndexOf('|', start - 2);
      } else {
        start -= 1;
      }
    }
    return start;
  }

  // The start of the whole number that ends right before "end"; "end" if there is none.
  function findWholeNumber(units, end) {
    let start = end;
    while (start > 0 && /^[0-9]$/.test(units[start - 1])) {
      start -= 1;
    }
    return start;
  }

  // If the last part of a mixed number such as 2⁄1⁄3 starts at "start": the start of its whole
  // part, so that "±" changes the sign of all of it. Else "start".
  function findMixedStart(units, start) {
    const secondBar = start - 1;
    const numerator = findWholeNumber(units, secondBar);
    const firstBar = numerator - 1;
    if (units[secondBar] !== '⁄' || numerator === secondBar || units[firstBar] !== '⁄') {
      return start;
    }
    const whole = findWholeNumber(units, firstBar);
    let before = whole - 1;
    while (units[before] === '−' || units[before] === '+') {
      before -= 1;
    }
    if (whole === firstBar || NOT_BEFORE_MIXED.includes(units[before])) {
      return start;
    }
    return whole;
  }

  // "±" directly behind an exponent: 2E5 becomes 2E−5 and back.
  function toggleExponentSign(input, exponent) {
    const units = [...input.units];
    const sign = units[exponent + 1];
    if (sign === '−') {
      return removeAt(input, exponent + 1, input.cursor - 1);
    }
    if (sign === '+') {
      units[exponent + 1] = '−';
      return inputOf(units, input.cursor);
    }
    if (units.length >= MAX_UNITS) {
      return input;
    }
    units.splice(exponent + 1, 0, '−');
    return inputOf(units, input.cursor + 1);
  }

  /**
   * "±": adds or removes a minus sign in front of the value left of the cursor.
   * @param {object} input the current input
   * @returns {object} the new input
   */
  function toggleSign(input) {
    if (input.justEvaluated) {
      return inputOf(['−', ANS_UNIT]);
    }
    const exponent = findExponent(input.units, input.cursor);
    if (exponent > 0) {
      return toggleExponentSign(input, exponent);
    }
    const start = findMixedStart(input.units, findOperandStart(input.units, input.cursor));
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
  state.ANS_UNIT = ANS_UNIT;
  state.CONTINUES_WITH_ANS = CONTINUES_WITH_ANS;
  state.input = {
    emptyInput,
    inputOf,
    insert,
    insertSexagesimal,
    insertAngleUnit,
    deleteBackward,
    deleteForward,
    setCursor,
    toggleSign,
    markEvaluated,
  };
})();
