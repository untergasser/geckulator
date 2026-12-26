/*
 * Geckulator - ui: the panels
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the panels "More" and "hyp", the menu, the history, the variables, the
 * settings and the help for installing. All use one <dialog> element.
 * Not here: no calculation; changes are reported with onAction.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  function createElement(tag, className = '', text = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  }

  function createButton(className, text, onClick) {
    const button = createElement('button', className, text);
    button.type = 'button';
    ui.keepFocus(button);
    button.addEventListener('click', onClick);
    return button;
  }

  /**
   * Creates the panels.
   * @param {object} options
   * @param {object} options.elements { dialog, title, body, close }
   * @param {function(string, ...*)} options.onAction
   * @param {string} options.webAddress where the app can be installed from
   * @returns {{open: function(string), update: function(object), isOpen: function()}}
   */
  function createPanels({ elements, onAction, webAddress }) {
    // The texts of the current language, set by draw().
    let texts = null;
    let current = null;
    let view = null;

    function close() {
      elements.dialog.close();
    }

    function press(key) {
      close();
      if (key.action[0] === 'panel') {
        open(key.action[1]);
      } else {
        onAction(...key.action);
      }
    }

    function keyGrid(name) {
      const grid = createElement('div', `keys keys-panel keys-${name}`);
      ui.renderKeys(grid, ui.keys[name], ui.keyColumns[name], press);
      return [grid];
    }

    function renderMenu() {
      return ['history', 'variables', 'settings'].map((name) =>
        createButton('menu-item', texts.titles[name], () => open(name)),
      );
    }

    function historyEntry(entry, index) {
      const item = createElement('li', 'entry');
      const load = createButton('entry-main', '', () => {
        close();
        onAction('loadHistory', index);
      });
      const expression = createElement('span', 'entry-expression');
      ui.drawUnits(expression, entry.units);
      const value = createElement('span', 'entry-result');
      ui.drawValue(value, `= ${entry.text}`);
      load.append(expression, value);
      const remove = createButton('entry-remove', '✕', () => onAction('deleteHistory', index));
      remove.setAttribute('aria-label', texts.history.remove);
      item.append(load, remove);
      return item;
    }

    function renderHistory() {
      if (view.history.length === 0) {
        return [createElement('p', 'panel-text', texts.history.empty)];
      }
      const list = createElement('ul', 'entries');
      list.append(...view.history.map(historyEntry));
      const clear = createButton('panel-button', texts.history.clear, () =>
        onAction('clearHistory'),
      );
      return [list, clear];
    }

    function variableRow(variable, removeAction) {
      const item = createElement('li', 'entry');
      const insert = createButton('entry-main', '', () => {
        close();
        onAction('insert', variable.name);
      });
      let text = variable.text;
      if (text === null) {
        text = texts.variables.empty;
      }
      const value = createElement('span', 'entry-result');
      ui.drawValue(value, text);
      insert.append(createElement('span', 'entry-name', variable.name), value);
      const remove = createButton('entry-remove', '✕', () => onAction(...removeAction));
      remove.setAttribute('aria-label', `${texts.variables.remove} ${variable.name}`);
      if (variable.text === null) {
        insert.disabled = true;
        remove.disabled = true;
      }
      item.append(insert, remove);
      return item;
    }

    function renderVariables() {
      const list = createElement('ul', 'entries');
      const rows = view.variables.map((variable) =>
        variableRow(variable, ['deleteVariable', variable.name]),
      );
      list.append(...rows, variableRow(view.memory, ['memory', 'clear']));
      const clear = createButton('panel-button', texts.variables.clear, () =>
        onAction('clearVariables'),
      );
      return [createElement('p', 'panel-text', texts.variables.hint), list, clear];
    }

    function renderStore() {
      const grid = createElement('div', 'choices');
      for (const variable of view.variables) {
        const button = createButton('choice', variable.name, () => {
          close();
          onAction('storeVariable', variable.name);
        });
        grid.append(button);
      }
      return [createElement('p', 'panel-text', texts.store.hint), grid];
    }

    function settingGroup(name, values) {
      const group = createElement('fieldset', 'setting');
      group.append(createElement('legend', '', texts.settings[name]));
      for (const value of values) {
        const button = createButton('choice', texts.settings.values[value], () =>
          onAction('setSetting', name, value),
        );
        button.dataset.value = value;
        button.setAttribute('aria-pressed', String(view.settings[name] === value));
        group.append(button);
      }
      return group;
    }

    // Each language is named in its own words.
    function languageGroup() {
      const group = createElement('fieldset', 'setting');
      group.append(createElement('legend', '', texts.settings.language));
      for (const [code, language] of Object.entries(ui.LANGUAGES)) {
        const button = createButton('choice', language.name, () =>
          onAction('setSetting', 'language', code),
        );
        button.lang = language.htmlLang;
        button.dataset.value = code;
        button.setAttribute('aria-pressed', String(ui.language === code));
        group.append(button);
      }
      return group;
    }

    function renderSettings() {
      return [
        settingGroup('angleMode', ['DEG', 'RAD']),
        settingGroup('numberFormat', ['normal', 'sci', 'eng']),
        settingGroup('complexFormat', ['rect', 'polar']),
        languageGroup(),
        createElement('p', 'panel-text', texts.settings.about),
      ];
    }

    function renderInstallFile() {
      const link = createElement('a', 'panel-link', webAddress);
      link.href = webAddress;
      return [createElement('p', 'panel-text', ui.texts.install.file), link];
    }

    const RENDERERS = {
      more: () => keyGrid('more'),
      hyp: () => keyGrid('hyp'),
      menu: renderMenu,
      history: renderHistory,
      variables: renderVariables,
      store: renderStore,
      settings: renderSettings,
      installFile: renderInstallFile,
      installApple: () => [createElement('p', 'panel-text', ui.texts.install.apple)],
      installOther: () => [createElement('p', 'panel-text', ui.texts.install.other)],
    };

    function draw() {
      texts = ui.texts.panels;
      elements.close.setAttribute('aria-label', texts.close);
      elements.title.textContent = texts.titles[current];
      elements.body.replaceChildren(...RENDERERS[current]());
    }

    function open(name) {
      current = name;
      elements.dialog.dataset.panel = name;
      draw();
      if (!elements.dialog.open) {
        elements.dialog.showModal();
      }
      elements.dialog.focus();
    }

    // Keeps the data of the latest view, and redraws an open panel.
    function update(newView) {
      view = newView;
      const listPanels = ['history', 'variables', 'settings'];
      if (elements.dialog.open && listPanels.includes(current)) {
        draw();
        if (!elements.dialog.contains(document.activeElement)) {
          elements.dialog.focus();
        }
      }
    }

    function isOpen() {
      return elements.dialog.open;
    }

    ui.keepFocus(elements.close);
    elements.close.addEventListener('click', close);
    // A click beside the panel closes it.
    elements.dialog.addEventListener('click', (event) => {
      if (event.target === elements.dialog) {
        close();
      }
    });

    return { open, update, isOpen };
  }

  ui.createPanels = createPanels;
})();
