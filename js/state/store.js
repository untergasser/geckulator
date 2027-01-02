/*
 * Geckulator - state: the store
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: holds the input, Ans, variables, memory, settings, history, the constants used
 * last, the formulas of the user, the entry of a formula and the question of a root,
 * logarithm or power for its value a, saves what has to stay, and tells the subscribers
 * about every change.
 * Not here: no calculation (results come in from outside), no page.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;
  const { copyValue, copyEntry } = state;

  function sameEntry(first, second) {
    return JSON.stringify(first) === JSON.stringify(second);
  }

  // The keys of ENG shift the exponent by at most this many steps of 3.
  const MAX_ENG_SHIFT = 4;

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
    // How often the key ⇄ was pressed since the input changed: each press shows the result in
    // its next form, e.g. as a fraction, a mixed number and a decimal number.
    let formPresses = 0;
    // How far the keys of ENG have shifted the exponent of the result, in steps of 3, and
    // whether the result is shown as its prime factors. Both end when the input changes.
    let engShift = 0;
    let showFactors = false;
    // Counts the calculations that were taken over: each one gets new random numbers.
    let calculations = 0;
    // What Ans was before the last "=": the input that was calculated with it still means
    // this value, so the display can show it. Null as soon as the input changes.
    let ansBefore = null;
    // The entry of a formula (see formula.js), or null in the normal calculator.
    let formula = null;
    // True while a new formula of the user is typed.
    let draftingFormula = false;
    // While the key "ₐ√x", "ₐlog x" or "aˣ" asks for its value a: the rest of the input, see
    // askFor in input.js. The input then holds only what is typed for a. Else null.
    let question = null;
    const listeners = [];

    // Tells the subscribers about a change.
    function notify() {
      for (const listener of listeners) {
        listener();
      }
    }

    // True if nothing more can be typed.
    function isFull() {
      return !input.justEvaluated && input.units.length >= state.MAX_UNITS;
    }

    // Changes of the input are not saved.
    function changeInput(newInput) {
      input = newInput;
      ansBefore = null;
      error = null;
      formPresses = 0;
      engShift = 0;
      showFactors = false;
      notify();
    }

    // If the results of a formula are shown, the next input starts it again. What goes on with
    // Ans, like an operator, leaves the formula, so that it calculates as after "=".
    function restartAfterResults(goesOn = false) {
      if (formula === null || formula.results === null) {
        return;
      }
      if (goesOn) {
        formula = null;
      } else {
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
        ansBefore: null,
      };
      if (formula.ansBefore) {
        copy.ansBefore = copyValue(formula.ansBefore);
      }
      if (formula.units !== undefined) {
        copy.units = [...formula.units];
        copy.variables = [...formula.variables];
      }
      return copy;
    }

    // A copy, so that nothing outside can change the store.
    function copyQuestion() {
      if (question === null) {
        return null;
      }
      return {
        unit: question.unit,
        before: [...question.before],
        value: [...question.value],
        after: [...question.after],
      };
    }

    // After a change of the data that stays: saves it and tells the subscribers.
    function changeData() {
      error = null;
      state.saveData(storage, data);
      notify();
    }

    /**
     * @returns {object} a copy of everything, e.g. { units, cursor, ans, history, settings };
     *   ansBefore is what Ans was before the last "=", or null if the input has changed;
     *   while question is not null, units and cursor are what is typed for its value a
     */
    function getState() {
      const variables = {};
      for (const [name, value] of Object.entries(data.variables)) {
        variables[name] = copyValue(value);
      }
      let ansBeforeCopy = null;
      if (ansBefore !== null) {
        ansBeforeCopy = copyValue(ansBefore);
      }
      return {
        units: [...input.units],
        cursor: input.cursor,
        justEvaluated: input.justEvaluated,
        formPresses,
        engShift,
        showFactors,
        calculations,
        ansBefore: ansBeforeCopy,
        formula: copyFormula(),
        draftingFormula,
        question: copyQuestion(),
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

    // A key that works on the value left of the cursor: "changed" is the input with its
    // function around that value or its mark behind it, see wrapValue and markValue in
    // input.js. Without a value there it is null, and the key does nothing.
    function changeValue(changed) {
      if (changed === null) {
        return;
      }
      restartAfterResults(true);
      // A full input comes back as it is.
      const wasFull = changed === input;
      changeInput(changed);
      if (wasFull) {
        showError({ code: 'tooLong' });
      }
    }

    /**
     * The keys "ₐ√x", "ₐlog x" and "aˣ": the value left of the cursor is x, and a is asked
     * for. Without a value there, and inside a question, the key does nothing.
     * @param {string} unit "ˣ√", "ₐlog" or "^"; other units are ignored
     */
    function ask(unit) {
      if (question !== null || !state.ASKING_OPERATORS.includes(unit)) {
        return;
      }
      const asked = state.input.askFor(input, unit);
      if (asked === null) {
        return;
      }
      // If not even one digit for a fits, the question could never be answered.
      if (state.input.withAnswer(asked, ['1']).units.length > state.MAX_UNITS) {
        showError({ code: 'tooLong' });
        return;
      }
      restartAfterResults(true);
      question = asked;
      changeInput(state.input.emptyInput());
    }

    // The input with this unit at the cursor. Typed as a sign, "^" puts a value with a sign
    // into brackets first.
    function inserted(unit) {
      if (unit === state.POWER_SIGN) {
        return state.input.insertPowerSign(input);
      }
      return state.input.insert(input, unit);
    }

    /**
     * @param {string} unit what a key inserts, e.g. "7"; a function such as "sin(" goes
     *   around the value left of the cursor, and a mark such as "²" or "%" stands behind it
     */
    function insert(unit) {
      if (state.input.isFunction(unit)) {
        changeValue(state.input.wrapValue(input, unit));
        return;
      }
      if (state.VALUE_MARKS.includes(unit)) {
        changeValue(state.input.markValue(input, unit));
        return;
      }
      restartAfterResults(state.CONTINUES_WITH_ANS.includes(unit));
      const changed = inserted(unit);
      // A full input comes back as it is.
      const wasFull = changed === input;
      changeInput(changed);
      if (wasFull) {
        showError({ code: 'tooLong' });
      }
    }

    /**
     * "=" in a question: what was typed for a goes before the sign, and typing goes on
     * behind x. Without a typed value nothing happens.
     */
    function answerQuestion() {
      if (question === null || input.units.length === 0) {
        return;
      }
      const whole = state.input.withAnswer(question, input.units);
      if (whole.units.length > state.MAX_UNITS) {
        showError({ code: 'tooLong' });
        return;
      }
      question = null;
      changeInput(state.input.inputOf(whole.units, whole.cursor));
    }

    /**
     * DEL: deletes the unit left of the cursor. In a question without a typed value it
     * takes the question back: the input is as before the key that asked.
     */
    function deleteBackward() {
      if (question !== null && input.units.length === 0) {
        const before = state.input.withoutQuestion(question);
        question = null;
        changeInput(before);
        return;
      }
      changeInput(state.input.deleteBackward(input));
    }

    /** Deletes the unit right of the cursor. */
    function deleteForward() {
      // The results of a formula have no cursor.
      if (formula !== null && formula.results !== null) {
        return;
      }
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

    /** The key "°′″": writes the next mark of a number in degrees, minutes and seconds. */
    function insertSexagesimal() {
      restartAfterResults(true);
      const changed = state.input.insertSexagesimal(input);
      // A full input comes back as it is.
      const wasFull = changed === input;
      changeInput(changed);
      if (wasFull) {
        showError({ code: 'tooLong' });
      }
    }

    /** "±": adds or removes the sign of the value left of the cursor. */
    function toggleSign() {
      restartAfterResults(true);
      const changed = state.input.toggleSign(input);
      // A full input comes back as it is.
      const wasFull = changed === input;
      changeInput(changed);
      if (wasFull) {
        showError({ code: 'tooLong' });
      }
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
      if (isFull()) {
        showError({ code: 'tooLong' });
        return;
      }
      // Without changeInput, because changeData below already tells the subscribers.
      input = state.input.insert(input, unit);
      ansBefore = null;
      formPresses = 0;
      engShift = 0;
      showFactors = false;
      const others = data.recentConstants.filter((other) => other !== id);
      data.recentConstants = [id, ...others].slice(0, state.MAX_RECENT_CONSTANTS);
      changeData();
    }

    /** The key ⇄: shows the result in its next form. */
    function nextForm() {
      formPresses += 1;
      showFactors = false;
      notify();
    }

    /**
     * The keys of ENG: the exponent of the result becomes 3 larger or smaller.
     * @param {number} steps 1 or −1
     */
    function shiftEng(steps) {
      const shifted = engShift + steps;
      if (Math.abs(shifted) <= MAX_ENG_SHIFT) {
        engShift = shifted;
        notify();
      }
    }

    /** The key of the prime factors: shows the result as their product, or as before. */
    function toggleFactors() {
      showFactors = !showFactors;
      notify();
    }

    /** The key "DRG": the mark of an angle unit behind the value, see input.js. */
    function insertAngleUnit() {
      restartAfterResults(true);
      const changed = state.input.insertAngleUnit(input);
      // A full input comes back as it is.
      const wasFull = changed === input;
      changeInput(changed);
      if (wasFull) {
        showError({ code: 'tooLong' });
      }
    }

    /** Empties the input line. */
    function clearInput() {
      question = null;
      changeInput(state.input.emptyInput());
    }

    /**
     * Puts units into the input line, e.g. from the history.
     * @param {string[]} units
     */
    function loadInput(units) {
      restartAfterResults();
      question = null;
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
      question = null;
      changeInput(state.input.emptyInput());
    }

    /** Starts typing a new formula of the user. */
    function startDraft() {
      formula = null;
      draftingFormula = true;
      question = null;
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
      calculations += 1;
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
      // A value typed with Ans keeps its meaning if the user goes back and corrects another one.
      formula = { ...complete, results, ansBefore: formula.ansBefore ?? data.ans };
      data.ans = copyValue(results[0].value);
      input = state.input.markEvaluated(state.input.emptyInput());
      ansBefore = null;
      calculations += 1;
      formPresses = 0;
      engShift = 0;
      showFactors = false;
      changeData();
    }

    /** Leaves the formula, or the new one, and goes back to the normal calculator. */
    function endFormula() {
      formula = null;
      draftingFormula = false;
      question = null;
      changeInput(state.input.emptyInput());
    }

    /**
     * Keeps an error until the next change.
     * @param {{code: string, detail: (string|undefined)}} newError
     */
    function showError(newError) {
      error = newError;
      // The input stays and is edited further, also if it was calculated before. Under the
      // results of a formula there is no input: the next key still goes on with Ans.
      if (formula === null || formula.results === null) {
        input = { ...input, justEvaluated: false };
      }
      ansBefore = null;
      notify();
    }

    /**
     * "=": the value of the input becomes Ans and goes into the history, with the angle mode
     * it was calculated with and, if the input used Ans, with the value Ans had.
     * @param {{re: number, im: number}} value
     */
    function acceptResult(value) {
      const calculated = { units: input.units, value, angleMode: data.settings.angleMode };
      if (input.units.includes(state.ANS_UNIT)) {
        calculated.ans = data.ans;
      }
      const entry = copyEntry(calculated);
      if (data.history.length === 0 || !sameEntry(data.history[0], entry)) {
        data.history.unshift(entry);
        data.history.length = Math.min(data.history.length, state.MAX_HISTORY);
      }
      ansBefore = copyValue(data.ans);
      data.ans = copyValue(value);
      input = state.input.markEvaluated(input);
      calculations += 1;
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
      // A stored value is taken over: the next "rand" is a new number.
      calculations += 1;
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
      // As in setVariable: the next "rand" is a new number.
      calculations += 1;
      changeData();
    }

    /** Sets the memory M to 0. */
    function clearMemory() {
      data.memory = state.zero();
      changeData();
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
      question = null;
      changeInput(state.input.emptyInput());
    }

    return {
      getState,
      subscribe,
      insert,
      insertSexagesimal,
      insertAngleUnit,
      ask,
      answerQuestion,
      deleteBackward,
      deleteForward,
      setCursor,
      moveCursor,
      toggleSign,
      nextForm,
      shiftEng,
      toggleFactors,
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
