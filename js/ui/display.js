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
 * the number before it gets a times dot. In place of "Ans" the input line shows its value. A
 * tap on the input line moves the cursor.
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
  // Units whose text starts like a number: "10^(", "2^(" and "₃√(".
  const NUMBER_LIKE_UNITS = ['⏨^(', '②^(', '∛('];
  // A value after which one of them would read as a longer number, e.g. 2 and "10^(" as "210^(".
  const BEFORE_NUMBER_LIKE_PATTERN = /^([0-9,]|⁻¹|²|³|°|′|″|deg|rad|gon|i|ℯ|π|[A-Z])$/;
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
  const POSTFIX_UNITS = ['²', '³', '⁻¹', '!', '%', '°', '′', '″', ...ANGLE_UNIT_MARKS];
  // Units that are written raised without being an exponent of ten.
  const RAISED_POSTFIX_UNITS = ['²', '³', '⁻¹'];
  // Long results and formulas are written smaller, down to these sizes.
  const SMALLEST_RESULT_PIXELS = 18;
  const SMALLEST_FORMULA_PIXELS = 13;
  // Colours for brackets inside brackets, then they start again; see style.css.
  const BRACKET_COLOURS = 4;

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
    const startsBefore = before === undefined || before.endsWith('(');
    const freeBefore = startsBefore || VALUE_NEIGHBOURS.includes(before);
    const endsAfter = after === undefined || after === ')';
    const freeAfter = endsAfter || VALUE_NEIGHBOURS.includes(after) ||
      POSTFIX_UNITS.includes(after);
    return !freeBefore || !freeAfter;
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

  // "sin(": the name belongs to the term around it, the bracket to the one inside.
  function colourBrackets(element, unit, depth) {
    if (!unit.endsWith('(')) {
      colourLevel(element, depth);
      return;
    }
    const text = element.textContent;
    const name = createSpan('', text.slice(0, -1));
    colourLevel(name, depth - 1);
    const bracket = createSpan('', '(');
    colourLevel(bracket, depth);
    element.replaceChildren(name, bracket);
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

  // True if a factor without a times sign would read as one with the number before it: 2 and
  // "10^(" as "210^(", 2 and "₃√(" as "2₃√(", the digits 1F of HEX and the variable A as "1FA".
  function needsTimesDot(units, roles, index) {
    const unit = units[index];
    const before = units[index - 1] ?? '';
    const afterHex = HEX_UNIT_PATTERN.test(before);
    if (NUMBER_LIKE_UNITS.includes(unit)) {
      return afterHex || BEFORE_NUMBER_LIKE_PATTERN.test(before);
    }
    // After digits of HEX every name is a factor: a variable, a constant, a function.
    const isName = /^[A-Za-zℯ]/.test(unit) && !HEX_UNIT_PATTERN.test(unit) &&
      !OPERATOR_UNITS.includes(unit) && roles[index] === '';
    return afterHex && isName;
  }

  // True if a unit must not touch the one before it: ² behind the exponent of a power of ten
  // would read as 3×10⁸², a decimal digit behind digits of HEX as one number.
  function standsApart(units, roles, index) {
    const unit = units[index];
    if (RAISED_POSTFIX_UNITS.includes(unit) && roles[index - 1] === 'raised') {
      return true;
    }
    return DIGIT_PATTERN.test(unit) && HEX_UNIT_PATTERN.test(units[index - 1] ?? '');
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
      element.classList.toggle('apart', standsApart(units, roles, index));
      if (separatesWhole(units, roles, index)) {
        // The first bar of a mixed number is written as a space: 2 1⁄3.
        element.textContent = '\u00a0';
        element.classList.add('whole-gap');
      }
      if (units[index] === ANS_UNIT && ansText !== null) {
        showAnsValue(element, ansText, touchesNeighbour(units, index));
      }
    });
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
    bringIntoView(line, cursor);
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

  // Makes a long result smaller, and breaks it into lines if it is still too long.
  function fitText(element, smallest = SMALLEST_RESULT_PIXELS) {
    element.style.fontSize = '';
    element.classList.remove('wrap');
    let size = parseFloat(getComputedStyle(element).fontSize);
    while (element.scrollWidth > element.clientWidth && size > smallest) {
      size -= 2;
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
    // The variable of a formula that was announced last, e.g. "b = ".
    let askedFor = '';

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

    // The variable asked for, e.g. "p = ", or nothing.
    function variablePrefix(formula) {
      // After the last value no variable is asked for.
      if (formula === null || formula.results !== null) {
        return '';
      }
      return resultName(formula.variables[formula.index]);
    }

    // The input line; its aria-label reads it aloud.
    function renderInput(screenData) {
      const prefix = variablePrefix(screenData.formula);
      drawInput(elements.input, {
        units: screenData.units,
        cursor: screenData.cursor,
        continues: screenData.result.kind !== 'final',
        prefix,
        ansText: screenData.inputAns,
      });
      const drawn = [...elements.input.querySelectorAll('.unit')];
      let spoken = drawn.map((unit) => unit.dataset.spoken || unit.textContent).join(' ');
      if (screenData.units.length === 0) {
        spoken = ui.texts.display.empty;
      }
      const label = `${ui.texts.display.input}: ${prefix}${spoken}`;
      elements.input.setAttribute('aria-label', label);
    }

    // Under a formula with two results, the first one is in the input line and both
    // have the same size.
    function renderFormulaResults(results) {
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
      if (result.kind === 'final' || result.kind === 'error') {
        announce(elements.result.textContent);
      } else {
        announce('');
      }
    }

    // Tells screen readers which value of a formula is asked for next, e.g. "b = ".
    function announceVariable(formula) {
      const prefix = variablePrefix(formula);
      if (prefix !== askedFor) {
        askedFor = prefix;
        if (prefix !== '') {
          announce(prefix);
        }
      }
    }

    elements.input.addEventListener('click', placeCursor);

    /** @param {object} screenData what to show, see buildScreenData in app.js */
    function render(screenData) {
      const { formula, draftingFormula, result } = screenData;
      renderIndicators(screenData);
      renderFormula(formula, draftingFormula);
      // Results may have made the input line smaller.
      elements.input.style.fontSize = '';
      elements.input.classList.remove('wrap');
      if (formula !== null && formula.results !== null && result.kind !== 'error') {
        renderFormulaResults(formula.results);
      } else {
        renderInput(screenData);
        renderResult(result);
      }
      announceVariable(formula);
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
