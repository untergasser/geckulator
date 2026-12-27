/*
 * Geckulator - state: entering the values of a formula
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: pure functions on { id, count, index, entries, values, results }: which
 * variable is asked, the units typed for each, their values, and the results. A formula
 * of the user also has its "units" and "variables".
 * Not here: no calculation (values and results come in), no page, no storage.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;

  /**
   * @param {string} id of the formula
   * @param {number} count number of its variables
   * @param {object} [details] { units, variables } of a formula of the user
   * @returns {object} the entry, asking for the first variable
   */
  function start(id, count, details = {}) {
    return { ...details, id, count, index: 0, entries: [], values: [], results: null };
  }

  /**
   * @param {object} formula the entry
   * @returns {object} the same formula without values, asking for the first variable
   */
  function restart(formula) {
    return { ...formula, index: 0, entries: [], values: [], results: null, ansBefore: null };
  }

  /**
   * Takes the value of the current variable and goes on to the next one.
   * @param {object} formula the entry
   * @param {string[]} units what was typed
   * @param {object} value its value
   * @returns {object} the new entry
   */
  function confirm(formula, units, value) {
    const entries = [...formula.entries];
    const values = [...formula.values];
    entries[formula.index] = units;
    values[formula.index] = value;
    return { ...formula, index: formula.index + 1, entries, values };
  }

  /**
   * Goes back one variable and keeps what was typed for the current one.
   * @param {object} formula the entry
   * @param {string[]} units typed so far
   * @returns {object} the new entry
   */
  function back(formula, units) {
    if (formula.index === 0) {
      return formula;
    }
    const entries = [...formula.entries];
    if (formula.index < formula.count) {
      entries[formula.index] = units;
    }
    return { ...formula, index: formula.index - 1, entries, results: null };
  }

  /**
   * @param {object} formula the entry
   * @returns {string[]} the units typed before for the current variable
   */
  function unitsOf(formula) {
    return formula.entries[formula.index] ?? [];
  }

  state.formula = { start, restart, confirm, back, unitsOf };
})();
