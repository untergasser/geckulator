/*
 * Geckulator - ui: the explanation of a held key
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: holding a key or a constant shows what it does, on the side away from the
 * finger and as large as the room there, until it is lifted. The key does not act then.
 * The keys of the number block and the "?" of a formula have no explanation: holding one of
 * them acts like a tap, so that slow typing works too.
 * Not here: the texts (texts.js), examples (examples.js) and pictures (drawings.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Not longer than the long press of Android (400 ms), after which it sends no click.
  const HOLD_MILLISECONDS = 400;
  // A finger or mouse that moves further than this scrolls; it does not hold.
  const TOLERANCE_PIXELS = 10;
  // Between the held key and its explanation.
  const GAP_PIXELS = 6;
  // The size of the writing.
  const LARGEST_TEXT_PIXELS = 26;
  const SMALLEST_TEXT_PIXELS = 12;
  // With data-hold="tap" a button is not explained: holding it does what a tap does.
  const HOLDABLE_SELECTOR = '[data-help], [data-constant], [data-hold]';
  // The tabs of the guide and the formulas, by their data-help.
  const TAB_TITLES = {
    tabManual: 'manual',
    tabInfo: 'info',
    tabSettings: 'settings',
    tabInstall: 'install',
  };
  const FORMULA_TAB_TITLES = {
    tabMath: 'math',
    tabPhysics: 'physics',
    tabChemistry: 'chemistry',
    tabBiology: 'biology',
    tabUnits: 'units',
    tabOwn: 'own',
  };

  function createElement(tag, className, ...content) {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...content);
    return element;
  }

  /**
   * A formula such as "x² − y² = 1" in a sentence must not break at its signs.
   * @param {string} text
   * @returns {string} the text with non-breaking spaces around them
   */
  function keepFormulasTogether(text) {
    return text.replaceAll(' = ', '\u00a0=\u00a0').replaceAll('² − ', '²\u00a0−\u00a0');
  }

  // All variables share one text, all digits of HEX another.
  function textId(keyId) {
    if (keyId.startsWith('variable')) {
      return 'variable';
    }
    if (keyId.startsWith('hex')) {
      return 'hex';
    }
    return keyId;
  }

  // The heading of an explanation.
  function titleOf(keyId) {
    if (keyId === 'cursorLeft' || keyId === 'cursorRight') {
      return ui.texts.display[keyId];
    }
    if (keyId === 'constantsClose') {
      return ui.texts.constants.close;
    }
    if (keyId === 'viewClose' || keyId === 'explanationClose') {
      return ui.texts.views.close;
    }
    if (TAB_TITLES[keyId]) {
      return ui.texts.guide.tabs[TAB_TITLES[keyId]];
    }
    if (FORMULA_TAB_TITLES[keyId]) {
      return ui.texts.formulas.tabs[FORMULA_TAB_TITLES[keyId]];
    }
    return ui.texts.keyNames[keyId];
  }

  // "Example (DEG): sin(30) = 0.5", or nothing.
  function exampleLine(keyId, angleMode) {
    let example = ui.EXAMPLES[keyId];
    if (!example) {
      return [];
    }
    let title = ui.texts.help.example;
    if (example[angleMode]) {
      example = example[angleMode];
      title = `${title} (${angleMode})`;
    }
    const input = createElement('span', '');
    ui.drawUnits(input, example.units);
    const result = createElement('span', '');
    ui.drawValue(result, example.result.replaceAll('.', ui.texts.decimalMark));
    return [createElement('p', 'help-example', `${title}: `, input, ' = ', result)];
  }

  // True for a key that puts its function around the value before it, such as "sin".
  function isFunctionKey(keyId) {
    const keys = Object.values(ui.keys.pages).flat();
    const key = keys.find((entry) => entry.id === keyId);
    if (key === undefined || key.action[0] !== 'insert') {
      return false;
    }
    const unit = key.action[1];
    return unit.endsWith('(') && unit !== '(';
  }

  // "Type the value first, then the key" for a function key, or nothing.
  function orderLine(keyId) {
    if (!isFunctionKey(keyId)) {
      return [];
    }
    return [createElement('p', 'help-text', ui.texts.help.valueFirst)];
  }

  // The value or setting a key is about, as it is now; or null.
  function currentText(keyId, screenData) {
    const values = ui.texts.settings.values;
    if (keyId === 'angle') {
      return screenData.angleMode;
    }
    if (keyId === 'format') {
      return values[screenData.numberFormat];
    }
    if (keyId === 'complexFormat') {
      return values[screenData.complexFormat];
    }
    if (keyId === 'ans') {
      return `Ans = ${screenData.ans}`;
    }
    if (keyId.startsWith('memory')) {
      return `M = ${screenData.memory.text ?? '0'}`;
    }
    if (keyId.startsWith('variable')) {
      const name = keyId.slice('variable'.length);
      const variable = screenData.variables.find((entry) => entry.name === name);
      return `${name} = ${variable.text ?? ui.texts.variables.empty}`;
    }
    return null;
  }

  // "Now: A = 2", or nothing.
  function currentLine(keyId, screenData) {
    const text = currentText(keyId, screenData);
    if (text === null) {
      return [];
    }
    const value = createElement('span', '');
    ui.drawValue(value, text);
    return [createElement('p', 'help-now', `${ui.texts.help.now}: `, value)];
  }

  // Heading, text, the order of typing, drawing, example and current value of a key.
  function keyContent(keyId, screenData) {
    const help = ui.texts.help;
    return [
      createElement('h2', 'help-title', titleOf(keyId)),
      // A new key without a text shows its name only.
      createElement('p', 'help-text', keepFormulasTogether(help.keys[textId(keyId)] ?? '')),
      ...orderLine(keyId),
      ...ui.drawingFor(keyId, help.triangle),
      ...exampleLine(keyId, screenData.angleMode),
      ...currentLine(keyId, screenData),
    ];
  }

  // "c = 299792458 m/s" and one sentence about it.
  function constantContent(constant, valueText) {
    const [name] = ui.texts.constants.names[constant.id];
    const symbol = createElement('span', 'help-symbol', ...ui.symbolNodes(constant));
    symbol.lang = 'en';
    const number = createElement('span', '');
    ui.drawValue(number, valueText);
    const value = createElement('p', 'help-value', symbol, ' = ', number, ` ${constant.siUnit}`);
    const text = ui.texts.constants.about[constant.id] ?? '';
    const about = createElement('p', 'help-text', keepFormulasTogether(text));
    return [createElement('h2', 'help-title', name), value, about];
  }

  // The rectangle around all of these blocks that can be seen.
  function areaOf(blocks) {
    const shown = blocks.filter((block) => !block.hidden);
    const boxes = shown.map((block) => block.getBoundingClientRect());
    const left = Math.min(...boxes.map((box) => box.left));
    const right = Math.max(...boxes.map((box) => box.right));
    const top = Math.max(0, Math.min(...boxes.map((box) => box.top)));
    const bottom = Math.min(window.innerHeight, Math.max(...boxes.map((box) => box.bottom)));
    return { left, top, bottom, width: right - left };
  }

  // True if the content is higher than the room or a long word sticks out.
  function isTooBig(box, height) {
    const blocks = [...box.querySelectorAll('h2, p, .formula')];
    const sticksOut = blocks.some((block) => block.scrollWidth > block.clientWidth);
    return box.offsetHeight > height || sticksOut;
  }

  // Writes as large as the room allows.
  function fitText(box, height) {
    box.style.minHeight = '';
    let size = LARGEST_TEXT_PIXELS;
    box.style.fontSize = `${size}px`;
    while (isTooBig(box, height) && size > SMALLEST_TEXT_PIXELS) {
      size -= 1;
      box.style.fontSize = `${size}px`;
    }
  }

  // Fills the room above or below the held key, whichever is higher.
  function place(box, area, button) {
    const keyBox = button.getBoundingClientRect();
    let bottom = area.bottom;
    let height = area.bottom - keyBox.bottom - GAP_PIXELS;
    const roomAbove = keyBox.top - GAP_PIXELS - area.top;
    if (roomAbove > height) {
      bottom = keyBox.top - GAP_PIXELS;
      height = roomAbove;
    }
    box.style.left = `${area.left}px`;
    box.style.width = `${area.width}px`;
    fitText(box, height);
    box.style.minHeight = `${height}px`;
    // On a very low screen it covers the key rather than leave the screen.
    const highestBottom = window.innerHeight - box.offsetHeight;
    box.style.bottom = `${Math.max(0, Math.min(window.innerHeight - bottom, highestBottom))}px`;
  }

  /**
   * Shows explanations for held keys and constants.
   * @param {object} options
   * @param {Element} options.box where the explanation is shown
   * @param {Element[]} options.covered the display and the blocks of keys
   * @param {object[]} options.groups the constants: { constants: [{ id, symbol, sub, siUnit }] }
   * @param {function(string): string} options.constantText the value of a constant
   * @param {function(): object} options.currentScreenData what is shown, see buildScreenData
   *   in app.js
   * @param {function()} options.onShow called when an explanation appears
   */
  function createHelp({ box, covered, groups, constantText, currentScreenData, onShow }) {
    const constants = groups.flatMap((group) => group.constants);
    let pressed = null;
    // The click after a held key must not act.
    let swallowClick = false;

    // Writes the explanation and places it beside the button.
    function show(button) {
      const id = button.dataset.constant;
      if (id) {
        const constant = constants.find((entry) => entry.id === id);
        box.replaceChildren(...constantContent(constant, constantText(id)));
      } else {
        box.replaceChildren(...keyContent(button.dataset.help, currentScreenData()));
      }
      // Shown first, so that its height is known.
      box.hidden = false;
      place(box, areaOf(covered), button);
    }

    // Hides the explanation and forgets the press.
    function release() {
      if (pressed !== null) {
        clearTimeout(pressed.timer);
        pressed = null;
      }
      box.hidden = true;
    }

    // Starts the timer of a held key.
    function press(event) {
      swallowClick = false;
      const button = event.target.closest(HOLDABLE_SELECTOR);
      if (button === null || event.button !== 0) {
        return;
      }
      release();
      const timer = setTimeout(() => {
        pressed.shown = true;
        if (button.dataset.hold === 'tap') {
          button.click();
        } else {
          onShow();
          show(button);
        }
        // Set last: the click above has reset it. The click that the browser may send when
        // the key is lifted must not act.
        swallowClick = true;
      }, HOLD_MILLISECONDS);
      pressed = { pointer: event.pointerId, x: event.clientX, y: event.clientY, shown: false,
        timer };
    }

    // A finger that moves away scrolls and does not hold.
    function move(event) {
      if (pressed === null || pressed.shown || event.pointerId !== pressed.pointer) {
        return;
      }
      const distance = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
      if (distance > TOLERANCE_PIXELS) {
        release();
      }
    }

    function lift(event) {
      if (pressed !== null && event.pointerId === pressed.pointer) {
        release();
      }
    }

    // A click from the keyboard has no detail and is never swallowed.
    function click(event) {
      if (swallowClick && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      swallowClick = false;
    }

    // Holding a key on a touch screen would open a menu otherwise.
    function noMenu(event) {
      if (event.target.closest(HOLDABLE_SELECTOR) !== null) {
        event.preventDefault();
      }
    }

    document.addEventListener('pointerdown', press, true);
    document.addEventListener('pointermove', move, true);
    // Reading an explanation, the finger may slip: without this the browser starts to scroll and
    // ends the press.
    document.addEventListener('touchmove', (event) => {
      if (pressed !== null && pressed.shown && event.cancelable) {
        event.preventDefault();
      }
    }, { capture: true, passive: false });
    document.addEventListener('pointerup', lift, true);
    document.addEventListener('pointercancel', lift, true);
    document.addEventListener('click', click, true);
    document.addEventListener('contextmenu', noMenu, true);
    window.addEventListener('blur', release);
  }

  ui.keepFormulasTogether = keepFormulasTogether;
  ui.createHelp = createHelp;
})();
