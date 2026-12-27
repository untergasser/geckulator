/*
 * Geckulator - state: editing the input line
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: pure functions that change the input { units, cursor, justEvaluated }.
 * A unit is what one key inserts, e.g. "7", "+" or "sin(". The cursor is the
 * number of units left of it. "justEvaluated" is true right after "=".
 * First the value, then the key: a function key puts its function around the value left of
 * the cursor, the keys "x²", "x³", "1/x" and "n!" write their mark behind it, and the keys
 * "ₐ√x", "ₐlog x" and "aˣ" take it as x and ask for a. A sign belongs to its value: where
 * the input would read otherwise, the value gets brackets, as in (−2)². A complex number
 * such as 3+4i gets brackets when its "i" is typed.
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
  // The units of the keys "ₐ√x", "ₐlog x" and "aˣ": they take the value left of the cursor
  // as x, which stands behind their sign, and ask for a, which stands before it, see askFor.
  const ASKING_OPERATORS = ['ˣ√', 'ₐlog', '^'];
  // The sign of a power, as the computer keyboard types it.
  const POWER_SIGN = '^';
  // The marks of the keys "x²", "x³", "1/x" and "n!": they stand behind the value left of
  // the cursor, see markValue.
  const VALUE_MARKS = ['²', '³', '⁻¹', '!'];
  // The imaginary unit: typing it puts a complex number into brackets, see bracketComplex.
  const IMAGINARY_UNIT = 'i';
  // A unit that stands for one value: a constant, a variable, the memory or Ans. The capital
  // "E" is none: it starts the exponent of a number.
  const NAME_PATTERN = /^(π|ℯ|Ans|[A-DF-Z]|const:.+)$/;
  // The units of a plain number: digits, the comma and the digits of HEX.
  const NUMBER_PART_PATTERN = /^([0-9,]|h[0-9A-F])$/;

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
    const inserted = inputOf(units, input.cursor + 1);
    if (unit === IMAGINARY_UNIT) {
      return bracketComplex(inserted);
    }
    return inserted;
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

  // "start" or, if a sign stands directly before it, the position of that sign.
  function withSign(units, start) {
    if (isSign(units, start - 1)) {
      return start - 1;
    }
    return start;
  }

  // If the number from "start" to "end" is the last part of a typed fraction such as 1⁄2 or of
  // a mixed number such as 2⁄1⁄3: the start of all of it, else "start". As in readFraction of
  // js/core/translate.js, only whole numbers make a fraction.
  function findFractionStart(units, start, end) {
    const mixed = findMixedStart(units, start);
    if (mixed !== start) {
      return mixed;
    }
    const bar = start - 1;
    const numerator = findWholeNumber(units, bar);
    const isWhole = units.slice(start, end).every((unit) => /^[0-9]$/.test(unit));
    if (units[bar] !== '⁄' || numerator === bar || !isWhole) {
      return start;
    }
    let before = numerator - 1;
    while (units[before] === '−' || units[before] === '+') {
      before -= 1;
    }
    if (NOT_BEFORE_MIXED.includes(units[before])) {
      return start;
    }
    return numerator;
  }

  // The start of the value that ends at "end", for a key that comes after its value: what "±"
  // would change, a typed fraction or a polar number such as 5∠30 as a whole, and its sign.
  // "end" if no value ends there.
  function findValueStart(units, end) {
    const operand = findOperandStart(units, end);
    if (operand === end) {
      return end;
    }
    let start = withSign(units, findFractionStart(units, operand, end));
    const angleSign = start - 1;
    if (units[angleSign] === '∠') {
      const length = findOperandStart(units, angleSign);
      if (length < angleSign) {
        start = withSign(units, findFractionStart(units, length, angleSign));
      }
    }
    return start;
  }

  /**
   * @param {string} unit a unit of the input
   * @returns {boolean} true for the unit of a function key such as "sin(" or "√("
   */
  function isFunction(unit) {
    return unit.endsWith('(') && unit !== '(';
  }

  // True if the units from "start" to "end" are one pair of plain brackets with its content.
  function isBracketed(units, start, end) {
    return units[start] === '(' && units[end - 1] === ')' &&
      findOpening(units, end - 1) === start;
  }

  /**
   * A function key: puts the function around the value left of the cursor, so 5 and "√("
   * give √(5). After "=" the value is the result.
   * @param {object} input the current input
   * @param {string} unit the function with its bracket, e.g. "√("
   * @returns {object|null} the new input; the same one if it is full; null if no value stands
   *   left of the cursor: the key then does nothing
   */
  function wrapValue(input, unit) {
    if (input.justEvaluated) {
      return inputOf([unit, ANS_UNIT, ')']);
    }
    const { units, cursor } = input;
    const start = findValueStart(units, cursor);
    if (start === cursor) {
      return null;
    }
    const wrapped = [...units];
    if (isBracketed(units, start, cursor)) {
      // The function takes over the brackets: (2+3) becomes √(2+3).
      wrapped[start] = unit;
      return inputOf(wrapped, cursor);
    }
    if (units.length + 2 > MAX_UNITS) {
      return input;
    }
    wrapped.splice(cursor, 0, ')');
    wrapped.splice(start, 0, unit);
    return inputOf(wrapped, cursor + 2);
  }

  /**
   * The keys "x²", "x³", "1/x" and "n!": writes their mark behind the value left of the
   * cursor. A value that is more than one number, name or bracket, or that has a sign, gets
   * brackets first, so that the mark stands for all of it: −2 becomes (−2)². After "=" the
   * value is the result.
   * @param {object} input the current input
   * @param {string} unit the mark, e.g. "²"
   * @returns {object|null} the new input; the same one if it is full; null if no value stands
   *   left of the cursor: the key then does nothing
   */
  function markValue(input, unit) {
    if (input.justEvaluated) {
      return inputOf([ANS_UNIT, unit]);
    }
    const { units, cursor } = input;
    const start = findValueStart(units, cursor);
    if (start === cursor) {
      return null;
    }
    const marked = [...units];
    if (isPlainOperand(units.slice(start, cursor))) {
      if (units.length >= MAX_UNITS) {
        return input;
      }
      marked.splice(cursor, 0, unit);
      return inputOf(marked, cursor + 1);
    }
    if (units.length + 3 > MAX_UNITS) {
      return input;
    }
    marked.splice(cursor, 0, ')', unit);
    marked.splice(start, 0, '(');
    return inputOf(marked, cursor + 3);
  }

  // Start of the one number, name or bracket that ends at "end", with the marks behind it;
  // "end" if none ends there. Unlike findOperandStart, 2π is no such operand: only its π.
  function findPlainStart(units, end) {
    let last = end;
    while (last > 0 && POSTFIX_OPERATORS.includes(units[last - 1])) {
      last -= 1;
    }
    if (last === 0) {
      return end;
    }
    const unit = units[last - 1];
    if (unit === ')') {
      return findOpening(units, last - 1);
    }
    if (unit === IMAGINARY_UNIT) {
      return last - 1;
    }
    const start = findSimpleStart(units, last);
    if (start === last) {
      return end;
    }
    return start;
  }

  /**
   * The sign "^" as the computer keyboard types it: it is written as it is. Only a value
   * with a sign directly before it gets brackets first, because the sign belongs to its
   * value: −2 and "^" give (−2)^.
   * @param {object} input the current input
   * @returns {object} the new input; the same one if it is full
   */
  function insertPowerSign(input) {
    const { units, cursor } = input;
    const start = findPlainStart(units, cursor);
    const hasSign = !input.justEvaluated && start < cursor && isSign(units, start - 1);
    if (!hasSign) {
      return insert(input, POWER_SIGN);
    }
    if (units.length + 3 > MAX_UNITS) {
      return input;
    }
    const signed = [...units];
    signed.splice(cursor, 0, ')', POWER_SIGN);
    signed.splice(start - 1, 0, '(');
    return inputOf(signed, cursor + 3);
  }

  // Start of the plain number or of the single name that ends at "end"; "end" if none does.
  function findSimpleStart(units, end) {
    if (end > 0 && NAME_PATTERN.test(units[end - 1])) {
      return end - 1;
    }
    let start = end;
    const exponent = findExponent(units, end);
    if (exponent > 0) {
      start = exponent;
    }
    while (start > 0 && NUMBER_PART_PATTERN.test(units[start - 1])) {
      start -= 1;
    }
    return start;
  }

  // After the key "i": a complex number such as 3+4i or 3−i gets brackets, so that its real
  // and its imaginary part stay together whatever stands around them: 2×(3+4i), (3+4i)².
  // It gets none behind an opening bracket, where the user sets them, and none if another
  // value stands directly before it, as in 2π+4i.
  function bracketComplex(input) {
    const { units, cursor } = input;
    const imaginary = findSimpleStart(units, cursor - 1);
    const operator = imaginary - 1;
    if (units[operator] !== '+' && units[operator] !== '−') {
      return input;
    }
    const simple = findSimpleStart(units, operator);
    if (simple === operator) {
      return input;
    }
    const start = withSign(units, findFractionStart(units, simple, operator));
    const before = units[start - 1];
    const isFree = before === undefined || BINARY_OPERATORS.includes(before);
    if (!isFree || units.length + 2 > MAX_UNITS) {
      return input;
    }
    const bracketed = [...units];
    bracketed.splice(cursor, 0, ')');
    bracketed.splice(start, 0, '(');
    return inputOf(bracketed, cursor + 2);
  }

  /**
   * The keys "ₐ√x", "ₐlog x" and "aˣ": the value left of the cursor is x, and the value a,
   * which stands before the sign, is asked for. After "=" x is the result.
   * @param {object} input the current input
   * @param {string} unit "ˣ√", "ₐlog" or "^"
   * @returns {object|null} the question { unit, before, value, after }: the units before x,
   *   x itself and the units after the cursor; null if no value stands left of the cursor
   */
  function askFor(input, unit) {
    if (input.justEvaluated) {
      return { unit, before: [], value: [ANS_UNIT], after: [] };
    }
    const { units, cursor } = input;
    const start = findValueStart(units, cursor);
    if (start === cursor) {
      return null;
    }
    return {
      unit,
      before: units.slice(0, start),
      value: units.slice(start, cursor),
      after: units.slice(cursor),
    };
  }

  // True if the units are one operand of a power, root or logarithm as they stand: a number,
  // a name or a bracket, with marks such as ² behind it. Everything else needs brackets there.
  function isPlainOperand(units) {
    let end = units.length;
    while (end > 0 && POSTFIX_OPERATORS.includes(units[end - 1])) {
      end -= 1;
    }
    if (end === 0) {
      return false;
    }
    const last = units[end - 1];
    if (last === ')') {
      return findOpening(units, end - 1) === 0 && units[0].endsWith('(');
    }
    if (NAME_PATTERN.test(last) || last === IMAGINARY_UNIT) {
      return end === 1;
    }
    return findSimpleStart(units, end) === 0;
  }

  // The units, in brackets unless they are one operand as they stand. "signed" allows a minus
  // sign before the operand, as behind the sign of a power, root or logarithm.
  function asOperand(units, signed) {
    let rest = units;
    if (signed && units[0] === '−') {
      rest = units.slice(1);
    }
    if (isPlainOperand(rest)) {
      return units;
    }
    return ['(', ...units, ')'];
  }

  // The units as an operand, or none if there are none yet.
  function operandOf(units, signed) {
    if (units.length === 0) {
      return [];
    }
    return asOperand(units, signed);
  }

  /**
   * The whole input of a question: what was typed for a, the sign and x, between the units
   * before and after them.
   * @param {object} question see askFor
   * @param {string[]} answer the units typed for a, none if nothing is typed yet
   * @returns {{units: string[], start: number, sign: number, cursor: number}} the units,
   *   where a starts in them, the position of the sign, where a ends, and the position
   *   behind x, where typing goes on
   */
  function withAnswer(question, answer) {
    const typed = operandOf(answer, false);
    const value = operandOf(question.value, true);
    const start = question.before.length;
    const sign = start + typed.length;
    return {
      units: [...question.before, ...typed, question.unit, ...value, ...question.after],
      start,
      sign,
      cursor: sign + 1 + value.length,
    };
  }

  /**
   * The input as it was before the key that asked.
   * @param {object} question see askFor
   * @returns {object} the input without the question, with the cursor behind x
   */
  function withoutQuestion(question) {
    const units = [...question.before, ...question.value, ...question.after];
    return inputOf(units, question.before.length + question.value.length);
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
  state.ASKING_OPERATORS = ASKING_OPERATORS;
  state.POWER_SIGN = POWER_SIGN;
  state.VALUE_MARKS = VALUE_MARKS;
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
    isFunction,
    wrapValue,
    markValue,
    insertPowerSign,
    askFor,
    withAnswer,
    withoutQuestion,
    markEvaluated,
  };
})();
