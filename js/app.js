/*
 * Geckulator - connects core, state and ui
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: passes key presses to the state, asks the core for results, and hands
 * the ui what it shows.
 * Not here: no calculation, no storage, no page elements.
 */
(function () {
  'use strict';

  const { core, state, ui } = globalThis.Geckulator;

  const store = state.createStore({
    storage: state.browserStorage(),
    variableNames: core.VARIABLE_NAMES,
    constantIds: core.CONSTANTS.map((constant) => constant.id),
  });

  // What the core needs besides the input.
  function calculationContext() {
    const { settings, ans, variables, memory } = store.getState();
    return {
      angleMode: settings.angleMode,
      ans,
      variables: { ...variables, [core.MEMORY_NAME]: memory },
    };
  }

  function showError(answer) {
    store.showError({ code: answer.error, detail: answer.detail });
  }

  // "=": returns the value, or null if there is none.
  function evaluate() {
    const { units } = store.getState();
    if (units.length === 0) {
      return null;
    }
    const answer = core.calculate(units, calculationContext());
    if (!answer.ok) {
      showError(answer);
      return null;
    }
    store.acceptResult(answer.value);
    return answer.value;
  }

  // The value for STO, MS, M+ and M−: the result of the input, or else Ans.
  function currentValue() {
    const { units, justEvaluated, ans } = store.getState();
    if (units.length === 0 || justEvaluated) {
      return ans;
    }
    return evaluate();
  }

  function storeVariable(name) {
    const value = currentValue();
    if (value !== null) {
      store.setVariable(name, value);
    }
  }

  // M+ and M−: afterwards Ans is the current value, so the core can add it.
  function changeMemory(operator) {
    if (currentValue() === null) {
      return;
    }
    const answer = core.calculate([core.MEMORY_NAME, operator, 'Ans'], calculationContext());
    if (!answer.ok) {
      showError(answer);
      return;
    }
    store.setMemory(answer.value);
  }

  function insertConstant(id) {
    const chosen = core.CONSTANTS.find((constant) => constant.id === id);
    store.insertConstant(chosen.id, chosen.input);
  }

  const MEMORY_OPERATIONS = {
    store() {
      const value = currentValue();
      if (value !== null) {
        store.setMemory(value);
      }
    },
    add: () => changeMemory('+'),
    subtract: () => changeMemory('−'),
    clear: () => store.clearMemory(),
  };

  // Every action of the ui, e.g. ["insert", "7"] or ["memory", "add"].
  const ACTIONS = {
    insert: store.insert,
    delete: store.deleteBackward,
    deleteForward: store.deleteForward,
    clear: store.clearInput,
    equals: evaluate,
    toggleSign: store.toggleSign,
    insertConstant,
    moveCursor: store.moveCursor,
    setCursor: store.setCursor,
    cursorStart: () => store.setCursor(0),
    cursorEnd: () => store.setCursor(store.getState().units.length),
    toggleSetting: store.toggleSetting,
    setSetting: store.setSetting,
    memory: (operation) => MEMORY_OPERATIONS[operation](),
    storeVariable,
    deleteVariable: store.deleteVariable,
    clearVariables: () => {
      store.clearVariables();
      store.clearMemory();
    },
    loadHistory: (index) => store.loadInput(store.getState().history[index].units),
    deleteHistory: store.deleteHistoryEntry,
    clearHistory: store.clearHistory,
  };

  // The value of a constant as text, for its explanation.
  function constantText(id) {
    const chosen = core.CONSTANTS.find((constant) => constant.id === id);
    const value = core.makeValue(chosen.value);
    return core.format(value, { decimalMark: ui.texts.decimalMark });
  }

  const screen = ui.createScreen({
    onAction: (name, ...values) => ACTIONS[name](...values),
    constantGroups: core.CONSTANT_GROUPS,
    constantText,
  });

  // The result line: an error, the result of "=", or a preview while typing.
  function resultView(current, options) {
    if (current.error !== null) {
      return { kind: 'error', code: current.error.code, detail: current.error.detail };
    }
    if (current.justEvaluated) {
      return { kind: 'final', text: core.format(current.ans, options) };
    }
    const answer = core.calculate(current.units, calculationContext());
    if (answer.ok) {
      return { kind: 'preview', text: core.format(answer.value, options) };
    }
    // Unfinished or wrong input shows its error only after "=".
    return { kind: 'empty', text: '' };
  }

  // The text of a value, or null if there is none.
  function formatted(value, options) {
    if (!value) {
      return null;
    }
    return core.format(value, options);
  }

  function buildView() {
    const current = store.getState();
    const { settings, memory } = current;
    const options = {
      numberFormat: settings.numberFormat,
      complexFormat: settings.complexFormat,
      angleMode: settings.angleMode,
      decimalMark: ui.texts.decimalMark,
    };
    const memorySet = memory.re !== 0 || memory.im !== 0;
    let memoryText = null;
    if (memorySet) {
      memoryText = formatted(memory, options);
    }
    return {
      units: current.units,
      cursor: current.cursor,
      result: resultView(current, options),
      angleMode: settings.angleMode,
      numberFormat: settings.numberFormat,
      complexFormat: settings.complexFormat,
      settings,
      recentConstants: current.recentConstants,
      ans: formatted(current.ans, options),
      memorySet,
      history: current.history.map((entry) => ({
        units: entry.units,
        text: core.format(entry.value, options),
      })),
      variables: core.VARIABLE_NAMES.map((name) => ({
        name,
        text: formatted(current.variables[name], options),
      })),
      memory: { name: core.MEMORY_NAME, text: memoryText },
    };
  }

  function render() {
    // First, because the numbers of the view depend on the language.
    screen.showLanguage(store.getState().settings.language);
    screen.render(buildView());
  }

  store.subscribe(render);
  render();
})();
