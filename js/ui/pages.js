/*
 * Geckulator - ui: the pages of the middle field
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: shows one page of the middle field and changes it with a swipe, or with the
 * mouse by dragging; after a key it goes back to the start page, except after a digit
 * of HEX. STO waits for a variable key, and the variable keys and MR show their values.
 * Not here: which keys are on a page (keys.js), no calculation.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // A finger or mouse that moves at least this far changes the page.
  const SWIPE_PIXELS = 30;
  // The page that comes when the field is pulled to the right, left, down or up.
  const PAGE_FOR = { right: 'left', left: 'right', down: 'memory', up: 'complex' };
  const OPPOSITE = { right: 'left', left: 'right', down: 'up', up: 'down' };
  const PAGES = ['start', 'left', 'right', 'memory', 'complex'];
  // The classes that let a page slide in, by the side it comes from.
  const SLIDES = ['from-right', 'from-left', 'from-down', 'from-up'];

  // Where the finger moved: "left", "right", "up" or "down".
  function directionOf(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) {
        return 'right';
      }
      return 'left';
    }
    if (dy > 0) {
      return 'down';
    }
    return 'up';
  }

  // The page after pulling "direction" on "page".
  function nextPage(page, direction) {
    // Pulling back to where the page came from.
    if (page === PAGE_FOR[OPPOSITE[direction]]) {
      return 'start';
    }
    return PAGE_FOR[direction];
  }

  /**
   * Creates the middle field.
   * @param {object} options
   * @param {Element} options.field where the keys of a page are shown
   * @param {Element} options.switches gets one button per page, for the computer
   *   keyboard and screen readers
   * @param {function(object)} options.onKey called with a key of ui.keys
   * @param {function(string)} options.onStore called with the variable to store into
   * @returns {{redraw: function(), showStart: function(), cancelStore: function(),
   *            update: function(object)}}
   */
  function createPages({ field, switches, onKey, onStore }) {
    let page = 'start';
    // STO was pressed and waits for a variable key.
    let storing = false;
    let screenData = null;
    let pressStart = null;
    // The click after a swipe must not press a key.
    let swallowClick = false;

    function keyButton(id) {
      return field.querySelector(`[data-key="${id}"]`);
    }

    // Marks STO while it waits for a variable key.
    function showStoring() {
      field.classList.toggle('storing', storing);
      const store = keyButton('store');
      if (store !== null) {
        store.setAttribute('aria-pressed', String(storing));
      }
    }

    // A second line on a key, such as the value of a variable.
    function showValue(id, text) {
      const button = keyButton(id);
      if (button === null || text === null) {
        return;
      }
      const name = document.createElement('span');
      name.textContent = button.dataset.label;
      const value = document.createElement('span');
      value.className = 'key-value';
      ui.drawValue(value, text);
      button.replaceChildren(name, value);
      button.setAttribute('aria-label', `${ui.texts.keyNames[id]}: ${value.textContent}`);
    }

    // The number format decides which keys are locked, e.g. the digits of HEX.
    function numberFormat() {
      if (screenData === null) {
        return 'normal';
      }
      return screenData.numberFormat;
    }

    // Writes the values on the variable keys and on MR.
    function showValues() {
      ui.showLocked(field, numberFormat());
      if (screenData === null) {
        return;
      }
      for (const variable of screenData.variables) {
        showValue(`variable${variable.name}`, variable.text ?? '–');
      }
      showValue('memoryRecall', screenData.memory.text);
    }

    // The keys of the current page.
    function draw() {
      ui.renderKeys(field, ui.keys.pages[page], ui.keyColumns.page, press);
      for (const button of field.children) {
        button.dataset.label = button.textContent;
      }
      field.dataset.page = page;
      showValues();
      showStoring();
    }

    function show(name) {
      page = name;
      storing = false;
      draw();
    }

    // Comes in from the side it was pulled from.
    function slide(name, direction) {
      show(name);
      field.classList.remove(...SLIDES);
      // Reading the size restarts the animation.
      void field.offsetWidth;
      field.classList.add(`from-${OPPOSITE[direction]}`);
    }

    // A key of the middle field; STO waits here for a variable key.
    function press(key) {
      if (ui.isLocked(key, numberFormat())) {
        return;
      }
      if (key.action[0] === 'storeMode') {
        storing = !storing;
        showStoring();
        return;
      }
      if (storing && key.id.startsWith('variable')) {
        onStore(key.action[1]);
      } else {
        onKey(key);
      }
      if (key.keepPage) {
        storing = false;
        showStoring();
      } else if (page !== 'start') {
        show('start');
      }
    }

    // Notes where a swipe may start.
    function pointerDown(event) {
      swallowClick = false;
      // Left button or finger, or right button as in the lists.
      if (event.button === 0 || event.button === 2) {
        pressStart = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
      }
    }

    // On the window, so that a swipe may end outside the field.
    function pointerUp(event) {
      if (pressStart === null || event.pointerId !== pressStart.pointer) {
        return;
      }
      const dx = event.clientX - pressStart.x;
      const dy = event.clientY - pressStart.y;
      pressStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PIXELS) {
        return;
      }
      swallowClick = true;
      const direction = directionOf(dx, dy);
      const next = nextPage(page, direction);
      if (next !== page) {
        slide(next, direction);
      }
    }

    // Swallows the click at the end of a swipe. A click from the keyboard has detail 0 and is
    // never swallowed.
    function click(event) {
      if (swallowClick && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      swallowClick = false;
    }

    // Buttons for the pages, for the computer keyboard and screen readers.
    function createSwitches() {
      const buttons = PAGES.map((name) => {
        const button = ui.createButton('page-switch', ui.texts.pages[name], () => show(name));
        button.dataset.page = name;
        return button;
      });
      switches.replaceChildren(...buttons);
    }

    // Otherwise the page would slide in again each time the keys come back.
    field.addEventListener('animationend', (event) => {
      if (event.target === field) {
        field.classList.remove(...SLIDES);
      }
    });
    field.addEventListener('pointerdown', pointerDown);
    // After a fast swipe Chrome waits for the end of a scroll that touch-action does not even
    // allow, and sends no click for the next tap. Without scrolling there is nothing to wait for.
    field.addEventListener('touchmove', (event) => event.preventDefault(), { passive: false });
    // "true": before the click reaches the key.
    field.addEventListener('click', click, true);
    field.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('pointerup', pointerUp);
    window.addEventListener('pointercancel', () => {
      pressStart = null;
    });
    // The end of a press in another window or tab does not arrive here.
    window.addEventListener('blur', () => {
      pressStart = null;
    });
    // Every new press ends the waiting for the click of the last swipe, also beside the field.
    document.addEventListener('pointerdown', () => {
      swallowClick = false;
    }, true);

    return {
      // In the current language.
      redraw() {
        createSwitches();
        draw();
      },
      showStart() {
        if (page !== 'start') {
          show('start');
        }
      },
      // A variable typed on the computer keyboard after STO; returns true if it was taken.
      storeTyped([name, unit]) {
        const isVariable = keyButton(`variable${unit}`) !== null;
        if (!storing || name !== 'insert' || !isVariable) {
          return false;
        }
        onStore(unit);
        show('start');
        return true;
      },
      // The explanation of a held key is shown: moving away is no swipe any more.
      forgetSwipe() {
        pressStart = null;
      },
      // Any other key ends STO.
      cancelStore() {
        storing = false;
        showStoring();
      },
      update(newScreenData) {
        screenData = newScreenData;
        showValues();
      },
    };
  }

  ui.createPages = createPages;
})();
