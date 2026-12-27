/*
 * Geckulator - ui: the choice of constants
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: "cons" shows the constants in place of the keys: a ✕ key and two rows with
 * the constants used last, then all of them by group. It closes after a choice.
 * It also knows how a constant is written in the input line.
 * Not here: no values and no stored data; the list comes in, the choice goes out.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const COLUMNS = 6;

  // The constants by the unit they insert. π, e and i are written like their own keys.
  const constantsByUnit = new Map();

  /**
   * @param {string} unit a unit of the input line
   * @returns {object|undefined} the constant that is written with symbolNodes
   */
  function constantOf(unit) {
    return constantsByUnit.get(unit);
  }

  /**
   * @param {{symbol: string, sub: string}} constant
   * @returns {Array<string|Element>} the symbol with its subscript, to be appended
   */
  function symbolNodes(constant) {
    if (constant.sub === '') {
      return [constant.symbol];
    }
    const sub = document.createElement('sub');
    sub.textContent = constant.sub;
    return [constant.symbol, sub];
  }

  function createElement(tag, className, text = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  }

  // A button that looks like a key.
  function createKey(className, label, onClick) {
    const button = createElement('button', `key ${className}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.title = label;
    ui.keepFocus(button);
    button.addEventListener('click', onClick);
    return button;
  }

  // A grid of keys with six columns.
  function keyGrid(className) {
    const grid = createElement('div', `keys ${className}`);
    grid.style.setProperty('--columns', String(COLUMNS));
    return grid;
  }

  /**
   * Creates the choice of constants.
   * @param {object} options
   * @param {Element} options.container filled while the choice is open
   * @param {Element} options.keypad hidden while the choice is open
   * @param {function(): Element} options.openKey the key "cons", gets the focus back
   * @param {object[]} options.groups { id, constants: [{ id, symbol, sub, siUnit, input }] }
   * @param {function(string)} options.onChoose called with the id of a constant
   * @returns {{open: function(), close: function(), isOpen: function(), redraw: function(),
   *            update: function(string[])}}
   */
  function createConstantChoice({ container, keypad, openKey, groups, onChoose }) {
    const constants = groups.flatMap((group) => group.constants);
    // The ids of the constants used last.
    let recent = [];
    const view = ui.createView({ container, keypad, openKey, draw });

    for (const constant of constants) {
      if (constant.input.startsWith('const:')) {
        constantsByUnit.set(constant.input, constant);
      }
    }

    function choose(id) {
      view.close({ chosen: true });
      onChoose(id);
    }

    // The symbol with a short name below, the full name and the unit as a hint.
    function constantKey(constant) {
      const [name, shortName] = ui.texts.constants.names[constant.id];
      let label = name;
      if (constant.siUnit !== '') {
        label = `${name} (${constant.siUnit})`;
      }
      const button = createKey('key-constant', label, () => choose(constant.id));
      button.dataset.constant = constant.id;
      button.dataset.focus = `constant-${constant.id}`;
      const symbol = createElement('span', 'constant-symbol');
      // Otherwise a Chinese page takes a Chinese font for the letters.
      symbol.lang = 'en';
      symbol.append(...symbolNodes(constant));
      button.append(symbol, createElement('span', 'constant-name', shortName));
      return button;
    }

    // ✕ takes the place of "cons"; the constants used last follow it.
    function recentGrid() {
      const grid = keyGrid('constants-recent');
      grid.setAttribute('role', 'group');
      grid.setAttribute('aria-label', ui.texts.constants.recent);
      const closeKey = createKey('key-danger view-close', ui.texts.views.close, view.close);
      closeKey.append(ui.boxedCross());
      closeKey.dataset.help = 'constantsClose';
      const used = recent.map((id) => constants.find((constant) => constant.id === id));
      grid.append(closeKey, ...used.map(constantKey));
      return grid;
    }

    // All constants by group, in a list that scrolls.
    function groupList() {
      const list = createElement('div', 'constants-list scrolls');
      for (const group of groups) {
        const title = createElement('h3', 'constants-group', ui.texts.constants.groups[group.id]);
        const grid = keyGrid('constants-grid');
        grid.append(...group.constants.map(constantKey));
        list.append(title, grid);
      }
      list.append(createElement('p', 'constants-note', ui.texts.constants.note));
      return list;
    }

    function draw() {
      container.setAttribute('aria-label', ui.texts.constants.title);
      return [recentGrid(), groupList()];
    }

    /** @param {string[]} ids the constants used last, the newest first */
    function update(ids) {
      recent = ids;
    }

    return { open: view.open, close: view.close, isOpen: view.isOpen, redraw: view.redraw, update };
  }

  ui.constantOf = constantOf;
  ui.symbolNodes = symbolNodes;
  ui.createConstantChoice = createConstantChoice;
})();
