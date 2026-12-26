/*
 * Geckulator - ui: the computer keyboard
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: turns key presses into the same actions as the keys on screen. In HEX, the
 * letters a to f are digits.
 * Not here: no calculation.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Keys that do something else than inserting a unit.
  const ACTION_KEYS = new Map([
    ['Enter', ['equals']],
    ['=', ['equals']],
    ['Backspace', ['delete']],
    ['Delete', ['deleteForward']],
    ['Escape', ['clear']],
    ['ArrowLeft', ['moveCursor', -1]],
    ['ArrowRight', ['moveCursor', 1]],
    ['Home', ['cursorStart']],
    ['End', ['cursorEnd']],
  ]);

  // Keys that insert a unit.
  const UNIT_KEYS = new Map([
    [',', ','],
    ['.', ','],
    ['+', '+'],
    ['-', '−'],
    ['*', '×'],
    ['/', '÷'],
    [':', '÷'],
    ['√', '√('],
    ['p', 'π'],
  ]);
  // These characters are units themselves.
  const SAME_UNIT_KEYS = '0123456789()^%!|;²³ieEABCDXYMπ×÷−∠';
  for (const character of SAME_UNIT_KEYS) {
    UNIT_KEYS.set(character, character);
  }

  // Digits of HEX; in HEX the comma is locked, like its key.
  const HEX_LETTER_PATTERN = /^[a-fA-F]$/;
  const DECIMAL_MARKS = [',', '.'];

  // The action of a typed key, or null.
  function actionFor(key, inHex) {
    if (ACTION_KEYS.has(key)) {
      return ACTION_KEYS.get(key);
    }
    if (inHex && HEX_LETTER_PATTERN.test(key)) {
      return ['insert', `h${key.toUpperCase()}`];
    }
    if (inHex && DECIMAL_MARKS.includes(key)) {
      return null;
    }
    if (UNIT_KEYS.has(key)) {
      return ['insert', UNIT_KEYS.get(key)];
    }
    return null;
  }

  // Ctrl, Alt and the command key belong to the browser. AltGr types characters.
  function hasModifier(event) {
    if (event.getModifierState('AltGraph')) {
      return false;
    }
    return event.ctrlKey || event.metaKey || event.altKey;
  }

  // Enter on a button that has the focus presses this button.
  function pressesFocusedButton(event) {
    const target = event.target;
    return event.key === 'Enter' && target.closest('button') !== null &&
      target.matches(':focus-visible');
  }

  /**
   * Listens to the keyboard.
   * @param {object} options
   * @param {function(string, ...*)} options.onAction
   * @param {function(): boolean} options.isHex true in HEX
   */
  function listenKeyboard({ onAction, isHex }) {
    // "^" is a dead key on German keyboards: it waits for the next key.
    let afterDeadCaret = false;

    // The typed key, or null if it adds nothing. The dead key "^" is typed at once; the system
    // then joins it with the next key: "^" and "2" arrive as "²", "^" and a space as "^".
    function typedKey(event) {
      const waiting = afterDeadCaret;
      afterDeadCaret = false;
      // "Backquote" is the key left of 1, on German keyboards "^".
      if (event.key === 'Dead' && event.code === 'Backquote' && !event.shiftKey) {
        afterDeadCaret = true;
        return '^';
      }
      if (waiting && (event.key === '^' || event.key === ' ')) {
        return null;
      }
      if (waiting && event.key === '²') {
        return '2';
      }
      if (waiting && event.key === '³') {
        return '3';
      }
      return event.key;
    }

    document.addEventListener('keydown', (event) => {
      if (hasModifier(event) || pressesFocusedButton(event)) {
        return;
      }
      const key = typedKey(event);
      if (key === null) {
        return;
      }
      const action = actionFor(key, isHex());
      if (action === null) {
        return;
      }
      // Otherwise "/" opens the quick search of some browsers.
      event.preventDefault();
      onAction(...action);
    });
  }

  ui.listenKeyboard = listenKeyboard;
})();
