/*
 * Geckulator - ui: the computer keyboard
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: turns key presses into the same actions as the keys on screen. In HEX, the
 * letters a to f are digits. "°" is the key "°′″", and ' and " type minutes and seconds.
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
    // Like the key "°′″": the mark that comes next.
    ['°', ['sexagesimal']],
  ]);

  // Keys that insert a unit.
  const UNIT_KEYS = new Map([
    [',', ','],
    ['.', ','],
    ['+', '+'],
    ['-', '−'],
    ['*', '×'],
    // Also the small letter x; the capital X is the variable.
    ['x', '×'],
    ['/', '÷'],
    [':', '÷'],
    ['√', '√('],
    ['p', 'π'],
    // Minutes and seconds of 2°30′15″.
    ["'", '′'],
    ['"', '″'],
  ]);
  // These characters are units themselves.
  const SAME_UNIT_KEYS = '0123456789()^%!|²³ieEABCDXYMπ×÷−∠′″';
  for (const character of SAME_UNIT_KEYS) {
    UNIT_KEYS.set(character, character);
  }

  // Digits of HEX: only small letters, so that the capitals A to D stay variables. In HEX the
  // comma and the "E" of a power of ten are locked, like their keys.
  const HEX_LETTER_PATTERN = /^[a-f]$/;
  const LOCKED_IN_HEX = [',', '.', 'E'];
  // They only change the next key.
  const MODIFIER_KEYS = ['Shift', 'AltGraph', 'CapsLock'];

  // The action of a typed key, or null.
  function actionFor(key, inHex) {
    if (ACTION_KEYS.has(key)) {
      return ACTION_KEYS.get(key);
    }
    if (inHex && HEX_LETTER_PATTERN.test(key)) {
      return ['insert', `h${key.toUpperCase()}`];
    }
    if (inHex && LOCKED_IN_HEX.includes(key)) {
      return null;
    }
    if (UNIT_KEYS.has(key)) {
      return ['insert', UNIT_KEYS.get(key)];
    }
    return null;
  }

  // Ctrl, Alt and the command key belong to the browser. AltGr types characters.
  // On a Mac the option key does, e.g. for "|" on German keyboards.
  function hasModifier(event) {
    if (event.getModifierState('AltGraph')) {
      return false;
    }
    const isMac = navigator.platform.startsWith('Mac');
    return event.ctrlKey || event.metaKey || (event.altKey && !isMac);
  }

  // Enter on a button or link that has the focus presses it.
  function pressesFocusedButton(event) {
    const target = event.target;
    return event.key === 'Enter' && target.closest('button, a') !== null &&
      target.matches(':focus-visible');
  }

  /**
   * Listens to the keyboard.
   * @param {object} options
   * @param {function(string, ...*)} options.onAction
   * @param {function(): boolean} options.isHex true in HEX
   */
  function listenKeyboard({ onAction, isHex }) {
    // "^" is a dead key on many keyboards: it waits for the next key.
    let afterDeadCaret = false;

    // The typed key, or null if it adds nothing. The dead key "^" is typed at once; the system
    // then joins it with the next key: "^" and "2" arrive as "²", "^" and a space as "^".
    function typedKey(event) {
      if (MODIFIER_KEYS.includes(event.key)) {
        // Still waiting: "(" needs Shift, French digits too.
        return null;
      }
      const waiting = afterDeadCaret;
      afterDeadCaret = false;
      // The browser does not say which accent it is. A calculator needs only "^", and its key has
      // another place on every keyboard: left of 1 in German, right of P in French and Spanish.
      if (event.key === 'Dead') {
        if (waiting) {
          // Pressed twice it still means one "^".
          return null;
        }
        afterDeadCaret = true;
        return '^';
      }
      if (waiting && (event.key === '^' || event.key === ' ')) {
        return null;
      }
      if (waiting && (event.key.length === 1 || event.key.startsWith('^'))) {
        // Takes apart what the system joined: "¹" and "^1" are 1, "⁻" is −, "ê" is e.
        return event.key.replace('^', '').normalize('NFKD').charAt(0);
      }
      return event.key;
    }

    document.addEventListener('keydown', (event) => {
      // A held key must not act again: Enter would start a formula over its results or remove one
      // entry after the other, Escape would close a view and then delete the input.
      if (event.repeat && ['Enter', '=', 'Escape'].includes(event.key)) {
        event.preventDefault();
        return;
      }
      // "Back" in the Android app arrives as an Escape that no key has typed (android/). It only
      // closes a view: arriving late, after the view has closed, it must not delete the input.
      if (event.key === 'Escape' && !event.isTrusted) {
        event.preventDefault();
        onAction('closeViews');
        return;
      }
      if (hasModifier(event) || pressesFocusedButton(event)) {
        return;
      }
      const key = typedKey(event);
      if (key === null) {
        if (event.key === ' ') {
          // The space after a dead "^" must not press the button that has the focus.
          event.preventDefault();
        }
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
