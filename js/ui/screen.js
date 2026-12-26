/*
 * Geckulator - ui: the whole screen
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: builds keys, display, panels, the choice of constants, the explanations,
 * keyboard, install button and update banner. It offers render(view) to show a new
 * state and showLanguage(setting) to write all texts in the language of the user.
 * Not here: no calculation and no stored data; app.js provides the view.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // Where the app is published, for the help on file://.
  const WEB_ADDRESS = 'https://untergasser.github.io/geckulator/';

  function byId(id) {
    return document.getElementById(id);
  }

  // The chosen language. "auto" takes the first language of the browser that the
  // app has, or else English.
  function languageFor(setting) {
    if (ui.LANGUAGES[setting]) {
      return setting;
    }
    for (const wanted of navigator.languages || []) {
      const code = wanted.split('-')[0].toLowerCase();
      if (ui.LANGUAGES[code]) {
        return code;
      }
    }
    return ui.FALLBACK_LANGUAGE;
  }

  // The texts of the fixed parts of the page.
  function setTexts() {
    const texts = ui.texts;
    document.documentElement.lang = texts.htmlLang;
    byId('display').setAttribute('aria-label', texts.display.area);
    byId('cursor-left').setAttribute('aria-label', texts.display.cursorLeft);
    byId('cursor-right').setAttribute('aria-label', texts.display.cursorRight);
    byId('keys-functions').setAttribute('aria-label', texts.display.functionKeys);
    byId('keys-numbers').setAttribute('aria-label', texts.display.numberKeys);
    byId('install').textContent = texts.install.button;
    byId('update-text').textContent = texts.update.text;
    byId('update-button').textContent = texts.update.reload;
  }

  /**
   * Builds the screen.
   * @param {object} options
   * @param {function(string, ...*)} options.onAction e.g. onAction("insert", "7")
   * @param {object[]} options.constantGroups the constants of the key "cons"
   * @param {function(string): string} options.constantText the value of a constant
   * @returns {{render: function(object), showLanguage: function(string)}}
   */
  function createScreen({ onAction, constantGroups, constantText }) {
    let lastView = null;
    const panels = ui.createPanels({
      elements: {
        dialog: byId('panel'),
        title: byId('panel-title'),
        body: byId('panel-body'),
        close: byId('panel-close'),
      },
      onAction,
      webAddress: WEB_ADDRESS,
    });
    const constants = ui.createConstantChoice({
      container: byId('constants'),
      covered: [byId('keys-functions'), byId('keys-numbers')],
      openKey: () => byId('keys-functions').querySelector('[data-key="constants"]'),
      groups: constantGroups,
      onChoose: (id) => onAction('insertConstant', id),
    });
    const display = ui.createDisplay(
      {
        memory: byId('indicator-memory'),
        format: byId('indicator-format'),
        complex: byId('indicator-complex'),
        input: byId('input'),
        result: byId('result'),
        announcer: byId('announcer'),
      },
      onAction,
    );

    // A key or a keyboard key. Panels and the constants are handled here, everything
    // else by app.js.
    function handle(...action) {
      if (action[0] === 'panel') {
        panels.open(action[1]);
      } else if (action[0] === 'constants') {
        constants.open();
      } else if (action[0] === 'clear' && constants.isOpen()) {
        // Escape of the computer keyboard: the key AC is covered.
        constants.close();
      } else {
        onAction(...action);
      }
    }

    function press(key) {
      handle(...key.action);
    }

    function renderKeyBlocks() {
      for (const name of ['top', 'functions', 'numbers']) {
        ui.renderKeys(byId(`keys-${name}`), ui.keys[name], ui.keyColumns[name], press);
      }
    }

    function setupCursorButtons() {
      for (const [id, steps] of [['cursor-left', -1], ['cursor-right', 1]]) {
        ui.keepFocus(byId(id));
        byId(id).addEventListener('click', () => onAction('moveCursor', steps));
      }
    }

    /**
     * Writes all texts and keys in a language, if it is not shown already.
     * @param {string} setting "auto" or a code of ui.LANGUAGES, e.g. "de"
     */
    function showLanguage(setting) {
      const code = languageFor(setting);
      if (code === ui.language) {
        return;
      }
      ui.language = code;
      ui.texts = ui.LANGUAGES[code];
      setTexts();
      renderKeyBlocks();
      // An open choice of constants would keep the old language.
      if (constants.isOpen()) {
        constants.close();
      }
    }

    // The angle key shows the mode that is set.
    function showAngleMode(angleMode) {
      const button = byId('keys-functions').querySelector('[data-key="angle"]');
      const name = `${angleMode}: ${ui.texts.keyNames.angle}`;
      button.textContent = angleMode;
      button.setAttribute('aria-label', name);
      button.title = name;
    }

    function render(view) {
      lastView = view;
      display.render(view);
      showAngleMode(view.angleMode);
      constants.update(view.recentConstants);
      panels.update(view);
    }

    setupCursorButtons();
    ui.createHelp({
      box: byId('help'),
      covered: [byId('display'), byId('keys-functions'), byId('keys-numbers'),
        byId('constants')],
      groups: constantGroups,
      constantText,
      currentView: () => lastView,
    });
    ui.listenKeyboard({
      onAction: (...action) => {
        ui.flashKey(document.body, action.join(' '));
        handle(...action);
      },
      isBlocked: panels.isOpen,
    });
    ui.setupInstall({ button: byId('install'), openPanel: panels.open });
    ui.setupUpdates({ banner: byId('update'), button: byId('update-button') });
    // iPhone and iPad show the pressed state of keys only with a touch listener.
    document.addEventListener('touchstart', () => {}, { passive: true });
    // A new size may need a smaller result.
    window.addEventListener('resize', () => {
      if (lastView !== null) {
        display.render(lastView);
      }
    });

    return { render, showLanguage };
  }

  ui.createScreen = createScreen;
})();
