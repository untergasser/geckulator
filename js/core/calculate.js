/*
 * Geckulator - core: the public calculation
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: input -> words -> math.js notation -> tree -> check -> value.
 * A pure function: everything it needs comes in as parameters.
 * Not here: no user interface, no stored data, no texts for users.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Longer input is certainly a mistake and could overflow the recursion.
  const MAX_WORDS = 1000;

  /**
   * Calculates an input.
   * @param {string|string[]} input e.g. "2+3" or ["2", "+", "3"]
   * @param {object} [context]
   * @param {string} [context.angleMode] "DEG" or "RAD"
   * @param {{re: number, im: number}} [context.ans] the last result
   * @param {object} [context.variables] values of A, B, C, D, X, Y and M (memory)
   * @returns {{ok: true, value: {re: number, im: number}} |
   *           {ok: false, error: string, detail: (string|undefined)}}
   */
  function calculate(input, context = {}) {
    try {
      const words = core.readWords(input);
      if (words.length > MAX_WORDS) {
        throw new core.CalcError('tooLong');
      }
      const code = core.translate(words);
      const tree = globalThis.math.parse(code);
      core.checkTree(tree);
      const value = core.evaluateTree(tree, { angleMode: 'DEG', ...context });
      return { ok: true, value };
    } catch (error) {
      if (error instanceof core.CalcError) {
        return { ok: false, error: error.code, detail: error.detail };
      }
      // A programming error: show it in the console, but keep the calculator usable.
      console.error(error);
      return { ok: false, error: 'internal' };
    }
  }

  core.calculate = calculate;
})();
