/*
 * Geckulator - ui: the guide
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the view of the key "guide" with its tabs: how to use the calculator, about
 * the app with its legal pages and licence, the settings (⚙) with resetting, and
 * installing.
 * Not here: the texts (texts.js, license.js) and the way to install (install.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const TABS = ['manual', 'info', 'settings', 'install'];
  // The key id of each tab, for its explanation.
  const TAB_KEYS = {
    manual: 'tabManual',
    info: 'tabInfo',
    settings: 'tabSettings',
    install: 'tabInstall',
  };
  // The settings besides the language, with the values of SETTINGS in js/state/storage.js.
  const SETTING_VALUES = {
    angleMode: ['DEG', 'RAD', 'GON'],
    numberFormat: ['normal', 'sci', 'eng', 'hex'],
    // Places behind the comma that the display rounds to.
    decimals: ['auto', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    complexFormat: ['rect', 'polar'],
  };
  // The legal notice and the privacy policy, also linked below the calculator.
  const LEGAL_PAGES = { notice: 'legal/impressum.html', privacy: 'legal/privacy.html' };
  // "⚙" as a text symbol, not as a coloured picture.
  const GEAR = '⚙\uFE0E';

  function createElement(tag, className, ...content) {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...content);
    return element;
  }

  function paragraph(text) {
    return createElement('p', 'view-text', ui.keepFormulasTogether(text));
  }

  // A sentence below a button of the settings.
  function hint(text) {
    const element = paragraph(text);
    element.classList.add('setting-hint');
    return element;
  }

  function heading(text) {
    return createElement('h3', 'guide-heading', text);
  }

  // A link that opens in a new tab. Without a text it shows its address.
  function link(address, text = address) {
    const element = createElement('a', 'view-link', text);
    element.href = address;
    element.target = '_blank';
    element.rel = 'noopener';
    return element;
  }

  /**
   * Creates the guide view.
   * @param {object} options
   * @param {Element} options.container filled while the view is open
   * @param {Element} options.keypad hidden while the view is open
   * @param {function(): Element} options.openKey the key that opens it
   * @param {function(string, ...*)} options.onAction for the settings
   * @param {string} options.webAddress where the app is published
   * @param {string} options.appVersion e.g. "1.0.0"
   * @param {{kind: function(): string, install: function()}} options.installer
   * @returns {{open: function(), close: function(), isOpen: function(), redraw: function(),
   *            update: function(object)}} update gets the settings
   */
  function createGuideView(options) {
    const { container, keypad, openKey, onAction, webAddress, appVersion, installer } = options;
    let tab = 'manual';
    let settings = null;
    // True while the question before deleting everything is shown.
    let askingReset = false;
    const view = ui.createView({ container, keypad, openKey, draw });

    function manualPage() {
      // [title, paragraph, paragraph, ...]
      return ui.texts.guide.manual.flatMap(([title, ...paragraphs]) =>
        [heading(title), ...paragraphs.map(paragraph)],
      );
    }

    // What the app is, its version, where it is published, who offers it, and the licences.
    function infoPage() {
      const texts = ui.texts.guide.info;
      const legal = ui.texts.legal;
      const license = createElement('pre', 'license', ui.LICENSE_TEXT);
      // The legal text exists only in English.
      license.lang = 'en';
      return [
        heading(ui.texts.appTitle),
        paragraph(texts.about),
        paragraph(`${texts.version} ${appVersion}`),
        heading(texts.web),
        link(webAddress),
        heading(legal.title),
        link(LEGAL_PAGES.notice, legal.notice),
        link(LEGAL_PAGES.privacy, legal.privacy),
        paragraph(legal.language),
        heading(texts.license),
        paragraph(texts.summary),
        paragraph(texts.math),
        license,
      ];
    }

    // A button for one value of a setting.
    function choice(name, value, text, pressed) {
      const button = ui.createButton('choice', text, () => onAction('setSetting', name, value));
      button.dataset.value = value;
      button.dataset.focus = `${name}-${value}`;
      button.setAttribute('aria-pressed', String(pressed));
      return button;
    }

    function settingGroup(title, elements) {
      return createElement('fieldset', 'setting', createElement('legend', '', title), ...elements);
    }

    // With a focus name the button keeps the keyboard focus when drawn again, see views.js.
    function viewButton(className, text, focusName, onClick) {
      const button = ui.createButton(className, text, onClick);
      button.dataset.focus = focusName;
      return button;
    }

    // Shows the question in place of the button.
    function askReset() {
      askingReset = true;
      view.redraw();
      ui.ignoreSecondClick();
      // The question is longer than the key: show both answers.
      container.querySelector('[data-focus="reset-all"]').scrollIntoView({ block: 'nearest' });
    }

    function answerReset(confirmed) {
      askingReset = false;
      if (confirmed) {
        onAction('resetAll');
      }
      view.redraw();
    }

    // The key that deletes everything, or the question before it is done. "Cancel" has the
    // same name as the key, so that the keyboard focus goes there: nothing is lost by Enter.
    function resetAllElements() {
      const texts = ui.texts.settings.reset;
      if (askingReset) {
        return [
          paragraph(texts.question),
          viewButton('view-button danger', texts.yes, 'reset-yes', () => answerReset(true)),
          viewButton('view-button', texts.no, 'reset-all', () => answerReset(false)),
        ];
      }
      return [
        viewButton('view-button danger', texts.all, 'reset-all', askReset),
        hint(texts.allHint),
      ];
    }

    function resetGroup() {
      const texts = ui.texts.settings.reset;
      const toDefaults = viewButton('view-button', texts.defaults, 'reset-defaults', () =>
        onAction('resetSettings'),
      );
      const elements = [toDefaults, hint(texts.defaultsHint), ...resetAllElements()];
      return settingGroup(texts.title, elements);
    }

    // Angle mode, number format, complex numbers, language and resetting.
    function settingsPage() {
      const texts = ui.texts.settings;
      const groups = Object.entries(SETTING_VALUES).map(([name, values]) =>
        settingGroup(texts[name], values.map((value) =>
          // A number of places is its own text.
          choice(name, value, texts.values[value] ?? String(value), settings[name] === value),
        )),
      );
      // "Automatic" follows the language of the browser.
      const followsBrowser = settings.language === 'auto';
      const automatic = choice('language', 'auto', texts.languageAuto, followsBrowser);
      // Each language is named in its own words.
      const languages = Object.entries(ui.LANGUAGES).map(([code, language]) => {
        const button = choice('language', code, language.name, settings.language === code);
        button.lang = language.htmlLang;
        return button;
      });
      const choices = [automatic, ...languages];
      return [...groups, settingGroup(texts.language, choices), resetGroup()];
    }

    // What to do here to install, see install.js.
    function installPage() {
      const texts = ui.texts.install;
      const kind = installer.kind();
      if (kind === 'prompt') {
        const button = ui.createButton('view-button', texts.button, installer.install);
        button.dataset.focus = 'install';
        return [paragraph(texts.prompt), button];
      }
      if (kind === 'file') {
        return [paragraph(texts.file), link(webAddress)];
      }
      // "installed", "apple" or "other".
      return [paragraph(texts[kind])];
    }

    const PAGES = {
      manual: manualPage,
      info: infoPage,
      settings: settingsPage,
      install: installPage,
    };

    function showTab(name) {
      tab = name;
      askingReset = false;
      view.redraw();
      container.querySelector('.scrolls').scrollTop = 0;
    }

    function tabButton(name) {
      const button = ui.createTab(ui.texts.guide.tabs[name], tab === name, () => showTab(name));
      button.dataset.focus = `tab-${name}`;
      button.dataset.help = TAB_KEYS[name];
      if (name === 'settings') {
        button.textContent = GEAR;
        button.classList.add('tab-gear');
        button.setAttribute('aria-label', ui.texts.guide.tabs.settings);
      }
      return button;
    }

    function draw() {
      container.setAttribute('aria-label', ui.texts.guide.title);
      const content = createElement('div', 'view-content scrolls', ...PAGES[tab]());
      content.setAttribute('role', 'tabpanel');
      content.setAttribute('aria-label', ui.texts.guide.tabs[tab]);
      content.dataset.tab = tab;
      // The Android app is installed already: it has no tab for installing.
      const tabs = TABS.filter((name) => name !== 'install' || installer.kind() !== 'app');
      return [ui.createTabHeader(tabs.map(tabButton), view.close), content];
    }

    // Opens at the manual.
    function open() {
      tab = 'manual';
      askingReset = false;
      view.open();
    }

    function update(newSettings) {
      settings = newSettings;
      if (tab === 'settings') {
        view.redraw();
      }
    }

    return { open, close: view.close, isOpen: view.isOpen, redraw: view.redraw, update };
  }

  ui.createGuideView = createGuideView;
})();
