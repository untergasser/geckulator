/*
 * Geckulator - ui: the choice of constants
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: "cons" shows the constants in place of the keys: a ✕ key and two rows with
 * the constants used last, then all of them by group. It closes after a choice.
 * The list scrolls with a swipe or with the right mouse button held down.
 * It also knows how a constant is written in the input line.
 * Not here: no values and no stored data; the list comes in, the choice goes out.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const COLUMNS = 6;
  // event.button of the right mouse button.
  const RIGHT_BUTTON = 2;

  // The constants by the unit they insert. π and e are written like their own keys.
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

  function createKey(className, label, onClick) {
    const button = createElement('button', `key ${className}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.title = label;
    ui.keepFocus(button);
    button.addEventListener('click', onClick);
    return button;
  }

  function keyGrid(className) {
    const grid = createElement('div', `keys ${className}`);
    grid.style.setProperty('--columns', String(COLUMNS));
    return grid;
  }

  // Holding the right mouse button and moving the mouse scrolls the list, like a swipe
  // on a touch screen.
  function scrollWithRightButton(area) {
    let drag = null;
    area.addEventListener('contextmenu', (event) => event.preventDefault());
    area.addEventListener('pointerdown', (event) => {
      if (event.button !== RIGHT_BUTTON) {
        return;
      }
      const list = area.querySelector('.constants-list');
      drag = { list, y: event.clientY, scrollTop: list.scrollTop };
      area.setPointerCapture(event.pointerId);
      area.classList.add('dragging');
    });
    area.addEventListener('pointermove', (event) => {
      if (drag !== null) {
        drag.list.scrollTop = drag.scrollTop - (event.clientY - drag.y);
      }
    });
    area.addEventListener('lostpointercapture', () => {
      drag = null;
      area.classList.remove('dragging');
    });
  }

  /**
   * Creates the choice of constants.
   * @param {object} options
   * @param {Element} options.container filled while the choice is open
   * @param {Element[]} options.covered hidden while the choice is open
   * @param {function(): Element} options.openKey the key "cons", gets the focus back
   * @param {object[]} options.groups { id, constants: [{ id, symbol, sub, siUnit, input }] }
   * @param {function(string)} options.onChoose called with the id of a constant
   * @returns {{open: function(), close: function(), isOpen: function(),
   *            update: function(string[])}}
   */
  function createConstantChoice({ container, covered, openKey, groups, onChoose }) {
    const constants = groups.flatMap((group) => group.constants);
    // The ids of the constants used last.
    let recent = [];

    for (const constant of constants) {
      if (constant.input.startsWith('const:')) {
        constantsByUnit.set(constant.input, constant);
      }
    }

    function isOpen() {
      return !container.hidden;
    }

    function close() {
      const hadFocus = container.contains(document.activeElement);
      container.hidden = true;
      container.replaceChildren();
      for (const element of covered) {
        element.hidden = false;
      }
      if (hadFocus) {
        openKey().focus({ preventScroll: true });
      }
    }

    function choose(id) {
      close();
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
      const closeKey = createKey('key-danger constants-close', ui.texts.constants.close, close);
      closeKey.textContent = '✕';
      closeKey.dataset.help = 'constantsClose';
      const used = recent.map((id) => constants.find((constant) => constant.id === id));
      grid.append(closeKey, ...used.map(constantKey));
      return grid;
    }

    function groupList() {
      const list = createElement('div', 'constants-list');
      for (const group of groups) {
        const title = createElement('h3', 'constants-group', ui.texts.constants.groups[group.id]);
        const grid = keyGrid('constants-grid');
        grid.append(...group.constants.map(constantKey));
        list.append(title, grid);
      }
      list.append(createElement('p', 'constants-note', ui.texts.constants.note));
      return list;
    }

    function open() {
      // Only a key pressed with the computer keyboard has the focus, see keepFocus. Then
      // the focus goes on to ✕; after a tap, a ring around ✕ would look like a choice.
      const focused = covered.some((element) => element.contains(document.activeElement));
      container.setAttribute('aria-label', ui.texts.constants.title);
      container.replaceChildren(recentGrid(), groupList());
      for (const element of covered) {
        element.hidden = true;
      }
      container.hidden = false;
      if (focused) {
        container.querySelector('.constants-close').focus({ preventScroll: true });
      }
    }

    /** @param {string[]} ids the constants used last, the newest first */
    function update(ids) {
      recent = ids;
    }

    scrollWithRightButton(container);

    return { open, close, isOpen, update };
  }

  ui.constantOf = constantOf;
  ui.symbolNodes = symbolNodes;
  ui.createConstantChoice = createConstantChoice;
})();
