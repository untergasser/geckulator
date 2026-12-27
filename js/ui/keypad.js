/*
 * Geckulator - ui: drawing keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: makes a button for every key of a table, shows a key as pressed or as locked
 * in HEX or outside of it, and draws the ✕ of closing and removing, the grey "0x" and the
 * raised and lowered signs of labels and units.
 * Not here: no calculation; what a key does is decided by the caller.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const PRESSED_MILLISECONDS = 120;
  // Longer labels get a smaller font, very long ones an even smaller one.
  const LONGEST_NORMAL_LABEL = 4;
  const LONGEST_LONG_LABEL = 8;
  // Signs that fonts draw small: the raised ones such as the x of "aˣ", the lowered ones
  // such as the a of "ₐlog x" and the 3 of "₃√", and the fraction of the key "½⇄0,5".
  // style.css writes them larger, the raised ones on keys also a little higher.
  const MARK_CLASSES = [
    ['mark-raised', 'ˣ²³⁻¹'],
    ['mark-lowered', 'ₐ₀₁₂₃₄₅₆₇₈₉'],
    ['mark-fraction', '½'],
  ];
  const MARK_PATTERN = /([ˣ²³⁻¹]+|[ₐ₀-₉]+|½)/;
  const TEXT_NODE = 3;

  /**
   * Clicking with a mouse or finger must not move the focus, so that Enter on the
   * computer keyboard still means "=" afterwards.
   * @param {Element} element a button
   */
  function keepFocus(element) {
    element.addEventListener('mousedown', (event) => event.preventDefault());
  }

  // What is written on a key: a symbol, or a word of the current language.
  function labelOf(key) {
    if (key.id === 'comma') {
      return ui.texts.decimalMark;
    }
    return ui.texts.keyLabels[key.id] || key.label;
  }

  /**
   * "✕" in a square, so that it does not read as "×".
   * @returns {Element} the symbol, to be put into a button with a name
   */
  function boxedCross() {
    const box = document.createElement('span');
    box.className = 'boxed';
    box.textContent = '✕';
    box.setAttribute('aria-hidden', 'true');
    return box;
  }

  /**
   * @returns {Element} the grey "0x" of HEX
   */
  function hexMark() {
    const mark = document.createElement('span');
    mark.className = 'base-mark';
    mark.textContent = ui.HEX_MARK;
    return mark;
  }

  // The class of a group of marks, by its first sign.
  function markClass(marks) {
    for (const [className, signs] of MARK_CLASSES) {
      if (signs.includes(marks[0])) {
        return className;
      }
    }
    return '';
  }

  // The parts of a text, its raised and lowered signs in elements of their own.
  function markNodes(text) {
    const parts = text.split(MARK_PATTERN).filter((part) => part !== '');
    return parts.map((part) => {
      if (!MARK_PATTERN.test(part)) {
        return part;
      }
      const mark = document.createElement('span');
      mark.className = markClass(part);
      mark.textContent = part;
      return mark;
    });
  }

  /**
   * Puts the raised and lowered signs of an element into elements of their own, so that
   * style.css can write them larger. The text stays the same.
   * @param {Element} element a key or a unit of the input line
   */
  function styleMarks(element) {
    for (const node of [...element.childNodes]) {
      if (node.nodeType === TEXT_NODE) {
        node.replaceWith(...markNodes(node.textContent));
      } else {
        styleMarks(node);
      }
    }
  }

  // The button for an entry of ui.keys, see keys.js. A key that is not explained types also
  // when it is held long, see help.js.
  function createKey(key, onPress, explained) {
    const label = labelOf(key);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `key key-${key.kind}`;
    if (label.length > LONGEST_NORMAL_LABEL) {
      button.classList.add('key-long');
    }
    if (label.length > LONGEST_LONG_LABEL) {
      button.classList.add('key-longest');
    }
    button.textContent = label;
    styleMarks(button);
    if (key.prefix) {
      button.prepend(hexMark());
    }
    button.dataset.key = key.id;
    if (explained) {
      // Held, it shows an explanation, see help.js.
      button.dataset.help = key.id;
    } else {
      button.dataset.hold = 'tap';
    }
    button.dataset.action = key.action.join(' ');
    if (key.base) {
      button.dataset.base = key.base;
    }
    button.setAttribute('aria-label', ui.texts.keyNames[key.id]);
    button.title = ui.texts.keyNames[key.id];
    button.style.gridRow = String(key.row);
    button.style.gridColumn = `${key.col} / span ${key.span}`;
    keepFocus(button);
    button.addEventListener('click', () => onPress(key));
    return button;
  }

  /**
   * Fills a grid element with buttons.
   * @param {Element} container the grid
   * @param {object[]} keys entries of ui.keys
   * @param {number} columns number of columns of the grid
   * @param {function(object)} onPress called with the key when it is pressed
   * @param {boolean} [explained] false: holding a key shows no explanation, it types
   */
  function renderKeys(container, keys, columns, onPress, explained = true) {
    container.style.setProperty('--columns', String(columns));
    container.replaceChildren(...keys.map((key) => createKey(key, onPress, explained)));
  }

  /**
   * Shows the key with this action as pressed for a moment.
   * @param {Element} root where to look for the key
   * @param {string} action e.g. "insert 7" or "equals"
   */
  function flashKey(root, action) {
    for (const button of root.querySelectorAll('.key')) {
      if (button.dataset.action === action) {
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), PRESSED_MILLISECONDS);
      }
    }
  }

  /**
   * @param {{base: (string|undefined)}} key
   * @param {string} numberFormat "normal", "sci", "eng" or "hex"
   * @returns {boolean} true if the key does nothing in this number format
   */
  function isLocked(key, numberFormat) {
    if (key.base === 'hex') {
      return numberFormat !== 'hex';
    }
    if (key.base === 'decimal') {
      return numberFormat === 'hex';
    }
    if (key.base === 'eng') {
      return numberFormat !== 'eng';
    }
    return false;
  }

  /**
   * Marks the keys that do nothing now; the CSS greys them.
   * @param {Element} container a grid of keys
   * @param {string} numberFormat "normal", "sci", "eng" or "hex"
   */
  function showLocked(container, numberFormat) {
    for (const button of container.querySelectorAll('[data-base]')) {
      const locked = isLocked({ base: button.dataset.base }, numberFormat);
      button.setAttribute('aria-disabled', String(locked));
    }
  }

  ui.isLocked = isLocked;
  ui.showLocked = showLocked;
  ui.keepFocus = keepFocus;
  ui.boxedCross = boxedCross;
  ui.hexMark = hexMark;
  ui.styleMarks = styleMarks;
  ui.renderKeys = renderKeys;
  ui.flashKey = flashKey;
})();
