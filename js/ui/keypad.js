/*
 * Geckulator - ui: drawing keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: makes a button for every key of a table and shows a key as pressed.
 * Not here: no calculation; what a key does is decided by the caller.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const PRESSED_MILLISECONDS = 120;
  // Longer labels get a smaller font.
  const LONGEST_NORMAL_LABEL = 5;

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

  function createButton(key, onPress) {
    const label = labelOf(key);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `key key-${key.kind}`;
    if (label.length > LONGEST_NORMAL_LABEL) {
      button.classList.add('key-long');
    }
    button.textContent = label;
    button.dataset.key = key.id;
    // Held, it shows an explanation, see help.js.
    button.dataset.help = key.id;
    button.dataset.action = key.action.join(' ');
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
    container.replaceChildren(...keys.map((key) => createButton(key, onPress)));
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

  ui.keepFocus = keepFocus;
  ui.renderKeys = renderKeys;
  ui.flashKey = flashKey;
})();
