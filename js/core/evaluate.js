/*
 * Geckulator - core: calculating a checked tree
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: walks through a tree that checkTree accepted and calculates its value
 * with the functions in core.FUNCTIONS. math.js does not execute the tree.
 * Not here: no reading of input, no formatting.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { CalcError, makeValue } = core;

  const CONSTANTS = new Map([
    ['pi', makeValue(Math.PI)],
    ['e', makeValue(Math.E)],
    ['i', makeValue(0, 1)],
    ['ten', makeValue(10)],
  ]);
  // The constants of the key "cons".
  for (const constant of core.CONSTANTS) {
    CONSTANTS.set(constant.name, makeValue(constant.value));
  }

  // Constants come first, so that no variable can ever replace i or e.
  function lookUp(name, context) {
    if (CONSTANTS.has(name)) {
      return CONSTANTS.get(name);
    }
    if (name === 'Ans') {
      return context.ans || makeValue(0);
    }
    const variables = context.variables || {};
    if (!variables[name]) {
      throw new CalcError('emptyVariable', name);
    }
    return makeValue(variables[name].re, variables[name].im);
  }

  function checkRange(value) {
    if (Number.isNaN(value.re) || Number.isNaN(value.im)) {
      throw new CalcError('undefinedResult');
    }
    if (!Number.isFinite(value.re) || !Number.isFinite(value.im)) {
      throw new CalcError('tooLarge');
    }
    return value;
  }

  /**
   * Calculates the value of a checked tree.
   * @param {object} node a tree from math.parse that passed checkTree
   * @param {{angleMode: string, ans: object, variables: object}} context
   * @returns {{re: number, im: number}} the result
   * @throws {CalcError} e.g. "divisionByZero" or "tooLarge"
   */
  function evaluateTree(node, context) {
    if (node.isConstantNode) {
      return makeValue(node.value);
    }
    if (node.isSymbolNode) {
      return lookUp(node.name, context);
    }
    if (node.isParenthesisNode) {
      return evaluateTree(node.content, context);
    }
    let name = node.fn.name;
    if (node.isOperatorNode) {
      name = node.fn;
    }
    const values = node.args.map((argument) => evaluateTree(argument, context));
    const calculate = core.FUNCTIONS.get(name);
    return checkRange(calculate(context.angleMode, ...values));
  }

  core.evaluateTree = evaluateTree;
})();
