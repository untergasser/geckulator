/*
 * Geckulator - core: the public calculation
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: input -> words -> math.js notation -> tree -> check -> value, and the check of a
 * formula of the user without calculating it.
 * Pure functions: everything they need comes in as parameters.
 * Not here: no user interface, no stored data, no texts for users.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Longer input is certainly a mistake. Input that is nested too deeply overflows the
  // recursion before that; failure() reports it as too long as well.
  const MAX_WORDS = 1000;

  // Input -> words -> math.js notation -> checked tree.
  function readInput(input) {
    const words = core.readWords(input);
    if (words.length > MAX_WORDS) {
      throw new core.CalcError('tooLong');
    }
    const tree = globalThis.math.parse(core.translate(words));
    core.checkTree(tree);
    return { words, tree };
  }

  // The answer for a failed calculation.
  function failure(error) {
    if (error instanceof core.CalcError) {
      return { ok: false, error: error.code, detail: error.detail };
    }
    // Nested too deeply for the recursion: a RangeError in Chrome and Safari, an InternalError
    // in Firefox.
    if (error instanceof RangeError || error.name === 'InternalError') {
      return { ok: false, error: 'tooLong' };
    }
    // A programming error: show it in the console, but keep the calculator usable.
    console.error(error);
    return { ok: false, error: 'internal' };
  }

  /**
   * Calculates an input.
   * @param {string|string[]} input e.g. "2+3" or ["2", "+", "3"]
   * @param {object} [context]
   * @param {string} [context.angleMode] "DEG", "RAD" or "GON"
   * @param {{re: number, im: number}} [context.ans] the last result
   * @param {object} [context.variables] values of A, B, C, D, X, Y and M (memory)
   * @param {function(): number} [context.random] the numbers of the key "rand", from 0 to
   *   below 1, see core.randomSource
   * @returns {{ok: true, value: {re: number, im: number}} |
   *           {ok: false, error: string, detail: (string|undefined)}}
   */
  function calculate(input, context = {}) {
    try {
      const { tree } = readInput(input);
      const value = core.evaluateTree(tree, { angleMode: 'DEG', ...context });
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }

  /**
   * Checks an input as a formula, without values for its variables.
   * @param {string[]} units as the keys typed them
   * @returns {{ok: true, variables: string[]} |
   *           {ok: false, error: string, detail: (string|undefined)}} the variables in
   *   the order of their first use; "noVariable" if there is none
   */
  function formulaVariables(units) {
    try {
      const { words } = readInput(units);
      const variables = [];
      for (const word of words) {
        const isVariable = word.type === 'name' && core.VARIABLE_NAMES.includes(word.name);
        if (isVariable && !variables.includes(word.name)) {
          variables.push(word.name);
        }
      }
      if (variables.length === 0) {
        throw new core.CalcError('noVariable');
      }
      return { ok: true, variables };
    } catch (error) {
      return failure(error);
    }
  }

  core.calculate = calculate;
  core.formulaVariables = formulaVariables;
})();
