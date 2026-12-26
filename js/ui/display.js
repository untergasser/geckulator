/*
 * Geckulator - ui: the display
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: shows the indicators, the input line with its cursor, and the result or
 * an error. Powers of ten are written as ×10 with a raised exponent. A tap on the
 * input line moves the cursor.
 * Not here: no calculation and no formatting of numbers (the texts come in).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Units whose text on screen differs from the unit itself.
  const SHOWN_AS = { '∛(': '³√(', 'ℯ^(': 'e^(', '⏨^(': '10^(', 'ℯ': 'e' };
  const OPERATOR_UNITS = ['+', '−', '×', '÷', '∠', 'nCr', 'nPr', '=', '-', '*', '/'];
  const SIGNS = ['+', '−', '-'];
  const DIGIT = /^[0-9]$/;
  // The power of ten in a formatted value, e.g. "e-20".
  const EXPONENT = /e(-?\d+)/;
  const SMALLEST_RESULT_SIZE = 18;

  /**
   * @param {string} unit e.g. "∛("
   * @returns {string} the text on screen, e.g. "³√("
   */
  function unitText(unit) {
    if (unit === ',') {
      return ui.texts.decimalMark;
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

  // "parts" is a value split at EXPONENT: text, exponent, text, exponent, ...
  function valueNodes(parts) {
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return createPower(part);
      }
      return part;
    });
  }

  /**
   * Draws a formatted value, e.g. for the history.
   * @param {Element} element where to draw
   * @param {string} text e.g. "6,022e23"
   */
  function drawValue(element, text) {
    element.replaceChildren(...valueNodes(text.split(EXPONENT)));
  }

  // The result line. A power of ten at the end goes into a field of fixed width, so
  // that the digits before it stay in place with and without one.
  function drawResult(element, text) {
    const parts = text.split(EXPONENT);
    const field = createSpan('exponent-field', '');
    if (parts.length > 1 && parts[parts.length - 1] === '') {
      parts.pop();
      field.append(createPower(parts.pop()));
    }
    element.replaceChildren(...valueNodes(parts), field);
  }

  // True if the "e" at this position starts an exponent, as in 2e3 but not in 2e.
  function startsExponent(units, parts, index) {
    const afterNumber = /^[0-9,]$/.test(units[index - 1]) && parts[index - 1] !== 'raised';
    let next = index + 1;
    if (SIGNS.includes(units[next])) {
      next += 1;
    }
    return afterNumber && DIGIT.test(units[next]);
  }

  // For every unit: "marker" for the E of a power of ten, shown as ×10, "raised"
  // for the sign and digits of its exponent, else "". This follows read.js.
  function powerParts(units) {
    const parts = units.map(() => '');
    units.forEach((unit, index) => {
      if (unit === 'E' || (unit === 'e' && startsExponent(units, parts, index))) {
        parts[index] = 'marker';
        let next = index + 1;
        if (SIGNS.includes(units[next])) {
          parts[next] = 'raised';
          next += 1;
        }
        while (DIGIT.test(units[next])) {
          parts[next] = 'raised';
          next += 1;
        }
      }
    });
    return parts;
  }

  // A constant such as "N" with the subscript "A". Screen readers hear its name.
  function showConstant(element, constant) {
    element.replaceChildren(...ui.symbolNodes(constant));
    element.classList.add('constant');
    element.lang = 'en';
    const [name] = ui.texts.constants.names[constant.id];
    element.dataset.spoken = name;
  }

  function createUnit(unit, index, part) {
    const element = createSpan('unit', unitText(unit));
    element.dataset.index = String(index);
    const constant = ui.constantOf(unit);
    if (constant !== undefined) {
      showConstant(element, constant);
    }
    if (part === 'marker') {
      element.textContent = '';
      element.append(createTen(), createCaret());
    }
    if (part === 'raised') {
      element.classList.add('raised');
    } else if (OPERATOR_UNITS.includes(unit)) {
      element.classList.add('operator');
    }
    // The constant e, written as in formulas.
    if (unit === 'ℯ') {
      element.classList.add('constant');
    }
    return element;
  }

  /**
   * Draws the units of an expression into an element, e.g. for the history.
   * @param {Element} element where to draw
   * @param {string[]} units the units
   */
  function drawUnits(element, units) {
    const parts = powerParts(units);
    element.replaceChildren(...units.map((unit, index) => createUnit(unit, index, parts[index])));
  }

  function createCursor() {
    const cursor = createSpan('cursor', '');
    cursor.setAttribute('aria-hidden', 'true');
    return cursor;
  }

  // Scrolls a long input line so that the cursor can be seen.
  function showCursor(line, cursor) {
    const margin = 24;
    if (cursor.offsetLeft < line.scrollLeft + margin) {
      line.scrollLeft = cursor.offsetLeft - margin;
    } else if (cursor.offsetLeft > line.scrollLeft + line.clientWidth - margin) {
      line.scrollLeft = cursor.offsetLeft - line.clientWidth + margin;
    }
  }

  // "continues" is false right after "=", when a digit starts a new calculation.
  function drawInput(line, units, cursorPosition, continues) {
    const parts = powerParts(units);
    const elements = units.map((unit, index) => createUnit(unit, index, parts[index]));
    const cursor = createCursor();
    // Inside an exponent, the next digit is raised too.
    if (continues && cursorPosition > 0 && parts[cursorPosition - 1] !== '') {
      cursor.classList.add('raised');
    }
    elements.splice(cursorPosition, 0, cursor);
    line.replaceChildren(...elements);
    showCursor(line, cursor);
  }

  // Makes a long result smaller, and breaks it into lines if it is still too long.
  function fitText(element) {
    element.style.fontSize = '';
    element.classList.remove('wrap');
    let size = parseFloat(getComputedStyle(element).fontSize);
    while (element.scrollWidth > element.clientWidth && size > SMALLEST_RESULT_SIZE) {
      size -= 2;
      element.style.fontSize = `${size}px`;
    }
    if (element.scrollWidth > element.clientWidth) {
      element.classList.add('wrap');
    }
  }

  function errorText(result) {
    const text = ui.texts.errors[result.code] || ui.texts.errors.internal;
    // A function, so that "$" in the detail stays as it is.
    return text.replace('{detail}', () => result.detail);
  }

  /**
   * Creates the display.
   * @param {object} elements the elements of the page
   * @param {function(string, ...*)} onAction for a tap on the input line
   * @returns {{render: function(object)}}
   */
  function createDisplay(elements, onAction) {
    let announced = '';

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

    function renderIndicators(view) {
      const texts = ui.texts.display;
      elements.format.textContent = texts.formats[view.numberFormat];
      // Empty indicators are hidden by the CSS.
      elements.memory.textContent = '';
      if (view.memorySet) {
        elements.memory.textContent = texts.memory;
      }
      elements.complex.textContent = '';
      if (view.complexFormat === 'polar') {
        elements.complex.textContent = texts.polar;
      }
    }

    function renderInput(view) {
      drawInput(elements.input, view.units, view.cursor, view.result.kind !== 'final');
      const drawn = [...elements.input.querySelectorAll('.unit')];
      let spoken = drawn.map((unit) => unit.dataset.spoken || unit.textContent).join(' ');
      if (view.units.length === 0) {
        spoken = ui.texts.display.empty;
      }
      elements.input.setAttribute('aria-label', `${ui.texts.display.input}: ${spoken}`);
    }

    // Screen readers hear results and errors, but not every preview.
    function announce(text) {
      if (text !== announced) {
        announced = text;
        elements.announcer.textContent = text;
      }
    }

    function renderResult(result) {
      if (result.kind === 'error') {
        elements.result.textContent = errorText(result);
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

    function render(view) {
      renderIndicators(view);
      renderInput(view);
      renderResult(view.result);
    }

    return { render };
  }

  ui.unitText = unitText;
  ui.drawUnits = drawUnits;
  ui.drawValue = drawValue;
  ui.createDisplay = createDisplay;
})();
