/*
 * Geckulator - state: the store
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: holds the input, Ans, variables, memory, settings, history and the constants
 * used last, saves what has to stay, and tells the subscribers about every change.
 * Not here: no calculation (results come in from outside), no page.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;

  function copyValue(value) {
    return { re: value.re, im: value.im };
  }

  function copyEntry(entry) {
    return { units: [...entry.units], value: copyValue(entry.value) };
  }

  function sameEntry(first, second) {
    return JSON.stringify(first) === JSON.stringify(second);
  }

  // The next value of a list, starting again at the beginning.
  function nextOf(list, current) {
    return list[(list.indexOf(current) + 1) % list.length];
  }

  /**
   * Creates the store of the calculator.
   * @param {object} options
   * @param {object|null} options.storage e.g. localStorage, or null
   * @param {string[]} options.variableNames names of the variables
   * @param {string[]} [options.constantIds] ids of the constants
   * @returns {object} the store, see the functions below
   */
  function createStore({ storage, variableNames, constantIds = [] }) {
    const data = state.loadData(storage, variableNames, constantIds);
    let input = state.input.emptyInput();
    let error = null;
    const listeners = [];

    function notify() {
      for (const listener of listeners) {
        listener();
      }
    }

    // Changes of the input are not saved.
    function changeInput(newInput) {
      input = newInput;
      error = null;
      notify();
    }

    function changeData() {
      error = null;
      state.saveData(storage, data);
      notify();
    }

    /**
     * @returns {object} a copy of everything, e.g. { units, cursor, ans, history, settings }
     */
    function getState() {
      const variables = {};
      for (const [name, value] of Object.entries(data.variables)) {
        variables[name] = copyValue(value);
      }
      return {
        units: [...input.units],
        cursor: input.cursor,
        justEvaluated: input.justEvaluated,
        error,
        ans: copyValue(data.ans),
        memory: copyValue(data.memory),
        variables,
        history: data.history.map(copyEntry),
        settings: { ...data.settings },
        recentConstants: [...data.recentConstants],
      };
    }

    /** @param {function()} listener called after every change */
    function subscribe(listener) {
      listeners.push(listener);
    }

    /** @param {string} unit what a key inserts, e.g. "7" or "sin(" */
    function insert(unit) {
      changeInput(state.input.insert(input, unit));
    }

    function deleteBackward() {
      changeInput(state.input.deleteBackward(input));
    }

    function deleteForward() {
      changeInput(state.input.deleteForward(input));
    }

    /** @param {number} position number of units left of the cursor */
    function setCursor(position) {
      changeInput(state.input.setCursor(input, position));
    }

    /** @param {number} steps to the right, negative to the left */
    function moveCursor(steps) {
      setCursor(input.cursor + steps);
    }

    function toggleSign() {
      changeInput(state.input.toggleSign(input));
    }

    /**
     * Inserts a constant and remembers it as the one used last.
     * @param {string} id e.g. "c"; unknown ids are ignored
     * @param {string} unit what it inserts, e.g. "const:c"
     */
    function insertConstant(id, unit) {
      if (!constantIds.includes(id)) {
        return;
      }
      input = state.input.insert(input, unit);
      const others = data.recentConstants.filter((other) => other !== id);
      data.recentConstants = [id, ...others].slice(0, state.MAX_RECENT_CONSTANTS);
      changeData();
    }

    function clearInput() {
      changeInput(state.input.emptyInput());
    }

    /**
     * Puts units into the input line, e.g. from the history.
     * @param {string[]} units
     */
    function loadInput(units) {
      changeInput(state.input.inputOf(units.slice(0, state.MAX_UNITS)));
    }

    /**
     * Keeps an error until the next change.
     * @param {{code: string, detail: (string|undefined)}} newError
     */
    function showError(newError) {
      error = newError;
      notify();
    }

    /**
     * "=": the value of the input becomes Ans and goes into the history.
     * @param {{re: number, im: number}} value
     */
    function acceptResult(value) {
      const entry = { units: [...input.units], value: copyValue(value) };
      if (data.history.length === 0 || !sameEntry(data.history[0], entry)) {
        data.history.unshift(entry);
        data.history.length = Math.min(data.history.length, state.MAX_HISTORY);
      }
      data.ans = copyValue(value);
      input = state.input.markEvaluated(input);
      changeData();
    }

    /**
     * @param {string} name e.g. "A"; unknown names are ignored
     * @param {{re: number, im: number}} value
     */
    function setVariable(name, value) {
      // Only the known names: a variable must never be called i or e.
      if (!variableNames.includes(name)) {
        return;
      }
      data.variables[name] = copyValue(value);
      changeData();
    }

    /** @param {string} name e.g. "A" */
    function deleteVariable(name) {
      delete data.variables[name];
      changeData();
    }

    function clearVariables() {
      data.variables = {};
      changeData();
    }

    /** @param {{re: number, im: number}} value */
    function setMemory(value) {
      data.memory = copyValue(value);
      changeData();
    }

    function clearMemory() {
      setMemory({ re: 0, im: 0 });
    }

    /** @param {number} index 0 is the newest entry */
    function deleteHistoryEntry(index) {
      data.history.splice(index, 1);
      changeData();
    }

    function clearHistory() {
      data.history = [];
      changeData();
    }

    /**
     * Sets a setting if the value is allowed, see state.SETTINGS.
     * @param {string} name e.g. "angleMode"
     * @param {string} value e.g. "RAD"
     */
    function setSetting(name, value) {
      const allowed = state.SETTINGS[name];
      if (!allowed || !allowed.includes(value)) {
        return;
      }
      data.settings[name] = value;
      changeData();
    }

    /**
     * Switches a setting to its next value, e.g. DEG -> RAD -> DEG.
     * @param {string} name e.g. "angleMode"
     */
    function toggleSetting(name) {
      setSetting(name, nextOf(state.SETTINGS[name], data.settings[name]));
    }

    return {
      getState,
      subscribe,
      insert,
      deleteBackward,
      deleteForward,
      setCursor,
      moveCursor,
      toggleSign,
      insertConstant,
      clearInput,
      loadInput,
      showError,
      acceptResult,
      setVariable,
      deleteVariable,
      clearVariables,
      setMemory,
      clearMemory,
      deleteHistoryEntry,
      clearHistory,
      setSetting,
      toggleSetting,
    };
  }

  state.createStore = createStore;
})();
