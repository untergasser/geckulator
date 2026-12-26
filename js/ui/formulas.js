/*
 * Geckulator - ui: the formulas
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the list of the key "formulas", with a tab for each area and one for the
 * formulas of the user, the explanation behind "?", and how a formula is written: the
 * variable asked for is marked, the values entered before stand in their places.
 * Not here: no calculation (app.js asks the core for it).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // The tabs: the areas of the built-in formulas, then the formulas of the user.
  const TABS = ['math', 'physics', 'chemistry', 'biology', 'own'];
  // The key id of each tab, for its explanation.
  const TAB_KEYS = {
    math: 'tabMath',
    physics: 'tabPhysics',
    chemistry: 'tabChemistry',
    biology: 'tabBiology',
    own: 'tabOwn',
  };

  // A variable or result in a template, "^" raises it: "{p}" or "^{n}".
  const SLOT_PATTERN = /(\^?\{[^}]+\})/;
  // A value that needs no brackets in a formula.
  const PLAIN_NUMBER_PATTERN = /^(\d+([.,]\d+)?|0x[0-9A-F]+)$/;
  // In a formula of the user, a value can stand between these without brackets.
  const OPERATORS = ['+', '−', '×', '÷', '⁄', '^', '∠', 'nCr', 'nPr', 'ˣ√', ';'];
  const POSTFIX = ['²', '³', '⁻¹', '!', '%'];

  function createElement(tag, className, ...content) {
    const element = document.createElement(tag);
    element.className = className;
    element.append(...content);
    return element;
  }

  /**
   * @param {string} id of a variable or result, e.g. "r" or "circumference"
   * @returns {string} how it is written in the current language, e.g. "U"
   */
  function symbolOf(id) {
    return ui.texts.formulas.symbols[id] ?? id;
  }

  // A value in a formula, in brackets if its place needs them or it is no plain number.
  function valueElement(text, needsBrackets) {
    const value = createElement('span', '');
    ui.drawValue(value, text);
    if (PLAIN_NUMBER_PATTERN.test(text) && !needsBrackets) {
      return value;
    }
    return createElement('span', '', '(', value, ')');
  }

  // True if a value at this place would read as one with its neighbour, as in "5²5".
  function touches(units, index) {
    const before = units[index - 1];
    const after = units[index + 1];
    const freeBefore = before === undefined || before.endsWith('(') || OPERATORS.includes(before);
    const endsAfter = after === undefined || after === ')';
    const freeAfter = endsAfter || OPERATORS.includes(after) || POSTFIX.includes(after);
    return !freeBefore || !freeAfter;
  }

  // A variable or result of the template, or a constant such as "{const:NA}".
  function slotElement(formula, id, needsBrackets = false) {
    const constant = ui.constantOf(id);
    if (constant !== undefined) {
      return createElement('span', '', ...ui.symbolNodes(constant));
    }
    const index = formula.variables.indexOf(id);
    if (index === -1) {
      return createElement('span', '', symbolOf(id));
    }
    if (index < formula.index) {
      return valueElement(formula.values[index], needsBrackets);
    }
    const variable = createElement('span', 'formula-variable', symbolOf(id));
    if (index === formula.index) {
      variable.classList.add('current');
    }
    return variable;
  }

  // A formula of the user: its units, with the variables as slots.
  function drawOwnFormula(element, formula) {
    ui.drawUnits(element, formula.units);
    for (const unit of element.querySelectorAll('.unit')) {
      const position = Number(unit.dataset.index);
      const name = formula.units[position];
      if (formula.variables.includes(name)) {
        unit.classList.remove('variable');
        unit.replaceChildren(slotElement(formula, name, touches(formula.units, position)));
      }
    }
  }

  /**
   * Draws a formula.
   * @param {Element} element where to draw
   * @param {object} formula { template or units, variables, index, values }: index is
   *   the variable asked for, values are the texts of the ones before
   */
  function drawFormula(element, formula) {
    if (formula.units !== undefined) {
      drawOwnFormula(element, formula);
      return;
    }
    const nodes = formula.template.split(SLOT_PATTERN).map((part) => {
      if (!part.includes('{')) {
        return part;
      }
      const content = slotElement(formula, part.slice(part.indexOf('{') + 1, -1));
      if (part.startsWith('^')) {
        return createElement('sup', '', content);
      }
      return content;
    });
    element.replaceChildren(...nodes);
  }

  // A formula of the list with its symbols, e.g. "x² + p·x + q = 0".
  function formulaSymbols(tag, className, formula) {
    const element = createElement(tag, className);
    // Otherwise a Chinese page takes a Chinese font for the letters.
    element.lang = 'en';
    drawFormula(element, { ...formula, index: -1, values: [] });
    return element;
  }

  // A sentence of an explanation; its formulas stay on one line.
  function explanationText(text) {
    return createElement('p', 'view-text', ui.keepFormulasTogether(text));
  }

  // The formula, what it is for, how it is calculated and an example.
  function explanation(formula) {
    const [purpose, method, example] = ui.texts.formulas.explanations[formula.id];
    return [
      formulaSymbols('p', 'explanation-formula', formula),
      explanationText(purpose),
      createElement('h3', 'sheet-heading', ui.texts.formulas.method),
      explanationText(method),
      createElement('h3', 'sheet-heading', ui.texts.help.example),
      explanationText(example),
    ];
  }

  /**
   * Creates the list of formulas.
   * @param {object} options
   * @param {Element} options.container filled while the list is open
   * @param {Element} options.keypad hidden while the list is open
   * @param {function(): Element} options.openKey the key that opens it
   * @param {object[]} options.formulas { id, area, template, variables }
   * @param {function(string, ...*)} options.onAction
   * @returns {{open: function(), close: function(), isOpen: function(), redraw: function(),
   *            update: function(object[])}} update gets the formulas of the user, the
   *   one used last first
   */
  function createFormulaChoice({ container, keypad, openKey, formulas, onAction }) {
    let ownEntries = [];
    // The tab chosen last is shown again.
    let tab = 'math';
    // The id of the formula that is explained, or null for the list.
    let explained = null;
    // Where the list was before the explanation.
    let listScrollTop = 0;
    const view = ui.createView({ container, keypad, openKey, draw });

    // Closes the list, then does the action.
    function choose(...action) {
      view.close();
      onAction(...action);
    }

    function scrollList(position) {
      container.querySelector('.scrolls').scrollTop = position;
    }

    // Shows the explanation of a formula from its top; the list keeps its place.
    function explain(id) {
      listScrollTop = container.querySelector('.scrolls').scrollTop;
      explained = id;
      view.redraw();
      scrollList(0);
    }

    function closeExplanation() {
      explained = null;
      view.redraw();
      scrollList(listScrollTop);
    }

    // The button that starts a formula, with "?" for its explanation.
    function formulaRow(formula) {
      const title = ui.texts.formulas.names[formula.id];
      const start = ui.createButton('formula-choice', '', () =>
        choose('startFormula', formula.id),
      );
      start.dataset.focus = `formula-${formula.id}`;
      const name = createElement('span', 'formula-name', title);
      start.append(name, formulaSymbols('span', 'formula-text', formula));
      const help = ui.createButton('entry-help', '?', () => explain(formula.id));
      help.dataset.focus = `explain-${formula.id}`;
      help.dataset.help = 'formulaHelp';
      help.setAttribute('aria-label', `${ui.texts.formulas.explain}: ${title}`);
      return createElement('li', 'entry', start, help);
    }

    // A formula of the user as it was typed, with ✕ to remove it.
    function ownRow(formula, index) {
      const load = ui.createButton('formula-choice', '', () => choose('startOwnFormula', index));
      load.dataset.focus = `own-${index}`;
      const text = createElement('span', 'formula-own');
      ui.drawUnits(text, formula.units);
      load.append(text);
      const remove = ui.createButton('entry-remove', '', () => onAction('deleteFormula', index));
      remove.setAttribute('aria-label', ui.texts.formulas.remove);
      remove.dataset.focus = `remove-own-${index}`;
      remove.append(ui.boxedCross());
      return createElement('li', 'entry', load, remove);
    }

    // The button for a new formula and those of the user, the one used last first.
    function ownList() {
      const add = ui.createButton('view-button', ui.texts.formulas.newFormula, () =>
        choose('newFormula'),
      );
      add.dataset.focus = 'new-formula';
      return [add, createElement('ul', 'entries formulas-list', ...ownEntries.map(ownRow))];
    }

    function showTab(name) {
      tab = name;
      view.redraw();
      scrollList(0);
    }

    function tabButton(name) {
      const button = ui.createTab(ui.texts.formulas.tabs[name], tab === name, () => showTab(name));
      button.dataset.focus = `formulas-${name}`;
      button.dataset.help = TAB_KEYS[name];
      return button;
    }

    // The built-in formulas of the tab.
    function areaList() {
      const rows = formulas.filter((formula) => formula.area === tab).map(formulaRow);
      return [createElement('ul', 'entries formulas-list', ...rows)];
    }

    // The explanation of a formula, in place of the tabs and the list.
    function explanationPage(formula) {
      const name = ui.texts.formulas.names[formula.id];
      const title = createElement('h2', 'explanation-title', name);
      const close = ui.createCloseButton(closeExplanation);
      // The same name as its "?" key, so that the keyboard focus moves between them.
      close.dataset.focus = `explain-${formula.id}`;
      close.dataset.help = 'explanationClose';
      const header = createElement('div', 'tab-header', title, close);
      const sheet = createElement('div', 'view-content scrolls sheet', ...explanation(formula));
      return [header, sheet];
    }

    function draw() {
      container.setAttribute('aria-label', ui.texts.formulas.title);
      if (explained !== null) {
        return explanationPage(formulas.find((formula) => formula.id === explained));
      }
      const hint = createElement('p', 'view-text', ui.texts.formulas.hint);
      let list = [];
      if (tab === 'own') {
        list = ownList();
      } else {
        list = areaList();
      }
      const content = createElement('div', 'view-content scrolls', hint, ...list);
      content.setAttribute('role', 'tabpanel');
      content.setAttribute('aria-label', ui.texts.formulas.tabs[tab]);
      return [ui.createTabHeader(TABS.map(tabButton), view.close), content];
    }

    // The formulas of the user, the one used last first.
    function update(newFormulas) {
      ownEntries = newFormulas;
      view.redraw();
    }

    // Opens with the list, not with the explanation read before.
    function open() {
      explained = null;
      view.open();
    }

    return { open, close: view.close, isOpen: view.isOpen, redraw: view.redraw, update };
  }

  ui.symbolOf = symbolOf;
  ui.drawFormula = drawFormula;
  ui.createFormulaChoice = createFormulaChoice;
})();
