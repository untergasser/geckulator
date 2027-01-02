/*
 * Geckulator - ui: the display
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: shows the indicators, the input line with its cursor, and the result or
 * an error; while a formula is used, the formula, the variable asked for and its
 * results. Powers of ten are written as ×10 with a raised exponent, a fraction result
 * with its bar, a mixed number with a gap behind its whole part, a number of HEX with a grey
 * "0x", and each level of brackets has its own colour. A factor that would read as one with
 * the number before it gets a times dot. In place of "Ans" the input line shows its value. The
 * value before the sign of a root or logarithm with an own base is written as its lowered
 * index. While a root, logarithm or power asks for that value, the line of the formula
 * shows the whole input. Brackets that are only drawn show what belongs together: a minus
 * sign before a power means all of it, −2² reads −(2²), a number with a power of ten is
 * one number, (3×10⁸)², and a power behind "^" is calculated first, 2^(3^2). A tap on the
 * input line moves the cursor.
 * Not here: no calculation and no formatting of numbers (the texts come in).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Units whose text on screen differs from the unit itself.
  // "ˣ√" is the unit of the key "ₐ√x" and "log₂(" the one of "₂log x": their first names,
  // which stored histories contain.
  const SHOWN_AS = {
    '∛(': '₃√(',
    'log₂(': '₂log(',
    'ℯ^(': 'e^(',
    '⏨^(': '10^(',
    '②^(': '2^(',
    'ℯ': 'e',
    'ˣ√': 'ₐ√',
  };
  const OPERATOR_UNITS = [
    '+', '−', '×', '÷', '∠', 'nCr', 'nPr', 'mod', 'gcd', 'lcm', 'rnd', '=', '-', '*', '/',
  ];
  const SIGNS = ['+', '−', '-'];
  const DIGIT_PATTERN = /^[0-9]$/;
  // The power of ten in a formatted value, e.g. "e-20".
  const EXPONENT_PATTERN = /e(-?\d+)/;
  // A formatted fraction, e.g. "-1⁄3", or mixed number, e.g. "-2 1⁄3": sign, whole part,
  // numerator, denominator.
  const FRACTION_PATTERN = /^(-?)(?:(\d+)\u00a0)?(\d+)⁄(\d+)$/;
  // A digit key of HEX, e.g. "hA".
  const HEX_UNIT_PATTERN = /^h([0-9A-F])$/;
  // Variables that look like digits of HEX.
  const HEX_LIKE_VARIABLE_PATTERN = /^[A-D]$/;
  // Units whose text starts like a number: "10^(", "2^(", "₃√(" and "₂log(".
  const NUMBER_LIKE_UNITS = ['⏨^(', '②^(', '∛(', 'log₂('];
  // The units of the keys 10ˣ, 2ˣ and eˣ: read.js reads them as a base, "^" and a bracket.
  const POWER_KEY_UNITS = ['⏨^(', '②^(', 'ℯ^('];
  // A value after which one of them would read as a longer number, e.g. 2 and "10^(" as "210^(".
  const BEFORE_NUMBER_LIKE_PATTERN =
    /^([0-9,]|⁻¹|²|³|°|′|″|deg|rad|gon|i|ℯ|e|π|Ans|rand|[A-Z]|const:.+)$/;
  // Before the whole part of a mixed number these make it their own operand, as in 2^2⁄1⁄3,
  // and after another bar it is no first number: no mixed number then. See translate.js.
  const TAKES_NEXT_NUMBER = ['^', 'ˣ√', 'ₐlog', '√', '∛', '³√', '⁄'];
  // The unit of the last result. The input line shows its value instead.
  const ANS_UNIT = 'Ans';
  // A value that needs no brackets among other units.
  const PLAIN_NUMBER_PATTERN = /^(\d+([.,]\d+)?|0x[0-9A-F]+)$/;
  // A value can stand between these without brackets, and before the second ones.
  const VALUE_NEIGHBOURS = [
    '+', '−', '×', '÷', '⁄', '^', '∠', 'nCr', 'nPr', 'ˣ√', 'ₐlog', 'mod', 'gcd', 'lcm', 'rnd',
  ];
  // The marks of the key "DRG": the value before them is an angle in this unit.
  const ANGLE_UNIT_MARKS = ['deg', 'rad', 'gon'];
  // The marks of the key "°′″".
  const SEXAGESIMAL_MARKS = ['°', '′', '″'];
  const POSTFIX_UNITS = ['²', '³', '⁻¹', '!', '%', ...SEXAGESIMAL_MARKS, ...ANGLE_UNIT_MARKS];
  // Beside these a number with a power of ten cannot be misread: they bind weaker than its
  // "×10". Only behind a sign of division it can: 6÷3×10² would read as (6÷3)×10².
  const WEAK_SIGNS = ['+', '−', '×', '÷', '-', '*', '/'];
  const DIVISION_SIGNS = ['÷', '/'];
  // Long results and formulas are written smaller, down to these sizes.
  const SMALLEST_RESULT_PIXELS = 18;
  const SMALLEST_FORMULA_PIXELS = 13;
  // The tab of the unit conversions: their results are written as equations.
  const CONVERSION_AREA = 'units';
  // Colours for brackets inside brackets, then they start again; see style.css.
  const BRACKET_COLOURS = 4;
  // The signs of a root and of a logarithm with an own base: the value before them is drawn
  // as their lowered index, in the place of their small "a".
  const INDEX_SIGNS = ['ˣ√', 'ₐlog'];
  const INDEX_PLACE = 'ₐ';
  // The name of the value that the keys "ₐ√x", "ₐlog x" and "aˣ" ask for.
  const ASKED_NAME = 'a';
  // A unit that stands for one value: a constant, a variable, the memory, Ans or i.
  const NAME_PATTERN = /^(π|ℯ|e|i|Ans|rand|[A-DF-Z]|const:.+)$/;
  // These bind stronger than a minus sign before their value: −2² is −(2²). The marks stand
  // behind the value, the signs between it and a second one.
  const STRONG_MARKS = ['²', '³', '⁻¹', '!'];
  const POWER_SIGNS = ['^', 'ˣ√', 'ₐlog'];
  // Behind these a power is calculated first, and a mark such as "%" belongs only to the value
  // before it: 2^3^2 is 2^(3^2), 2⁄3^2 is 2⁄(3^2) and 2^3% is 2^(3%).
  const BEFORE_SECOND_VALUE = [...POWER_SIGNS, '⁄'];
  // Calculated with "×" and "÷", so before "+" and "−".
  const REMAINDER_SIGNS = ['mod', 'gcd', 'lcm'];
  // The signs between two values that are no "+", "−" or "×". A factor without a times sign
  // behind them could be read into their second value: 1÷2π as 1÷(2π), 2^3π as 2^(3π).
  const STRONG_SIGNS = ['÷', '⁄', '∠', 'nCr', 'nPr', ...REMAINDER_SIGNS, ...POWER_SIGNS];

  /**
   * @param {string} unit e.g. "∛("
   * @returns {string} the text on screen, e.g. "₃√("
   */
  function unitText(unit) {
    if (unit === ',') {
      return ui.texts.decimalMark;
    }
    const hexMatch = HEX_UNIT_PATTERN.exec(unit);
    if (hexMatch !== null) {
      return hexMatch[1];
    }
    for (const names of [ui.texts.unitNames, SHOWN_AS]) {
      // Only own names: stored data may hold a unit such as "constructor".
      if (Object.prototype.hasOwnProperty.call(names, unit)) {
        return names[unit];
      }
    }
    return unit;
  }

  function createSpan(className, text) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
  }

  // Hidden on screen, so that the text of a power of ten reads "×10^3".
  function createCaret() {
    return createSpan('visually-hidden', '^');
  }

  // The "×10" of a power of ten, written smaller than the digits around it.
  function createTen() {
    return createSpan('ten', '×10');
  }

  // "×10" with the exponent raised.
  function createPower(exponent) {
    const power = createSpan('power', '');
    const raised = document.createElement('sup');
    raised.append(createCaret(), exponent);
    power.append(createTen(), raised);
    return power;
  }

  // A text of a value, with the "0x" of HEX in grey.
  function textNodes(text) {
    const [first, ...numbers] = text.split(ui.HEX_MARK);
    const nodes = [first];
    for (const number of numbers) {
      nodes.push(ui.hexMark(), number);
    }
    return nodes;
  }

  // "parts" is a value split at EXPONENT_PATTERN: text, exponent, text, exponent, ...
  function valueNodes(parts) {
    return parts.flatMap((part, index) => {
      if (index % 2 === 1) {
        return [createPower(part)];
      }
      return textNodes(part);
    });
  }

  /**
   * Draws a formatted value, e.g. for the history.
   * @param {Element} element where to draw
   * @param {string} text e.g. "6,022e23"
   */
  function drawValue(element, text) {
    element.replaceChildren(...valueNodes(text.split(EXPONENT_PATTERN)));
  }

  /**
   * A value among units, e.g. in a formula or in place of Ans.
   * @param {string} text the formatted value
   * @param {boolean} needsBrackets true if its place needs brackets, see touchesNeighbour
   * @returns {Element} the value, in brackets if needed or if it is no plain number,
   *   e.g. "(-5)"
   */
  function valueElement(text, needsBrackets) {
    const value = createSpan('', '');
    drawValue(value, text);
    if (PLAIN_NUMBER_PATTERN.test(text) && !needsBrackets) {
      return value;
    }
    const bracketed = createSpan('', '');
    bracketed.append('(', value, ')');
    return bracketed;
  }

  /**
   * @param {string[]} units the units around a value
   * @param {number} index the place of the value
   * @returns {boolean} true if a value at this place would read as one with its neighbour,
   *   as in "5²5"
   */
  function touchesNeighbour(units, index) {
    const before = units[index - 1];
    const after = units[index + 1];
    const startsBefore = before === undefined || before.endsWith('(') ||
      isOpeningBar(units, index - 1);
    const freeBefore = startsBefore || VALUE_NEIGHBOURS.includes(before);
    const endsAfter = after === undefined || after === ')' || isClosingBar(units, index + 1);
    const freeAfter = endsAfter || VALUE_NEIGHBOURS.includes(after) ||
      POSTFIX_UNITS.includes(after);
    // 17 and the units "°30′" would read as the number 17°30′, which they are not.
    const isDigitNext = DIGIT_PATTERN.test(units[index + 2] ?? '');
    const joinsDigits = SEXAGESIMAL_MARKS.includes(after) && isDigitNext;
    return !freeBefore || !freeAfter || joinsDigits;
  }

  // Numerator over denominator. The hidden "⁄" keeps the text readable as "1⁄3".
  function createStackedFraction(numerator, denominator) {
    const fraction = createSpan('value-fraction', '');
    fraction.append(
      createSpan('', numerator),
      createSpan('visually-hidden', '⁄'),
      createSpan('value-denominator', denominator),
    );
    return fraction;
  }

  // The result line. A power of ten at the end goes into a field of fixed width, so
  // that the digits before it stay in place with and without one.
  function drawResult(element, text) {
    const field = createSpan('exponent-field', '');
    const fraction = text.match(FRACTION_PATTERN);
    if (fraction !== null) {
      const [, sign, whole, numerator, denominator] = fraction;
      const nodes = [createSpan('value-sign', sign)];
      if (whole !== undefined) {
        // The whole part of a mixed number, in the size of other results. With the space the
        // text still reads "2 1⁄3".
        nodes.push(createSpan('value-whole', `${whole}\u00a0`));
      }
      nodes.push(createStackedFraction(numerator, denominator), field);
      element.replaceChildren(...nodes);
      return;
    }
    const parts = text.split(EXPONENT_PATTERN);
    // Nothing after the last exponent: the text ends with a power of ten.
    if (parts.length > 1 && parts[parts.length - 1] === '') {
      parts.pop();
      field.append(createPower(parts.pop()));
    }
    element.replaceChildren(...valueNodes(parts), field);
  }

  // True if the "e" at this position starts an exponent, as in 2e3 but not in 2e.
  function startsExponent(units, roles, index) {
    const afterNumber = /^[0-9,]$/.test(units[index - 1]) && roles[index - 1] !== 'raised';
    let next = index + 1;
    if (SIGNS.includes(units[next])) {
      next += 1;
    }
    return afterNumber && DIGIT_PATTERN.test(units[next]);
  }

  // For every unit: "marker" for the E of a power of ten, shown as ×10, "raised"
  // for the sign and digits of its exponent, else "". This follows read.js.
  function powerRoles(units) {
    const roles = units.map(() => '');
    units.forEach((unit, index) => {
      if (unit === 'E' || (unit === 'e' && startsExponent(units, roles, index))) {
        roles[index] = 'marker';
        let next = index + 1;
        if (SIGNS.includes(units[next])) {
          roles[next] = 'raised';
          next += 1;
        }
        while (DIGIT_PATTERN.test(units[next])) {
          roles[next] = 'raised';
          next += 1;
        }
      }
    });
    return roles;
  }

  // A constant such as "N" with the subscript "A". Screen readers hear its name.
  function showConstant(element, constant) {
    element.replaceChildren(...ui.symbolNodes(constant));
    element.classList.add('constant');
    element.lang = 'en';
    const [name] = ui.texts.constants.names[constant.id];
    element.dataset.spoken = name;
  }

  // How deep every unit is in brackets; a bracket counts as part of its term.
  function bracketDepths(units) {
    let depth = 0;
    return units.map((unit) => {
      if (unit.endsWith('(')) {
        depth += 1;
        return depth;
      }
      if (unit === ')') {
        const ownDepth = depth;
        depth = Math.max(0, depth - 1);
        return ownDepth;
      }
      return depth;
    });
  }

  // The outermost term has no class and stays in the text colour.
  function colourLevel(element, depth) {
    if (depth > 0) {
      element.classList.add(`depth-${((depth - 1) % BRACKET_COLOURS) + 1}`);
    }
  }

  // A bracket has the colour of the term inside it. Its unit has the one of the term around it,
  // and so has the name in "sin(" and what is only drawn beside the unit, see drawPair.
  function colourBrackets(element, unit, depth) {
    if (!unit.endsWith('(') && unit !== ')') {
      colourLevel(element, depth);
      return;
    }
    const text = element.textContent;
    const bracket = createSpan('', text.slice(-1));
    colourLevel(bracket, depth);
    colourLevel(element, depth - 1);
    element.replaceChildren(text.slice(0, -1), bracket);
  }

  // One unit of the input line; "role" is its part in a power of ten, see powerRoles.
  function createUnit(unit, index, role, depth) {
    const element = createSpan('unit', unitText(unit));
    element.dataset.index = String(index);
    const constant = ui.constantOf(unit);
    if (constant !== undefined) {
      showConstant(element, constant);
    }
    if (role === 'marker') {
      element.textContent = '';
      element.append(createTen(), createCaret());
    }
    if (role === 'raised') {
      element.classList.add('raised');
    } else if (OPERATOR_UNITS.includes(unit)) {
      element.classList.add('operator');
    }
    if (HEX_LIKE_VARIABLE_PATTERN.test(unit)) {
      element.classList.add('variable');
    }
    // Written small behind its value, like a unit.
    if (ANGLE_UNIT_MARKS.includes(unit)) {
      element.classList.add('angle-unit');
    }
    // The bar of a fraction, with room beside the digits.
    if (unit === '⁄') {
      element.classList.add('slash');
    }
    // The constant e, written as in formulas.
    if (unit === 'ℯ') {
      element.classList.add('constant');
    }
    colourBrackets(element, unit, depth);
    // The raised and lowered signs, e.g. of "²" and "ₐlog", larger as on the keys.
    ui.styleMarks(element);
    return element;
  }

  // "0x" before every number of HEX, so that it is not read as a decimal number.
  function markHexNumbers(elements, units) {
    units.forEach((unit, index) => {
      if (HEX_UNIT_PATTERN.test(unit) && !HEX_UNIT_PATTERN.test(units[index - 1])) {
        elements[index].prepend(ui.hexMark());
      }
    });
  }

  // True if the unit is a digit of a whole number: no digit of an exponent.
  function isWholeDigit(units, roles, index) {
    const unit = units[index] ?? '';
    return (DIGIT_PATTERN.test(unit) || HEX_UNIT_PATTERN.test(unit)) && roles[index] === '';
  }

  // True if the bar at "index" stands behind the whole part of a mixed number: a whole number,
  // the bar, a whole number and a second bar, as in 2⁄1⁄3. This follows readFraction in
  // js/core/translate.js.
  function separatesWhole(units, roles, index) {
    if (units[index] !== '⁄' || !isWholeDigit(units, roles, index - 1)) {
      return false;
    }
    let start = index - 1;
    while (isWholeDigit(units, roles, start - 1)) {
      start -= 1;
    }
    // "1,5" is no whole number.
    if (units[start - 1] === ',') {
      return false;
    }
    let before = start - 1;
    while (SIGNS.includes(units[before])) {
      before -= 1;
    }
    if (TAKES_NEXT_NUMBER.includes(units[before])) {
      return false;
    }
    let end = index + 1;
    while (isWholeDigit(units, roles, end)) {
      end += 1;
    }
    return end > index + 1 && units[end] === '⁄';
  }

  // For every "|" of an absolute value its place in the units, with { opens, partner }:
  // whether it opens, and the place of the bar that belongs to it (−1 if that is missing).
  // As readBars and startsImplicitFactor in js/core/translate.js read it: a bar opens where a
  // value can start; behind a value it closes the open one, and only if none is open it
  // opens a new one, as in 2|3|. Brackets have their own bars.
  function barsOf(units) {
    const bars = new Map();
    // The open bars, one list for every open bracket.
    const open = [[]];
    units.forEach((unit, index) => {
      const before = units[index - 1];
      if (unit === '|') {
        const afterOpeningBar = before === '|' && bars.get(index - 1).opens;
        const canStart = before === undefined || VALUE_NEIGHBOURS.includes(before) ||
          before.endsWith('(') || afterOpeningBar;
        const level = open[open.length - 1];
        if (!canStart && level.length > 0) {
          const partner = level.pop();
          bars.set(index, { opens: false, partner });
          bars.get(partner).partner = index;
        } else {
          bars.set(index, { opens: true, partner: -1 });
          level.push(index);
        }
      } else if (unit.endsWith('(')) {
        open.push([]);
      } else if (unit === ')' && open.length > 1) {
        open.pop();
      }
    });
    return bars;
  }

  // The bar at "index", see barsOf, or undefined if no bar stands there. The units are read
  // anew every time: a list kept from the last drawing could have other units by now.
  function barAt(units, index) {
    if (units[index] !== '|') {
      return undefined;
    }
    return barsOf(units).get(index);
  }

  function isOpeningBar(units, index) {
    const bar = barAt(units, index);
    return bar !== undefined && bar.opens;
  }

  function isClosingBar(units, index) {
    const bar = barAt(units, index);
    return bar !== undefined && !bar.opens;
  }

  // True if a value can start at "index": at the start, behind an operator, behind an
  // opening bracket or behind an opening bar.
  function startsValue(units, index) {
    const before = units[index - 1];
    return before === undefined || VALUE_NEIGHBOURS.includes(before) || before.endsWith('(') ||
      isOpeningBar(units, index - 1);
  }

  // True if the unit is a factor without a times sign: a name, a bracket or a function
  // directly behind another value, as the π of 2π.
  function isLooseFactor(units, roles, index) {
    const unit = units[index];
    const isFactor = NAME_PATTERN.test(unit) || unit.endsWith('(') || isOpeningBar(units, index);
    // Behind "%" the core asks for an operator: no times dot that would hide the error.
    return isFactor && roles[index] === '' && !startsValue(units, index) &&
      units[index - 1] !== '%';
  }

  // True if the "+" or "−" at "index" adds or subtracts: it is no sign of a value and no part of
  // an exponent.
  function isSumSign(units, roles, index) {
    return (units[index] === '+' || units[index] === '−') && roles[index] === '' &&
      !startsValue(units, index);
  }

  // True if one of STRONG_SIGNS stands before "index" in the same product: between it and
  // the last "+" or "−" that adds or subtracts, or the bracket around it.
  function followsStrongSign(units, roles, index) {
    let position = index - 1;
    while (position >= 0) {
      const unit = units[position];
      if (STRONG_SIGNS.includes(unit)) {
        return true;
      }
      if (isSumSign(units, roles, position) || unit === 'rnd' || unit.endsWith('(')) {
        return false;
      }
      if (isOpeningBar(units, position)) {
        // Like an opening bracket: what stands before the bars is another product.
        return false;
      }
      if (unit === ')') {
        // What stands in brackets is no part of this product.
        position = openingOf(units, position);
      } else if (isClosingBar(units, position)) {
        position = barAt(units, position).partner;
      }
      position -= 1;
    }
    return false;
  }

  // True if a factor without a times sign would read as one with the number before it: 2 and
  // "10^(" as "210^(", 2 and "₃√(" as "2₃√(", the digits 1F of HEX and the variable A as "1FA".
  // Two more factors get the dot, so that it shows what is multiplied: one behind a power of
  // ten, 3×10⁸·π, and one behind a sign such as "÷" or "^" in the same product, which is
  // calculated from left to right: 6÷2·(1+2) is 9, 1÷2·π is half of π and 2^3·π is 8π.
  function needsTimesDot(units, roles, index) {
    const unit = units[index];
    const before = units[index - 1] ?? '';
    const afterHex = HEX_UNIT_PATTERN.test(before);
    if (isLooseFactor(units, roles, index)) {
      const afterPowerOfTen = roles[index - 1] === 'raised';
      if (afterPowerOfTen || followsStrongSign(units, roles, index)) {
        return true;
      }
    }
    if (NUMBER_LIKE_UNITS.includes(unit)) {
      return afterHex || BEFORE_NUMBER_LIKE_PATTERN.test(before);
    }
    // After digits of HEX every name is a factor: a variable, a constant, a function.
    const isName = /^[A-Za-zℯ]/.test(unit) && !HEX_UNIT_PATTERN.test(unit) &&
      !OPERATOR_UNITS.includes(unit) && !POSTFIX_UNITS.includes(unit) && roles[index] === '';
    return afterHex && isName;
  }

  // True if a unit must not touch the one before it: a decimal digit behind digits of HEX
  // would read as one number with them.
  function standsApart(units, index) {
    return DIGIT_PATTERN.test(units[index]) && HEX_UNIT_PATTERN.test(units[index - 1] ?? '');
  }

  // Position of the bracket that opens the term which the ")" at "position" closes.
  function openingOf(units, position) {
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

  // True for a unit of a number: a digit, the comma, a digit of HEX, a part of its power of
  // ten.
  function isNumberPart(units, roles, index) {
    const unit = units[index] ?? '';
    const role = roles[index] ?? '';
    return /^[0-9,]$/.test(unit) || HEX_UNIT_PATTERN.test(unit) || role !== '';
  }

  // Where the index of the root or logarithm sign at "sign" starts: the number, name or
  // bracket before it, with marks such as ² behind it. "sign" if no value stands there.
  // This follows readPower in js/core/translate.js.
  function indexStart(units, roles, sign) {
    let end = sign;
    while (POSTFIX_UNITS.includes(units[end - 1])) {
      end -= 1;
    }
    const last = units[end - 1] ?? '';
    if (last === ')') {
      const opening = openingOf(units, end - 1);
      if (POWER_KEY_UNITS.includes(units[opening])) {
        // Only the bracket of 10^(2) would be the index, the base stands outside: no index.
        return sign;
      }
      return opening;
    }
    if (isClosingBar(units, end - 1)) {
      return barAt(units, end - 1).partner;
    }
    if (NAME_PATTERN.test(last) && roles[end - 1] === '') {
      return end - 1;
    }
    let start = end;
    while (isNumberPart(units, roles, start - 1)) {
      start -= 1;
    }
    if (start === end) {
      return sign;
    }
    // 2°30′ is one number: the parts before belong to the index too.
    let earlier = start;
    while (SEXAGESIMAL_MARKS.includes(units[earlier - 1])) {
      let digits = earlier - 1;
      while (/^[0-9,]$/.test(units[digits - 1] ?? '')) {
        digits -= 1;
      }
      if (digits === earlier - 1 || sexagesimalEnd(units, digits) <= end) {
        break;
      }
      earlier = digits;
      start = digits;
    }
    return start;
  }

  // Writes the units from "start" up to the sign as its index and takes the small "a",
  // their place, out of the sign: 2ₐlog8 reads ₂log8. Without such units the "a" stays.
  function drawIndex(elements, start, sign) {
    if (start === sign) {
      return;
    }
    for (let index = start; index < sign; index += 1) {
      elements[index].classList.add('index');
    }
    const element = elements[sign];
    element.textContent = element.textContent.replace(INDEX_PLACE, '');
  }

  // Position of the ")" that closes the bracket opened at "position"; the last unit if it
  // is missing.
  function closingOf(units, position) {
    let depth = 0;
    for (let index = position; index < units.length; index += 1) {
      if (units[index].endsWith('(')) {
        depth += 1;
      } else if (units[index] === ')') {
        depth -= 1;
      }
      if (depth === 0) {
        return index;
      }
    }
    return units.length - 1;
  }

  // The position behind the digits and commas from "start" on.
  function digitsEnd(units, start) {
    let end = start;
    while (/^[0-9,]$/.test(units[end] ?? '')) {
      end += 1;
    }
    return end;
  }

  // The position behind the number in degrees, minutes and seconds that starts at "start", as
  // read.js reads it: digits with "°", then with "′", then with "″", each part may be missing.
  // "start" if no such number starts there.
  function sexagesimalEnd(units, start) {
    let end = start;
    for (const mark of SEXAGESIMAL_MARKS) {
      const digits = digitsEnd(units, end);
      if (digits > end && units[digits] === mark) {
        end = digits + 1;
      }
    }
    return end;
  }

  // The position behind the value that starts at "start": a number, a name, or a bracket or
  // function with its content. "start" if no value starts there.
  function valueEnd(units, roles, start) {
    const unit = units[start] ?? '';
    if (unit.endsWith('(')) {
      return closingOf(units, start) + 1;
    }
    if (isOpeningBar(units, start)) {
      // Up to the bar that closes it, or to the end if that is missing.
      const { partner } = barAt(units, start);
      if (partner === -1) {
        return units.length;
      }
      return partner + 1;
    }
    if (NAME_PATTERN.test(unit) && roles[start] === '') {
      return start + 1;
    }
    const marked = sexagesimalEnd(units, start);
    if (marked > start) {
      return marked;
    }
    let end = start;
    while (end < units.length && isNumberPart(units, roles, end)) {
      end += 1;
    }
    return end;
  }

  // The power that starts with the value at "start": its marks such as ² and what follows
  // "^", "ₐ√" or "ₐlog", which are read from right to left. Returns the position behind it,
  // "isStrong" if a mark such as ² or such a sign was found, because only then a minus sign
  // before it is unclear, "hasMark" for any mark, also % and deg, and "hasSign" for a sign.
  function powerFrom(units, roles, start) {
    let end = valueEnd(units, roles, start);
    if (end === start) {
      return { end: start, isStrong: false, hasMark: false, hasSign: false };
    }
    // 10^(2) of the key 10ˣ is a power with its own sign.
    const isPowerKey = POWER_KEY_UNITS.includes(units[start]);
    let isStrong = isPowerKey;
    let hasMark = false;
    while (POSTFIX_UNITS.includes(units[end])) {
      hasMark = true;
      if (STRONG_MARKS.includes(units[end])) {
        isStrong = true;
      }
      end += 1;
    }
    if (!POWER_SIGNS.includes(units[end])) {
      return { end, isStrong, hasMark, hasSign: isPowerKey };
    }
    // Behind the sign another power follows, perhaps with a sign of its own: 2^−3².
    let next = end + 1;
    while (SIGNS.includes(units[next])) {
      next += 1;
    }
    const rest = powerFrom(units, roles, next);
    return { end: Math.max(rest.end, end + 1), isStrong: true, hasMark, hasSign: true };
  }

  // True if the "−" or "+" at "index" is a sign and no subtraction or addition: it stands at
  // the start, behind an operator or behind an opening bracket.
  function isSign(units, index) {
    return (units[index] === '−' || units[index] === '+') && startsValue(units, index);
  }

  // The position behind the signs of a value that starts at "start", as behind the "−" of −5.
  function behindSigns(units, start) {
    let position = start;
    while (isSign(units, position)) {
      position += 1;
    }
    return position;
  }

  // Adds a text that is only drawn before or after a unit, see style.css: it is no unit of
  // the input. "side" is "before" or "after".
  function drawBeside(element, side, text) {
    element.dataset[side] = `${element.dataset[side] ?? ''}${text}`;
  }

  // Draws a pair of brackets around the units from "start" to "last".
  function drawPair(elements, start, last) {
    const first = elements[start];
    drawBeside(first, 'before', '(');
    drawBeside(elements[last], 'after', ')');
    if (first.classList.contains('index') && !elements[last].classList.contains('index')) {
      // (₃√8)⁄2: the bracket stands before the whole root and is not lowered with its index.
      first.classList.add('on-line');
    }
  }

  // True if a number with a power of ten is clear with this unit before it: nothing, an
  // opening bracket or a sign that binds weaker than its "×10", but no "÷".
  function isClearBefore(unit) {
    if (unit === undefined || unit.endsWith('(')) {
      return true;
    }
    return WEAK_SIGNS.includes(unit) && !DIVISION_SIGNS.includes(unit);
  }

  // True if it is clear with this unit behind it: nothing, a closing bracket, a weak sign, or
  // a factor without a times sign, such as π or a bracket, which gets a times dot.
  function isClearBehind(unit) {
    if (unit === undefined || unit === ')' || unit.endsWith('(')) {
      return true;
    }
    return WEAK_SIGNS.includes(unit) || NAME_PATTERN.test(unit);
  }

  // The unit at "position" as a neighbour of a number: for a number in a lowered index, what
  // stands outside the index is no neighbour (undefined, like the end of the line).
  function unitInside(elements, units, position, inIndex) {
    const element = elements[position];
    if (inIndex && (element === undefined || !element.classList.contains('index'))) {
      return undefined;
    }
    return units[position];
  }

  // A number with a power of ten is one number: 3×10⁸ and ² is (3×10⁸)², and 2^3×10¹ is 2
  // to the power of 30. Where a neighbour would be read into it, as a mark such as ² or !,
  // or "^", "⁄" and "∠" on either side, the number gets drawn brackets. A sign before it
  // belongs to it and is looked over. A lowered index needs no brackets.
  function drawNumberBrackets(elements, units, roles) {
    units.forEach((unit, marker) => {
      if (roles[marker] !== 'marker') {
        return;
      }
      let start = marker;
      while (isNumberPart(units, roles, start - 1)) {
        start -= 1;
      }
      let end = marker + 1;
      while (roles[end] === 'raised') {
        end += 1;
      }
      let before = start - 1;
      if (isSign(units, before)) {
        before -= 1;
      }
      // A lowered index is set apart from what stands around it: only its own units count.
      const inIndex = elements[start].classList.contains('index');
      // Bars are like brackets: an opening one before the number, any bar behind it.
      const clearBefore = isClearBefore(unitInside(elements, units, before, inIndex)) ||
        isOpeningBar(units, before);
      const clearBehind = isClearBehind(unitInside(elements, units, end, inIndex)) ||
        units[end] === '|';
      if (clearBefore && clearBehind) {
        return;
      }
      drawPair(elements, start, end - 1);
    });
  }

  // True if a lowered index starts right behind the unit at "position": the index is set apart
  // by its place, so no brackets are drawn around what begins with it. Inside an index, where
  // the unit itself is lowered too, this does not hold.
  function startsIndex(elements, position) {
    const next = elements[position + 1];
    return next !== undefined && next.classList.contains('index') &&
      !elements[position].classList.contains('index');
  }

  // The second value of "^", "ₐ√", "ₐlog" and the denominator of a fraction may be a power
  // itself, which is calculated first: 2^3^2 is 2^(3^2), ₂log8² is ₂log(8²) and 2⁄3^2 is
  // 2⁄(3^2). A mark such as % changes only this value too: 2^3% is 2^(3%). Drawn brackets
  // around it say so. Behind "^" a lowered index needs none, but 2⁄₃√8 would read as ⅔√8.
  function drawSecondValueBrackets(elements, units, roles) {
    units.forEach((unit, index) => {
      const isClear = unit !== '⁄' && startsIndex(elements, index);
      if (!BEFORE_SECOND_VALUE.includes(unit) || isClear) {
        return;
      }
      const start = index + 1;
      const value = behindSigns(units, start);
      const { end, isStrong, hasMark, hasSign } = powerFrom(units, roles, value);
      // Behind a sign, drawSignBrackets draws those of the power itself: 2^−(3²). Only a mark
      // that it leaves outside needs more: 2^(−3%), 2^(−(3²)%).
      const isMarkOutside = !isStrong || (units[end - 1] === '%' && !hasSign);
      if ((value === start && isStrong) || (hasMark && isMarkOutside)) {
        drawPair(elements, start, end - 1);
      }
    });
  }

  // A power before a fraction bar is calculated first too: 2^1⁄2 is (2^1)⁄2 and not 2^(1⁄2).
  // A raised mark alone is clear there: 3²⁄2. As a second value, or behind a sign, the power
  // has its brackets already.
  function drawNumeratorBrackets(elements, units, roles) {
    units.forEach((unit, index) => {
      const startsOperand = startsValue(units, index) && !isSign(units, index);
      if (roles[index] !== '' || (!startsOperand && !isLooseFactor(units, roles, index))) {
        return;
      }
      const { end, hasSign } = powerFrom(units, roles, index);
      if (!hasSign || units[end] !== '⁄') {
        return;
      }
      let before = index - 1;
      while (isSign(units, before)) {
        before -= 1;
      }
      const isSigned = before < index - 1 && !startsIndex(elements, index - 1);
      if (!isSigned && !BEFORE_SECOND_VALUE.includes(units[before])) {
        drawPair(elements, index, end - 1);
      }
    });
  }

  // The start of the term around "position": behind the bracket or bar that is still open
  // there, or the start of the line.
  function termStart(units, position) {
    let index = position - 1;
    while (index >= 0) {
      if (units[index] === ')') {
        index = openingOf(units, index);
      } else if (isClosingBar(units, index)) {
        index = barAt(units, index).partner;
      } else if (units[index].endsWith('(') || isOpeningBar(units, index)) {
        return index + 1;
      }
      index -= 1;
    }
    return 0;
  }

  // True if the units from "start" to "end" are one number, name or bracket, perhaps with a
  // sign before it and marks such as ² behind it.
  function isOneValue(units, roles, start, end) {
    let position = valueEnd(units, roles, behindSigns(units, start));
    while (POSTFIX_UNITS.includes(units[position])) {
      position += 1;
    }
    return position === end;
  }

  // "rnd" rounds all that stands before it, and what follows goes on with the rounded value:
  // 1+2,6 rnd 0×3 is ((1+2,6) rnd 0)×3. Drawn brackets show both.
  function drawRoundingBrackets(elements, units, roles) {
    units.forEach((unit, index) => {
      if (unit !== 'rnd' || startsValue(units, index)) {
        return;
      }
      const start = termStart(units, index);
      if (!isOneValue(units, roles, start, index)) {
        drawPair(elements, start, index - 1);
      }
      const places = behindSigns(units, index + 1);
      const { end } = powerFrom(units, roles, places);
      const next = units[end];
      const isLast = next === undefined || next === ')' || isClosingBar(units, end);
      // Another "rnd" draws this pair itself, around what it rounds.
      if (end > places && !isLast && next !== 'rnd') {
        drawPair(elements, start, end - 1);
      }
    });
  }

  // The start of the product that the "mod", "gcd" or "lcm" at "index" belongs to, and whether
  // "+" or "−" stands before it. Null if the product has such a sign before this one.
  function remainderProduct(units, roles, index) {
    let position = index - 1;
    while (position >= 0) {
      if (units[position] === ')') {
        position = openingOf(units, position);
      } else if (isClosingBar(units, position)) {
        position = barAt(units, position).partner;
      } else if (units[position].endsWith('(') || isOpeningBar(units, position)) {
        return { start: position + 1, isAdded: false };
      } else if (isSumSign(units, roles, position)) {
        return { start: position + 1, isAdded: true };
      } else if (units[position] === 'rnd') {
        // The product goes on with all that was rounded.
        return { start: termStart(units, position), isAdded: false };
      } else if (REMAINDER_SIGNS.includes(units[position])) {
        return null;
      }
      position -= 1;
    }
    return { start: 0, isAdded: false };
  }

  // The position behind the product that goes on at "position": that of the next "+", "−",
  // "rnd" or closing bracket, or the end of the line.
  function productEnd(units, roles, position) {
    let end = position;
    while (end < units.length) {
      const isOpening = units[end].endsWith('(') || isOpeningBar(units, end);
      if (isOpening) {
        end = valueEnd(units, roles, end);
      } else if (units[end] === ')' || isClosingBar(units, end) || units[end] === 'rnd' ||
        isSumSign(units, roles, end)) {
        return end;
      } else {
        end += 1;
      }
    }
    return end;
  }

  // "mod", "gcd" and "lcm" are calculated before "+" and "−": 10+7 mod 4 is 10+(7 mod 4). In a
  // sum, drawn brackets around their product say so.
  function drawRemainderBrackets(elements, units, roles) {
    units.forEach((unit, index) => {
      if (!REMAINDER_SIGNS.includes(unit) || startsValue(units, index)) {
        return;
      }
      const product = remainderProduct(units, roles, index);
      if (product === null) {
        return;
      }
      const end = productEnd(units, roles, index + 1);
      if (product.isAdded || isSumSign(units, roles, end)) {
        drawPair(elements, product.start, end - 1);
      }
    });
  }

  // A sign before a power belongs to all of it: −2² is −(2²) = −4, while (−2)² is 4. So that
  // the two read differently, the power gets drawn brackets. A lowered index needs none: in
  // −₃√8 the minus clearly stands before the root.
  function drawSignBrackets(elements, units, roles) {
    units.forEach((unit, index) => {
      if (!isSign(units, index)) {
        return;
      }
      const start = index + 1;
      const power = powerFrom(units, roles, start);
      if (!power.isStrong || startsIndex(elements, index)) {
        return;
      }
      let last = power.end - 1;
      // A "%" at the end of the marks stays outside: "a + b%" is a share of a only without
      // brackets. Behind "^", "ₐ√" or "ₐlog" it belongs to their second value.
      if (!power.hasSign && units[last] === '%') {
        last -= 1;
      }
      drawPair(elements, start, last);
    });
  }

  /**
   * Draws the units of an expression into an element, e.g. for the history.
   * @param {Element} element where to draw
   * @param {string[]} units the units
   * @param {string|null} [ansText] the value that Ans stands for, written in its place;
   *   without it the word "Ans" stays
   */
  function drawUnits(element, units, ansText = null) {
    element.replaceChildren(...unitElements(units, ansText));
  }

  // The value of Ans in place of its name; it is still one unit for the cursor and DEL.
  function showAnsValue(element, ansText, needsBrackets) {
    element.replaceChildren(valueElement(ansText, needsBrackets));
    element.classList.add('ans-value');
  }

  // The elements of all units, with powers of ten, bracket colours and "0x".
  function unitElements(units, ansText = null) {
    const roles = powerRoles(units);
    const depths = bracketDepths(units);
    const elements = units.map((unit, index) =>
      createUnit(unit, index, roles[index], depths[index]),
    );
    markHexNumbers(elements, units);
    elements.forEach((element, index) => {
      // Both are only drawn, see style.css: they are no units of the input.
      element.classList.toggle('times-dot', needsTimesDot(units, roles, index));
      element.classList.toggle('apart', standsApart(units, index));
      if (separatesWhole(units, roles, index)) {
        // The first bar of a mixed number is written as a space: 2 1⁄3.
        element.textContent = '\u00a0';
        element.classList.add('whole-gap');
      }
      if (units[index] === ANS_UNIT && ansText !== null) {
        showAnsValue(element, ansText, touchesNeighbour(units, index));
      }
      if (INDEX_SIGNS.includes(units[index])) {
        drawIndex(elements, indexStart(units, roles, index), index);
      }
    });
    drawNumberBrackets(elements, units, roles);
    drawSecondValueBrackets(elements, units, roles);
    drawNumeratorBrackets(elements, units, roles);
    drawSignBrackets(elements, units, roles);
    drawRoundingBrackets(elements, units, roles);
    drawRemainderBrackets(elements, units, roles);
    return elements;
  }

  function createCursor() {
    const cursor = createSpan('cursor', '');
    cursor.setAttribute('aria-hidden', 'true');
    return cursor;
  }

  // Scrolls a long line until an element in it can be seen, e.g. the cursor.
  function bringIntoView(line, element) {
    const margin = 24;
    if (element.offsetLeft < line.scrollLeft + margin) {
      line.scrollLeft = element.offsetLeft - margin;
    } else if (element.offsetLeft > line.scrollLeft + line.clientWidth - margin) {
      line.scrollLeft = element.offsetLeft - line.clientWidth + margin;
    }
  }

  // What screen readers hear of a drawn unit, with the brackets and the times dot that are only
  // drawn beside it: without them they would hear another calculation than the one on screen.
  function spokenText(element) {
    const { before = '', after = '', spoken } = element.dataset;
    let text = `${before}${spoken || element.textContent}${after}`;
    if (element.classList.contains('times-dot')) {
      text = `× ${text}`;
    }
    return text;
  }

  // "continues" is false right after "=", when a digit starts a new calculation.
  // "prefix" stands before the input, e.g. "p = " in a formula. "ansText" is the value that
  // Ans stands for.
  function drawInput(line, { units, cursor: cursorPosition, continues, prefix, ansText }) {
    const roles = powerRoles(units);
    const elements = unitElements(units, ansText);
    const cursor = createCursor();
    // Inside an exponent, the next digit is raised too.
    if (continues && cursorPosition > 0 && roles[cursorPosition - 1] !== '') {
      cursor.classList.add('raised');
    }
    elements.splice(cursorPosition, 0, cursor);
    line.replaceChildren(createSpan('prefix', prefix), ...elements);
    if (cursorPosition === 0) {
      // At the very start the prefix, e.g. "p = ", is shown too.
      line.scrollLeft = 0;
    } else {
      bringIntoView(line, cursor);
    }
  }

  // "x₁ = " or, for a formula of the user, "= ".
  function resultName(symbol) {
    if (symbol === '') {
      return '= ';
    }
    return `${ui.symbolOf(symbol)} = `;
  }

  // "x₁ = −1" in an element, a fraction stacked if "stacked".
  function drawNamedResult(element, { symbol, text }, stacked) {
    const name = createSpan('prefix', resultName(symbol));
    if (stacked) {
      drawResult(element, text);
      element.prepend(name);
    } else {
      const value = createSpan('', '');
      drawValue(value, text);
      element.replaceChildren(name, value);
    }
  }

  // "5 mi = 8,04672 km" in three parts: the typed value with its unit, the sign, and the
  // result with its unit. The spaces around the sign are only for the text of the line.
  function drawEquation(element, typed, unit, result) {
    const from = createSpan('equation-from', '');
    drawValue(from, typed);
    from.append(` ${ui.symbolOf(unit)}`);
    const to = createSpan('equation-to', '');
    drawValue(to, result.text);
    to.append(` ${ui.symbolOf(result.symbol)}`);
    element.replaceChildren(from, createSpan('equation-sign', ' = '), to);
  }

  // Makes a long result smaller, and breaks it into lines if it is still too long.
  function fitText(element, smallest = SMALLEST_RESULT_PIXELS) {
    element.style.fontSize = '';
    element.classList.remove('wrap');
    let size = parseFloat(getComputedStyle(element).fontSize);
    while (element.scrollWidth > element.clientWidth && size > smallest) {
      size = Math.max(smallest, size - 2);
      element.style.fontSize = `${size}px`;
    }
    if (element.scrollWidth > element.clientWidth) {
      element.classList.add('wrap');
    }
  }

  // A long formula is written smaller; if it is still too long, it scrolls.
  function fitFormula(element) {
    element.style.fontSize = '';
    let size = parseFloat(getComputedStyle(element).fontSize);
    while (element.scrollWidth > element.clientWidth && size > SMALLEST_FORMULA_PIXELS) {
      size -= 1;
      element.style.fontSize = `${size}px`;
    }
  }

  // The text of an error code in the language of the user.
  function errorText(result) {
    const text = ui.texts.errors[result.code] || ui.texts.errors.internal;
    // A function, so that "$" in the detail stays as it is.
    return text.replace('{detail}', () => result.detail);
  }

  /**
   * Creates the display.
   * @param {object} elements { memory, formula, input, result, announcer } of the page
   * @param {function(string, ...*)} onAction for a tap on the input line
   * @returns {{render: function(object)}}
   */
  function createDisplay(elements, onAction) {
    let announced = '';

    // A tap moves the cursor beside the tapped unit, or to the start or end.
    function placeCursor(event) {
      const units = elements.input.querySelectorAll('.unit');
      const unit = event.target.closest('.unit');
      if (unit !== null) {
        const box = unit.getBoundingClientRect();
        let position = Number(unit.dataset.index);
        if (event.clientX > box.left + box.width / 2) {
          position += 1;
        }
        onAction('setCursor', position);
      } else {
        // Between or beside the units: before the first one whose middle is right of the tap.
        const next = [...units].find((other) => {
          const box = other.getBoundingClientRect();
          return event.clientX < box.left + box.width / 2;
        });
        let position = units.length;
        if (next !== undefined) {
          position = Number(next.dataset.index);
        }
        onAction('setCursor', position);
      }
    }

    // "M" if the memory is not 0.
    function renderIndicators(screenData) {
      const texts = ui.texts.display;
      // Empty indicators are hidden by the CSS.
      elements.memory.textContent = '';
      if (screenData.memorySet) {
        elements.memory.textContent = texts.memory;
      }
    }

    // The variable asked for, e.g. "p = ", or nothing. A root, logarithm or power that asks
    // for its value comes first: "a = ".
    function variablePrefix({ formula, question }) {
      if (question !== null) {
        return `${ASKED_NAME} = `;
      }
      // After the last value no variable is asked for.
      if (formula === null || formula.results !== null) {
        return '';
      }
      return resultName(formula.variables[formula.index]);
    }

    // The input line; its aria-label reads it aloud.
    function renderInput(screenData) {
      const prefix = variablePrefix(screenData);
      drawInput(elements.input, {
        units: screenData.units,
        cursor: screenData.cursor,
        continues: !screenData.justEvaluated,
        prefix,
        ansText: screenData.inputAns,
      });
      const drawn = [...elements.input.querySelectorAll('.unit')];
      let spoken = drawn.map(spokenText).join(' ');
      if (screenData.units.length === 0) {
        spoken = ui.texts.display.empty;
      }
      const label = `${ui.texts.display.input}: ${prefix}${spoken}`;
      elements.input.setAttribute('aria-label', label);
    }

    // Both equations of a conversion in the same size, made smaller until each side fits
    // into its half of the line. If even the smallest size is too large, each line is
    // centred as a whole, so that nothing of a number is cut off.
    function fitEquations(lines) {
      const sides = [];
      for (const line of lines) {
        line.style.fontSize = '';
        line.classList.remove('wrap', 'loose');
        sides.push(...line.querySelectorAll('.equation-from, .equation-to'));
      }
      const isCut = () => sides.some((side) => side.scrollWidth > side.clientWidth);
      let size = parseFloat(getComputedStyle(lines[0]).fontSize);
      while (isCut() && size > SMALLEST_FORMULA_PIXELS) {
        size -= 1;
        for (const line of lines) {
          line.style.fontSize = `${size}px`;
        }
      }
      if (isCut()) {
        for (const line of lines) {
          line.classList.add('loose');
        }
      }
    }

    // A unit conversion as two equations, "5 mi = 8,04672 km" above
    // "5 km = 3,10685596119 mi": the typed value with one unit of the pair, the result
    // with the other. The equals signs stand in the middle, one above the other.
    function renderConversion(formula) {
      const [typed] = formula.values;
      const [first, second] = formula.results;
      elements.input.removeAttribute('aria-label');
      // A result is named by its unit; the typed value was read in the other one.
      drawEquation(elements.input, typed, second.symbol, first);
      drawEquation(elements.result, typed, first.symbol, second);
      elements.input.classList.add('equation');
      elements.result.className = 'result final two equation';
      fitEquations([elements.input, elements.result]);
      announce(`${elements.input.textContent}; ${elements.result.textContent}`);
    }

    // Under a formula with two results, the first one is in the input line and both
    // have the same size. A unit conversion is written as two equations.
    function renderFormulaResults(formula) {
      if (formula.area === CONVERSION_AREA) {
        renderConversion(formula);
        return;
      }
      const { results } = formula;
      const shown = [...results];
      const last = shown.pop();
      elements.input.replaceChildren();
      elements.input.removeAttribute('aria-label');
      if (shown.length > 0) {
        drawNamedResult(elements.input, shown[0], false);
      }
      drawNamedResult(elements.result, last, true);
      elements.result.className = 'result final';
      elements.result.classList.toggle('two', results.length > 1);
      // The input line has only one line, so it may become as small as the formula above it.
      fitText(elements.input, SMALLEST_FORMULA_PIXELS);
      fitText(elements.result);
      const lines = [elements.input.textContent, elements.result.textContent];
      announce(lines.filter((line) => line !== '').join('; '));
    }

    // The formula above the input line, scrolled to the variable asked for.
    function renderFormula(formula, draftingFormula) {
      elements.formula.replaceChildren();
      // fitFormula may have made the formula before smaller: the size goes back first.
      elements.formula.style.fontSize = '';
      if (draftingFormula) {
        elements.formula.textContent = ui.texts.formulas.newFormula;
      }
      if (formula === null) {
        return;
      }
      ui.drawFormula(elements.formula, formula);
      fitFormula(elements.formula);
      const current = elements.formula.querySelector('.current');
      if (current !== null) {
        bringIntoView(elements.formula, current);
      } else {
        elements.formula.scrollLeft = 0;
      }
    }

    // The place of a that is not typed yet: the small "a" of a root or logarithm sign, or
    // else an "a" before the sign, as in a^10.
    function markPlace(sign) {
      if (sign.textContent.includes(INDEX_PLACE)) {
        sign.classList.add('asking');
        return sign;
      }
      const place = createSpan('asked', ASKED_NAME);
      sign.before(place);
      return place;
    }

    // While a root, logarithm or power asks for its value a: the whole input in the line of
    // the formula. What is typed for a is marked there, or else its place.
    function renderQuestion(question, ansText) {
      drawUnits(elements.formula, question.units, ansText);
      const drawn = [...elements.formula.querySelectorAll('.unit')];
      const typed = drawn.slice(question.start, question.sign);
      for (const element of typed) {
        element.classList.add('asked');
      }
      let first = typed[0];
      if (typed.length === 0) {
        first = markPlace(drawn[question.sign]);
      }
      fitFormula(elements.formula);
      bringIntoView(elements.formula, first);
    }

    // Screen readers hear results and errors, but not every preview.
    function announce(text) {
      if (text !== announced) {
        announced = text;
        elements.announcer.textContent = text;
      }
    }

    // The result line: a result, a preview, a hint or an error.
    function renderResult(result) {
      if (result.kind === 'error') {
        elements.result.textContent = errorText(result);
      } else if (result.kind === 'hint') {
        elements.result.textContent = ui.texts.formulas.draftHint;
      } else if (result.text) {
        drawResult(elements.result, result.text);
      } else {
        elements.result.textContent = '';
      }
      elements.result.className = `result ${result.kind}`;
      fitText(elements.result);
    }

    // What screen readers hear: a result or an error, else the value that is asked for, e.g.
    // "b = ". The same text is not announced twice, so typing a value does not repeat the
    // question, and drawing the same picture again does not clear it.
    function announceState(screenData) {
      const { formula, result } = screenData;
      if (formula !== null && formula.results !== null && result.kind !== 'error') {
        // The results of a formula were announced when they were drawn.
        return;
      }
      if (result.kind === 'final' || result.kind === 'error') {
        announce(elements.result.textContent);
        return;
      }
      announce(variablePrefix(screenData));
    }

    elements.input.addEventListener('click', placeCursor);

    /** @param {object} screenData what to show, see buildScreenData in app.js */
    function render(screenData) {
      const { formula, draftingFormula, question, result } = screenData;
      renderIndicators(screenData);
      renderFormula(formula, draftingFormula);
      if (question !== null) {
        renderQuestion(question, screenData.inputAns);
      }
      // Results may have made the input line smaller, or an equation of it.
      elements.input.style.fontSize = '';
      elements.input.classList.remove('wrap', 'equation', 'loose');
      if (formula !== null && formula.results !== null && result.kind !== 'error') {
        renderFormulaResults(formula);
      } else {
        renderInput(screenData);
        renderResult(result);
      }
      announceState(screenData);
    }

    return { render };
  }

  ui.unitText = unitText;
  ui.createCaret = createCaret;
  ui.drawUnits = drawUnits;
  ui.drawValue = drawValue;
  ui.valueElement = valueElement;
  ui.touchesNeighbour = touchesNeighbour;
  ui.createDisplay = createDisplay;
})();
