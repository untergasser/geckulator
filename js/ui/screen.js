/*
 * Geckulator - ui: the whole screen
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: builds keys, display, the middle field, the views (cons, history, formulas,
 * guide), the explanations, keyboard and update banner. It offers render(screenData) to show
 * a new state and showLanguage(setting) to write all texts in the language of the user.
 * Not here: no calculation and no stored data; app.js provides what to show.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // The main address of the app, for the guide. Copies on other sites name it too.
  const WEB_ADDRESS = 'https://www.geckulator.com/';
  // The version number of the app, shown under "Info". It is copied from package.json by
  // node tools/update-version.js and is not the VERSION of service-worker.js.
  const APP_VERSION = '1.1.0';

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
    document.title = texts.appTitle;
    byId('display').setAttribute('aria-label', texts.display.area);
    byId('cursor-left').setAttribute('aria-label', texts.display.cursorLeft);
    byId('cursor-right').setAttribute('aria-label', texts.display.cursorRight);
    byId('keys-top').setAttribute('aria-label', texts.display.settingKeys);
    byId('keys-page').setAttribute('aria-label', texts.display.functionKeys);
    byId('keys-numbers').setAttribute('aria-label', texts.display.numberKeys);
    byId('update-text').textContent = texts.update.text;
    byId('update-button').textContent = texts.update.reload;
    byId('update-close').replaceChildren(ui.boxedCross());
    byId('update-close').setAttribute('aria-label', texts.views.close);
    byId('link-legal-notice').textContent = texts.legal.notice;
    byId('link-privacy').textContent = texts.legal.privacy;
  }

  // The digits 0 to 9 as lowered signs.
  const LOWERED_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

  // What the key of the number format shows: the format and, lowered, the places behind the
  // comma that the display rounds to, e.g. "NORM₂". HEX has no such places.
  function formatLabel(screenData) {
    const label = ui.texts.display.formats[screenData.numberFormat];
    if (screenData.places === null || screenData.numberFormat === 'hex') {
      return label;
    }
    return `${label}${LOWERED_DIGITS[screenData.places]}`;
  }

  // A key of the row above the middle field.
  function topKey(id) {
    return byId('keys-top').querySelector(`[data-key="${id}"]`);
  }

  // In a formula, "=" confirms the value of a variable, and under the results it starts the
  // formula again; in a new formula it saves it. In the question of a root, logarithm or
  // power it confirms the value typed for a.
  function showEqualsKey(formula, draftingFormula, question) {
    const button = byId('keys-numbers').querySelector('[data-key="equals"]');
    let word = null;
    if (formula !== null || question !== null) {
      word = 'enter';
    } else if (draftingFormula) {
      word = 'ok';
    }
    let label = '=';
    let name = ui.texts.keyNames.equals;
    if (word !== null) {
      label = ui.texts.keyLabels[word];
      name = ui.texts.keyNames[word];
    }
    if (question === null && formula !== null && formula.results !== null) {
      name = ui.texts.keyNames.again;
    }
    button.textContent = label;
    button.classList.toggle('key-long', word !== null);
    button.setAttribute('aria-label', name);
    button.title = name;
  }

  // The keys of the settings show what is set.
  function showSetting(id, text) {
    const button = topKey(id);
    const name = `${text}: ${ui.texts.keyNames[id]}`;
    button.textContent = text;
    // The lowered digit of the places behind the comma, see formatLabel.
    ui.styleMarks(button);
    button.setAttribute('aria-label', name);
    button.title = name;
  }

  /**
   * Builds the screen.
   * @param {object} options
   * @param {function(string, ...*)} options.onAction e.g. onAction("insert", "7")
   * @param {object[]} options.constantGroups the constants of the key "cons"
   * @param {function(string): string} options.constantText the value of a constant
   * @param {object[]} options.formulas the formulas of the key "formulas"
   * @returns {{render: function(object), showLanguage: function(string)}}
   */
  function createScreen({ onAction, constantGroups, constantText, formulas }) {
    let lastScreenData = null;
    // Inside the Android app the links below the calculator are left out, see style.css.
    document.documentElement.classList.toggle('in-app', ui.isAndroidApp());
    const keypad = byId('keypad');
    const views = {
      constants: ui.createConstantChoice({
        container: byId('constants'),
        keypad,
        openKey: () => topKey('constants'),
        groups: constantGroups,
        onChoose: (id) => onAction('insertConstant', id),
      }),
      history: ui.createHistoryView({
        container: byId('history'),
        keypad,
        openKey: () => topKey('history'),
        onAction,
      }),
      formulas: ui.createFormulaChoice({
        container: byId('formulas'),
        keypad,
        openKey: () => byId('keys-page').querySelector('[data-key="formulas"]'),
        formulas,
        onAction,
      }),
    };
    const installer = ui.createInstaller({ onChange: () => views.guide.redraw() });
    views.guide = ui.createGuideView({
      container: byId('guide'),
      keypad,
      openKey: () => topKey('guide'),
      onAction,
      webAddress: WEB_ADDRESS,
      appVersion: APP_VERSION,
      installer,
    });
    const display = ui.createDisplay(
      {
        memory: byId('indicator-memory'),
        formula: byId('formula'),
        input: byId('input'),
        result: byId('result'),
        announcer: byId('announcer'),
      },
      onAction,
    );
    const pages = ui.createPages({
      field: byId('keys-page'),
      switches: byId('page-switches'),
      onKey: (key) => handle(...key.action),
      onStore: (name) => onAction('storeVariable', name),
    });

    // The number format that is set, "normal" before the first state is shown.
    function numberFormat() {
      if (lastScreenData === null) {
        return 'normal';
      }
      return lastScreenData.numberFormat;
    }

    function isHex() {
      return numberFormat() === 'hex';
    }

    // In HEX, the digit keys type hexadecimal digits.
    function actionForBase(action) {
      if (isHex() && action[0] === 'insert' && /^[0-9]$/.test(action[1])) {
        return ['insert', `h${action[1]}`];
      }
      return action;
    }

    function closeViews() {
      for (const view of Object.values(views)) {
        if (view.isOpen()) {
          view.close();
        }
      }
    }

    // Only one view at a time; the middle field goes back to its start page.
    function openView(name) {
      closeViews();
      pages.showStart();
      views[name].open();
    }

    // A key or a keyboard key. Views are handled here, everything else by app.js.
    function handle(...action) {
      if (action[0] === 'view') {
        openView(action[1]);
      } else if (action[0] === 'clear' && Object.values(views).some((view) => view.isOpen())) {
        // Escape of the computer keyboard: the key AC is covered.
        closeViews();
      } else if (action[0] === 'closeViews') {
        // "Back" in the Android app (keyboard.js): closes a view and never reaches the key AC.
        closeViews();
      } else {
        onAction(...actionForBase(action));
      }
    }

    // A key above or below the middle field also ends STO.
    function press(key) {
      if (ui.isLocked(key, numberFormat())) {
        return;
      }
      pages.cancelStore();
      handle(...key.action);
    }

    // Writes the keys, also after a change of the language. The digits and operators below
    // are typed slowly by some: they have no explanation, holding them only types.
    function renderKeyBlocks() {
      for (const name of ['top', 'numbers']) {
        const explained = name !== 'numbers';
        const block = byId(`keys-${name}`);
        ui.renderKeys(block, ui.keys[name], ui.keyColumns[name], press, explained);
      }
      pages.redraw();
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
      for (const view of Object.values(views)) {
        view.redraw();
      }
    }

    /** @param {object} screenData what to show, see buildScreenData in app.js */
    function render(screenData) {
      lastScreenData = screenData;
      // Colours the variables A to D, which look like digits in HEX.
      document.querySelector('.app').classList.toggle('hex', isHex());
      ui.showLocked(byId('keys-numbers'), numberFormat());
      display.render(screenData);
      showSetting('angle', screenData.angleMode);
      showSetting('format', formatLabel(screenData));
      showSetting('complexFormat', ui.texts.settings.values[screenData.complexFormat]);
      views.constants.update(screenData.recentConstants);
      views.history.update(screenData.history, screenData.angleMode);
      views.guide.update(screenData.settings);
      pages.update(screenData);
      views.formulas.update(screenData.ownFormulas);
      showEqualsKey(screenData.formula, screenData.draftingFormula, screenData.question);
    }

    setupCursorButtons();
    ui.createHelp({
      box: byId('help'),
      covered: [
        byId('display'),
        keypad,
        byId('constants'),
        byId('history'),
        byId('formulas'),
        byId('guide'),
      ],
      groups: constantGroups,
      constantText,
      currentScreenData: () => lastScreenData,
      onShow: () => pages.forgetSwipe(),
    });
    ui.listenKeyboard({
      isHex,
      onAction: (...action) => {
        ui.flashKey(document.body, action.join(' '));
        if (pages.storeTyped(action)) {
          return;
        }
        pages.cancelStore();
        handle(...action);
      },
    });
    ui.setupUpdates({
      banner: byId('update'),
      button: byId('update-button'),
      closeButton: byId('update-close'),
    });
    // iPhone and iPad show the pressed state of keys only with a touch listener.
    document.addEventListener('touchstart', () => {}, { passive: true });
    // A new size may need a smaller result.
    window.addEventListener('resize', () => {
      if (lastScreenData !== null) {
        display.render(lastScreenData);
      }
    });

    return { render, showLanguage };
  }

  ui.createScreen = createScreen;
})();
