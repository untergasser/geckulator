/*
 * Geckulator - ui: the explanation of a held key
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: holding a key or a constant shows what it does, on the side away from the
 * finger and as large as the room there, until it is lifted. The key does not act then.
 * Not here: the texts (texts.js), examples (examples.js) and pictures (drawings.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const HOLD_MILLISECONDS = 500;
  // A finger or mouse that moves further than this scrolls; it does not hold.
  const TOLERANCE_PIXELS = 10;
  // Between the held key and its explanation.
  const GAP_PIXELS = 6;
  // The size of the writing. Below the comfortable size a repeating sentence is left out.
  const LARGEST_TEXT_PIXELS = 26;
  const COMFORTABLE_TEXT_PIXELS = 18;
  const SMALLEST_TEXT_PIXELS = 12;
  const HELD = '[data-help], [data-constant]';

  function createElement(tag, className, ...content) {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...content);
    return element;
  }

  // All digits share one text, all variables another.
  function textId(key) {
    if (key.startsWith('digit')) {
      return 'digit';
    }
    if (key.startsWith('variable')) {
      return 'variable';
    }
    return key;
  }

  function titleOf(key) {
    if (key === 'cursorLeft' || key === 'cursorRight') {
      return ui.texts.display[key];
    }
    if (key === 'constantsClose') {
      return ui.texts.constants.close;
    }
    return ui.texts.keyNames[key];
  }

  // "Example (DEG): sin(30) = 0.5", or nothing.
  function exampleLine(key, angleMode) {
    let example = ui.EXAMPLES[key];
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

  // The value or setting a key is about, as it is now; or null.
  function currentText(key, view) {
    const values = ui.texts.panels.settings.values;
    if (key === 'angle') {
      return view.angleMode;
    }
    if (key === 'format') {
      return values[view.numberFormat];
    }
    if (key === 'complexFormat') {
      return values[view.complexFormat];
    }
    if (key === 'ans') {
      return `Ans = ${view.ans}`;
    }
    if (key.startsWith('memory')) {
      return `M = ${view.memory.text ?? '0'}`;
    }
    if (key.startsWith('variable')) {
      const name = key.slice('variable'.length);
      const variable = view.variables.find((one) => one.name === name);
      return `${name} = ${variable.text ?? ui.texts.panels.variables.empty}`;
    }
    return null;
  }

  function currentLine(key, view) {
    const text = currentText(key, view);
    if (text === null) {
      return [];
    }
    const value = createElement('span', '');
    ui.drawValue(value, text);
    return [createElement('p', 'help-now', `${ui.texts.help.now}: `, value)];
  }

  function keyContent(key, view) {
    const help = ui.texts.help;
    // A new key without a text shows its name only.
    const sentence = createElement('p', 'help-text', help.keys[textId(key)] ?? '');
    // The fraction of sin, cos, tan says it too.
    if (ui.showsRatio(key)) {
      sentence.classList.add('help-optional');
    }
    return [
      createElement('h2', 'help-title', titleOf(key)),
      sentence,
      ...ui.drawingFor(key, help.triangle),
      ...exampleLine(key, view.angleMode),
      ...currentLine(key, view),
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
    const about = createElement('p', 'help-text', text);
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

  // Writes as large as the room allows and returns the size.
  function fitText(box, height) {
    box.style.minHeight = '';
    let size = LARGEST_TEXT_PIXELS;
    box.style.fontSize = `${size}px`;
    while (isTooBig(box, height) && size > SMALLEST_TEXT_PIXELS) {
      size -= 1;
      box.style.fontSize = `${size}px`;
    }
    return size;
  }

  // Fills the room above or below the held key, whichever is higher.
  function place(box, area, button) {
    const key = button.getBoundingClientRect();
    let bottom = area.bottom;
    let height = area.bottom - key.bottom - GAP_PIXELS;
    const above = key.top - GAP_PIXELS - area.top;
    if (above > height) {
      bottom = key.top - GAP_PIXELS;
      height = above;
    }
    box.style.left = `${area.left}px`;
    box.style.width = `${area.width}px`;
    const size = fitText(box, height);
    const sentence = box.querySelector('.help-optional');
    if (sentence !== null && size < COMFORTABLE_TEXT_PIXELS) {
      sentence.hidden = true;
      fitText(box, height);
    }
    box.style.minHeight = `${height}px`;
    // On a very low screen it covers the key rather than leave the screen.
    const highest = window.innerHeight - box.offsetHeight;
    box.style.bottom = `${Math.max(0, Math.min(window.innerHeight - bottom, highest))}px`;
  }

  /**
   * Shows explanations for held keys and constants.
   * @param {object} options
   * @param {Element} options.box where the explanation is shown
   * @param {Element[]} options.covered the display and the blocks of keys
   * @param {object[]} options.groups the constants: { constants: [{ id, symbol, sub, siUnit }] }
   * @param {function(string): string} options.constantText the value of a constant
   * @param {function(): object} options.currentView the view shown on screen
   */
  function createHelp({ box, covered, groups, constantText, currentView }) {
    const constants = groups.flatMap((group) => group.constants);
    let pressed = null;
    // The click after a held key must not act.
    let swallowClick = false;

    function show(button) {
      const id = button.dataset.constant;
      if (id) {
        const constant = constants.find((one) => one.id === id);
        box.replaceChildren(...constantContent(constant, constantText(id)));
      } else {
        box.replaceChildren(...keyContent(button.dataset.help, currentView()));
      }
      // Inside an open panel, or else the panel would cover the explanation.
      const home = button.closest('dialog') || document.body;
      home.append(box);
      // Shown first, so that its height is known.
      box.hidden = false;
      place(box, areaOf(covered), button);
    }

    function release() {
      if (pressed !== null) {
        clearTimeout(pressed.timer);
        pressed = null;
      }
      box.hidden = true;
    }

    function press(event) {
      swallowClick = false;
      const button = event.target.closest(HELD);
      if (button === null || event.button !== 0) {
        return;
      }
      release();
      const timer = setTimeout(() => {
        pressed.shown = true;
        swallowClick = true;
        show(button);
      }, HOLD_MILLISECONDS);
      pressed = { pointer: event.pointerId, x: event.clientX, y: event.clientY, shown: false,
        timer };
    }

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
      if (event.target.closest(HELD) !== null) {
        event.preventDefault();
      }
    }

    document.addEventListener('pointerdown', press, true);
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', lift, true);
    document.addEventListener('pointercancel', lift, true);
    document.addEventListener('click', click, true);
    document.addEventListener('contextmenu', noMenu, true);
    window.addEventListener('blur', release);
  }

  ui.createHelp = createHelp;
})();
