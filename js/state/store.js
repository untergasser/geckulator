/*
 * Geckulator - state: the store
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: holds the input, Ans, variables, memory, settings, history, the constants used
 * last, the formulas of the user and the entry of a formula, saves what has to stay, and
 * tells the subscribers about every change.
 * Not here: no calculation (results come in from outside), no page.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;
  const { copyValue } = state;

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
    let data = state.loadData(storage, variableNames, constantIds);
    let input = state.input.emptyInput();
    let error = null;
    // True shows a fraction result as a decimal number, until the input changes.
    let showDecimal = false;
    // The entry of a formula (see formula.js), or null in the normal calculator.
    let formula = null;
    // True while a new formula of the user is typed.
    let draftingFormula = false;
    const listeners = [];

    // Tells the subscribers about a change.
    function notify() {
      for (const listener of listeners) {
        listener();
      }
    }

    // Changes of the input are not saved.
    function changeInput(newInput) {
      input = newInput;
      error = null;
      showDecimal = false;
      notify();
    }

    // If the results of a formula are shown, the next input starts it again.
    function restartAfterResults() {
      if (formula !== null && formula.results !== null) {
        formula = state.formula.restart(formula);
      }
    }

    // A copy, so that nothing outside can change the store.
    function copyFormula() {
      if (formula === null) {
        return null;
      }
      let results = null;
      if (formula.results !== null) {
        results = formula.results.map(({ symbol, value }) => ({ symbol, value: copyValue(value) }));
      }
      const copy = {
        id: formula.id,
        count: formula.count,
        index: formula.index,
        values: formula.values.map(copyValue),
        results,
      };
      if (formula.units !== undefined) {
        copy.units = [...formula.units];
        copy.variables = [...formula.variables];
      }
      return copy;
    }

    // After a change of the data that stays: saves it and tells the subscribers.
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
        showDecimal,
        formula: copyFormula(),
        draftingFormula,
        formulas: data.formulas.map((entry) => ({ units: [...entry.units] })),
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
      restartAfterResults();
      changeInput(state.input.insert(input, unit));
    }

    /** DEL: deletes the unit left of the cursor. */
    function deleteBackward() {
      changeInput(state.input.deleteBackward(input));
    }

    /** Deletes the unit right of the cursor. */
    function deleteForward() {
      changeInput(state.input.deleteForward(input));
    }

    /** @param {number} position number of units left of the cursor */
    function setCursor(position) {
      // The results of a formula have no cursor.
      if (formula !== null && formula.results !== null) {
        return;
      }
      changeInput(state.input.setCursor(input, position));
    }

    /** @param {number} steps to the right, negative to the left */
    function moveCursor(steps) {
      setCursor(input.cursor + steps);
    }

    /** "±": adds or removes the sign of the value left of the cursor. */
    function toggleSign() {
      restartAfterResults();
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
      restartAfterResults();
      // Without changeInput, because changeData below already tells the subscribers.
      input = state.input.insert(input, unit);
      showDecimal = false;
      const others = data.recentConstants.filter((other) => other !== id);
      data.recentConstants = [id, ...others].slice(0, state.MAX_RECENT_CONSTANTS);
      changeData();
    }

    /** Switches the result between a fraction and a decimal number. */
    function toggleDecimal() {
      showDecimal = !showDecimal;
      notify();
    }

    /** Empties the input line. */
    function clearInput() {
      changeInput(state.input.emptyInput());
    }

    /**
     * Puts units into the input line, e.g. from the history.
     * @param {string[]} units
     */
    function loadInput(units) {
      restartAfterResults();
      changeInput(state.input.inputOf(units.slice(0, state.MAX_UNITS)));
    }

    /**
     * @param {string} id of a formula
     * @param {number} count number of its variables
     * @param {object} [details] { units, variables } of a formula of the user
     */
    function startFormula(id, count, details) {
      formula = state.formula.start(id, count, details);
      draftingFormula = false;
      changeInput(state.input.emptyInput());
    }

    /** Starts typing a new formula of the user. */
    function startDraft() {
      formula = null;
      draftingFormula = true;
      changeInput(state.input.emptyInput());
    }

    /** @param {string[]} units a formula of the user, saved as the one used last */
    function saveFormula(units) {
      const text = JSON.stringify(units);
      const others = data.formulas.filter((entry) => JSON.stringify(entry.units) !== text);
      data.formulas = [{ units: [...units] }, ...others].slice(0, state.MAX_OWN_FORMULAS);
      changeData();
    }

    /** @param {number} index 0 is the formula of the user that was used last */
    function deleteFormula(index) {
      data.formulas.splice(index, 1);
      changeData();
    }

    /** After the results: new values for the same formula. */
    function restartFormula() {
      restartAfterResults();
      changeInput(state.input.emptyInput());
    }

    /** @param {object} value of what was typed for the current variable */
    function confirmValue(value) {
      formula = state.formula.confirm(formula, [...input.units], copyValue(value));
      changeInput(state.input.inputOf([...state.formula.unitsOf(formula)]));
    }

    /** In a formula: goes back one variable and keeps what was typed. */
    function previousVariable() {
      formula = state.formula.back(formula, [...input.units]);
      changeInput(state.input.inputOf([...state.formula.unitsOf(formula)]));
    }

    /**
     * Takes the last value and shows the results; Ans becomes the first one.
     * @param {object} value of what was typed for the last variable
     * @param {{symbol: string, value: object}[]} results
     */
    function finishFormula(value, results) {
      const complete = state.formula.confirm(formula, [...input.units], copyValue(value));
      formula = { ...complete, results };
      data.ans = copyValue(results[0].value);
      input = state.input.markEvaluated(state.input.emptyInput());
      showDecimal = false;
      changeData();
    }

    /** Leaves the formula, or the new one, and goes back to the normal calculator. */
    function endFormula() {
      formula = null;
      draftingFormula = false;
      changeInput(state.input.emptyInput());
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

    /** Deletes all variables. */
    function clearVariables() {
      data.variables = {};
      changeData();
    }

    /** @param {{re: number, im: number}} value */
    function setMemory(value) {
      data.memory = copyValue(value);
      changeData();
    }

    /** Sets the memory M to 0. */
    function clearMemory() {
      setMemory({ re: 0, im: 0 });
    }

    /** @param {number} index 0 is the newest entry */
    function deleteHistoryEntry(index) {
      data.history.splice(index, 1);
      changeData();
    }

    /** Deletes the whole history. */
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

    /** Puts the settings back to their values at the first start; the data stays. */
    function resetSettings() {
      data.settings = state.defaultSettings();
      changeData();
    }

    /** Deletes everything that was saved and starts like a new installation. */
    function resetAll() {
      state.clearData(storage);
      // Without a storage, loadData gives the defaults.
      data = state.loadData(null, variableNames, constantIds);
      formula = null;
      draftingFormula = false;
      changeInput(state.input.emptyInput());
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
      toggleDecimal,
      insertConstant,
      clearInput,
      loadInput,
      showError,
      startFormula,
      startDraft,
      saveFormula,
      deleteFormula,
      restartFormula,
      confirmValue,
      previousVariable,
      finishFormula,
      endFormula,
      acceptResult,
      setVariable,
      clearVariables,
      setMemory,
      clearMemory,
      deleteHistoryEntry,
      clearHistory,
      setSetting,
      toggleSetting,
      resetSettings,
      resetAll,
    };
  }

  state.createStore = createStore;
})();
