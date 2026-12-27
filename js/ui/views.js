/*
 * Geckulator - ui: views in place of the keys
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the constants, the history, the formulas and the guide show in place of the
 * keys, with a ✕ key, and scroll with a swipe or with the right mouse button held down.
 * Guide and formulas have tabs.
 * Not here: what they show (constants.js, history.js, formulas.js, guide.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // event.button of the right mouse button.
  const RIGHT_BUTTON = 2;

  // Holding the right mouse button and moving the mouse scrolls the list, like a swipe
  // on a touch screen.
  function scrollWithRightButton(area) {
    let drag = null;
    area.addEventListener('contextmenu', (event) => event.preventDefault());
    area.addEventListener('pointerdown', (event) => {
      const list = area.querySelector('.scrolls');
      if (event.button !== RIGHT_BUTTON || list === null) {
        return;
      }
      drag = { list, startY: event.clientY, startScrollTop: list.scrollTop };
      area.setPointerCapture(event.pointerId);
      area.classList.add('dragging');
    });
    area.addEventListener('pointermove', (event) => {
      if (drag !== null) {
        drag.list.scrollTop = drag.startScrollTop - (event.clientY - drag.startY);
      }
    });
    // Comes at the end of every drag, also if the browser cancels it.
    area.addEventListener('lostpointercapture', () => {
      drag = null;
      area.classList.remove('dragging');
    });
  }

  /**
   * After a click has changed what lies below the mouse, the second click of a double click
   * must not press it.
   */
  function ignoreSecondClick() {
    document.addEventListener('click', (event) => {
      if (event.detail > 1) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, { capture: true, once: true });
  }

  /**
   * A button that keeps the focus where it is when clicked.
   * @param {string} className
   * @param {string} text
   * @param {function()} onClick
   * @returns {Element} the button
   */
  function createButton(className, text, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    ui.keepFocus(button);
    button.addEventListener('click', onClick);
    return button;
  }

  /**
   * @param {string} text
   * @param {boolean} selected true for the tab that is shown
   * @param {function()} onClick
   * @returns {Element} a tab of createTabHeader
   */
  function createTab(text, selected, onClick) {
    const button = createButton('tab', text, onClick);
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', String(selected));
    return button;
  }

  /**
   * @param {function()} onClose
   * @returns {Element} a ✕ key with a name for screen readers
   */
  function createCloseButton(onClose) {
    const close = createButton('key key-danger view-close', '', onClose);
    close.setAttribute('aria-label', ui.texts.views.close);
    close.title = ui.texts.views.close;
    close.dataset.help = 'viewClose';
    close.append(ui.boxedCross());
    return close;
  }

  /**
   * The first row of a view with tabs, with ✕ at the right, where the key that opened
   * the view was.
   * @param {Element[]} tabs made with createTab
   * @param {function()} onClose
   * @returns {Element}
   */
  function createTabHeader(tabs, onClose) {
    const list = document.createElement('div');
    list.className = 'tab-list';
    list.setAttribute('role', 'tablist');
    list.append(...tabs);
    const header = document.createElement('div');
    header.className = 'tab-header';
    header.append(list, createCloseButton(onClose));
    return header;
  }

  // Inside the Android app (folder android/) the page says whether a view is open, so that the
  // back gesture of the system closes the view and does not leave the app. Elsewhere nobody
  // listens.
  function tellApp(message) {
    if (window.geckulatorApp !== undefined) {
      window.geckulatorApp.postMessage(message);
    }
  }

  /**
   * Creates a view. A button that should keep the keyboard focus when the view is
   * drawn again has a name in data-focus.
   * @param {object} options
   * @param {Element} options.container filled while the view is open
   * @param {Element} options.keypad hidden while the view is open
   * @param {function(): Element} options.openKey the key that opens it, gets the focus back
   * @param {function(): Element[]} options.draw the content, with a ✕ of class view-close
   * @returns {{open: function(), close: function(), isOpen: function(), redraw: function()}}
   */
  function createView({ container, keypad, openKey, draw }) {
    function isOpen() {
      return !container.hidden;
    }

    function fill() {
      container.replaceChildren(...draw());
    }

    function focusClose() {
      container.querySelector('.view-close').focus({ preventScroll: true });
    }

    function open() {
      // Only a key pressed with the computer keyboard has the focus, see keepFocus. Then
      // the focus goes on to ✕; after a tap, a ring around ✕ would look like a choice.
      const focused = keypad.contains(document.activeElement);
      fill();
      keypad.hidden = true;
      container.hidden = false;
      if (focused) {
        focusClose();
      }
      tellApp('view-open');
    }

    // After a choice the focus goes to the input line, so that Enter means "=" there; otherwise
    // it goes back to the key that opened the view.
    function close({ chosen = false } = {}) {
      const hadFocus = container.contains(document.activeElement);
      container.hidden = true;
      container.replaceChildren();
      keypad.hidden = false;
      tellApp('view-closed');
      ignoreSecondClick();
      if (hadFocus && chosen) {
        document.getElementById('input').focus({ preventScroll: true });
      } else if (hadFocus) {
        openKey().focus({ preventScroll: true });
      }
    }

    // Draws an open view again; the list stays where it was scrolled to.
    function redraw() {
      if (!isOpen()) {
        return;
      }
      let focusName = null;
      if (container.contains(document.activeElement)) {
        focusName = document.activeElement.dataset.focus || '';
      }
      const list = container.querySelector('.scrolls');
      let scrollTop = 0;
      if (list !== null) {
        scrollTop = list.scrollTop;
      }
      fill();
      const newList = container.querySelector('.scrolls');
      if (newList !== null) {
        newList.scrollTop = scrollTop;
      }
      if (focusName !== null) {
        const sameButton = container.querySelector(`[data-focus="${focusName}"]`);
        if (sameButton !== null) {
          sameButton.focus({ preventScroll: true });
        } else {
          focusClose();
        }
      }
    }

    scrollWithRightButton(container);

    return { open, close, isOpen, redraw };
  }

  ui.ignoreSecondClick = ignoreSecondClick;
  ui.createButton = createButton;
  ui.createTab = createTab;
  ui.createCloseButton = createCloseButton;
  ui.createTabHeader = createTabHeader;
  ui.createView = createView;
})();
