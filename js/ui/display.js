/*
 * Geckulator - ui: the display
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: shows the indicators, the input line with its cursor, and the result or
 * an error; while a formula is used, the formula, the variable asked for and its
 * results. Powers of ten are written as ×10 with a raised exponent, a fraction result
 * with its bar, a number of HEX with a grey "0x", and each level of brackets has its own
 * colour. A tap on the input line moves the cursor.
 * Not here: no calculation and no formatting of numbers (the texts come in).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Units whose text on screen differs from the unit itself.
  const SHOWN_AS = { '∛(': '³√(', 'ℯ^(': 'e^(', '⏨^(': '10^(', '②^(': '2^(', 'ℯ': 'e' };
  const OPERATOR_UNITS = ['+', '−', '×', '÷', '∠', 'nCr', 'nPr', '=', '-', '*', '/'];
  const SIGNS = ['+', '−', '-'];
  const DIGIT_PATTERN = /^[0-9]$/;
  // The power of ten in a formatted value, e.g. "e-20".
  const EXPONENT_PATTERN = /e(-?\d+)/;
  // A formatted fraction, e.g. "-1⁄3": sign, numerator, denominator.
  const FRACTION_PATTERN = /^(-?)(\d+)⁄(\d+)$/;
  // A digit key of HEX, e.g. "hA".
  const HEX_UNIT_PATTERN = /^h([0-9A-F])$/;
  // Variables that look like digits of HEX.
  const HEX_LIKE_VARIABLE_PATTERN = /^[A-D]$/;
  // Long results and formulas are written smaller, down to these sizes.
  const SMALLEST_RESULT_PIXELS = 18;
  const SMALLEST_FORMULA_PIXELS = 13;
  // Colours for brackets inside brackets, then they start again; see style.css.
  const BRACKET_COLOURS = 4;

  /**
   * @param {string} unit e.g. "∛("
   * @returns {string} the text on screen, e.g. "³√("
   */
  function unitText(unit) {
    if (unit === ',') {
      return ui.texts.decimalMark;
    }
    const hexMatch = HEX_UNIT_PATTERN.exec(unit);
    if (hexMatch !== null) {
      return hexMatch[1];
    }
    return ui.texts.unitNames[unit] || SHOWN_AS[unit] || unit;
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
      const [, sign, numerator, denominator] = fraction;
      element.replaceChildren(
        createSpan('value-sign', sign),
        createStackedFraction(numerator, denominator),
        field,
      );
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
    // The bar of a fraction, with room beside the digits.
    if (unit === '⁄') {
      element.classList.add('slash');
    }
    // The constant e, written as in formulas.
    if (unit === 'ℯ') {
      element.classList.add('constant');
    }
    colourBrackets(element, unit, depth);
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

  /**
   * Draws the units of an expression into an element, e.g. for the history.
   * @param {Element} element where to draw
   * @param {string[]} units the units
   */
  function drawUnits(element, units) {
    element.replaceChildren(...unitElements(units));
  }

  // The elements of all units, with powers of ten, bracket colours and "0x".
  function unitElements(units) {
    const roles = powerRoles(units);
    const depths = bracketDepths(units);
    const elements = units.map((unit, index) =>
      createUnit(unit, index, roles[index], depths[index]),
    );
    markHexNumbers(elements, units);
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
  // "prefix" stands before the input, e.g. "p = " in a formula.
  function drawInput(line, { units, cursor: cursorPosition, continues, prefix }) {
    const roles = powerRoles(units);
    const elements = unitElements(units);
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
  function fitText(element) {
    element.style.fontSize = '';
    element.classList.remove('wrap');
    let size = parseFloat(getComputedStyle(element).fontSize);
    while (element.scrollWidth > element.clientWidth && size > SMALLEST_RESULT_PIXELS) {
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
      } else if (units.length > 0 && event.clientX < units[0].getBoundingClientRect().left) {
        onAction('setCursor', 0);
      } else {
        onAction('setCursor', units.length);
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
      if (formula === null) {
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
      fitText(elements.input);
      fitText(elements.result);
      const spoken = results.map(({ symbol, text }) => `${resultName(symbol)}${text}`);
      announce(spoken.join('; '));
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

    elements.input.addEventListener('click', placeCursor);

    /** @param {object} screenData what to show, see buildScreenData in app.js */
    function render(screenData) {
      const { formula, draftingFormula, result } = screenData;
      renderIndicators(screenData);
      renderFormula(formula, draftingFormula);
      // Results may have made the input line smaller.
      elements.input.style.fontSize = '';
      elements.input.classList.remove('wrap');
      if (formula !== null && formula.results !== null) {
        renderFormulaResults(formula.results);
      } else {
        renderInput(screenData);
        renderResult(result);
      }
    }

    return { render };
  }

  ui.unitText = unitText;
  ui.drawUnits = drawUnits;
  ui.drawValue = drawValue;
  ui.createDisplay = createDisplay;
})();
