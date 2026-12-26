/*
 * Geckulator - ui: drawing keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: makes a button for every key of a table, shows a key as pressed or as locked
 * in HEX or outside of it, and draws the ✕ of closing and removing and the grey "0x".
 * Not here: no calculation; what a key does is decided by the caller.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const PRESSED_MILLISECONDS = 120;
  // Longer labels get a smaller font, very long ones an even smaller one.
  const LONGEST_NORMAL_LABEL = 4;
  const LONGEST_LONG_LABEL = 8;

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

  // The button for an entry of ui.keys, see keys.js.
  function createKey(key, onPress) {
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
    if (key.prefix) {
      button.prepend(hexMark());
    }
    button.dataset.key = key.id;
    // Held, it shows an explanation, see help.js.
    button.dataset.help = key.id;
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
   */
  function renderKeys(container, keys, columns, onPress) {
    container.style.setProperty('--columns', String(columns));
    container.replaceChildren(...keys.map((key) => createKey(key, onPress)));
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
   * @param {boolean} inHex true in HEX
   * @returns {boolean} true if the key does nothing now
   */
  function isLocked(key, inHex) {
    return (key.base === 'hex' && !inHex) || (key.base === 'decimal' && inHex);
  }

  /**
   * Marks the keys that do nothing now; the CSS greys them.
   * @param {Element} container a grid of keys
   * @param {boolean} inHex true in HEX
   */
  function showLocked(container, inHex) {
    for (const button of container.querySelectorAll('[data-base]')) {
      const locked = isLocked({ base: button.dataset.base }, inHex);
      button.setAttribute('aria-disabled', String(locked));
    }
  }

  ui.isLocked = isLocked;
  ui.showLocked = showLocked;
  ui.keepFocus = keepFocus;
  ui.boxedCross = boxedCross;
  ui.hexMark = hexMark;
  ui.renderKeys = renderKeys;
  ui.flashKey = flashKey;
})();
