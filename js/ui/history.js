/*
 * Geckulator - ui: the history
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the view of the key "history": the last calculations, to be taken into the
 * input again or removed. A calculation with angles that used another angle mode than
 * the one set now shows that mode.
 * Not here: no calculation; changes are reported with onAction.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Units whose result depends on the angle mode.
  const ANGLE_UNITS = [
    'sin(', 'cos(', 'tan(', 'arcsin(', 'arccos(', 'arctan(', 'arg(', '∠', 'deg', 'rad', 'gon',
  ];

  function createElement(tag, className, ...content) {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...content);
    return element;
  }

  /**
   * Creates the history view.
   * @param {object} options
   * @param {Element} options.container filled while the view is open
   * @param {Element} options.keypad hidden while the view is open
   * @param {function(): Element} options.openKey the key that opens it
   * @param {function(string, ...*)} options.onAction
   * @returns {{open: function(), close: function(), isOpen: function(), redraw: function(),
   *            update: function(object[], string)}} update gets the entries, the newest
   *   first, and the angle mode that is set
   */
  function createHistoryView({ container, keypad, openKey, onAction }) {
    let entries = [];
    let angleMode = null;
    const view = ui.createView({ container, keypad, openKey, draw });

    function removeButton(index) {
      const button = ui.createButton('entry-remove', '', () => {
        onAction('deleteHistory', index);
        ui.ignoreSecondClick();
      });
      button.setAttribute('aria-label', ui.texts.history.remove);
      button.dataset.focus = `remove-${index}`;
      button.append(ui.boxedCross());
      return button;
    }

    // "RAD" for a calculation with angles that used another angle mode than the one set now:
    // taken back into the input, it would give another result. Else nothing.
    function angleMarks(entry) {
      const usesAngle = entry.units.some((unit) => ANGLE_UNITS.includes(unit));
      if (!usesAngle || entry.angleMode === null || entry.angleMode === angleMode) {
        return [];
      }
      return [createElement('span', 'entry-angle', entry.angleMode)];
    }

    // A tap takes the calculation back into the input; ✕ removes it.
    function entryRow(entry, index) {
      const load = ui.createButton('entry-main', '', () => {
        view.close({ chosen: true });
        onAction('loadHistory', index);
      });
      load.dataset.focus = `load-${index}`;
      const expression = createElement('span', 'entry-expression');
      // With the value that Ans had in this calculation.
      ui.drawUnits(expression, entry.units, entry.ansText);
      const value = createElement('span', 'entry-result');
      ui.drawValue(value, `= ${entry.text}`);
      load.append(expression, ...angleMarks(entry), value);
      return createElement('li', 'entry', load, removeButton(index));
    }

    // The entries, or a note that there are none.
    function list() {
      if (entries.length === 0) {
        return createElement('p', 'view-text', ui.texts.history.empty);
      }
      const rows = createElement('ul', 'entries', ...entries.map(entryRow));
      const clear = ui.createButton('view-button danger', ui.texts.history.clear, () =>
        onAction('clearHistory'),
      );
      clear.dataset.focus = 'clear';
      return createElement('div', '', rows, clear);
    }

    // ✕ is where the key "history" was, in the fifth column.
    function header() {
      const title = createElement('h2', 'view-title', ui.texts.history.title);
      return createElement('div', 'view-header', title, ui.createCloseButton(view.close));
    }

    function draw() {
      container.setAttribute('aria-label', ui.texts.history.title);
      return [header(), createElement('div', 'view-content scrolls', list())];
    }

    function update(newEntries, newAngleMode) {
      entries = newEntries;
      angleMode = newAngleMode;
      view.redraw();
    }

    return { open: view.open, close: view.close, isOpen: view.isOpen, redraw: view.redraw, update };
  }

  ui.createHistoryView = createHistoryView;
})();
