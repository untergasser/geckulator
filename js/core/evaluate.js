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
  const { CalcError, makeValue, copyValue } = core;
  const { literalValue } = core.fractions;

  const NAMED_VALUES = new Map([
    ['pi', makeValue(Math.PI)],
    ['e', makeValue(Math.E)],
    ['i', makeValue(0, 1)],
    ['ten', makeValue(10)],
    ['two', makeValue(2)],
  ]);
  // The constants of the key "cons".
  for (const constant of core.CONSTANTS) {
    NAMED_VALUES.set(constant.name, makeValue(constant.value, constant.im));
  }

  // Constants come first, so that no variable can ever replace i or e.
  function lookUp(name, context) {
    // The 10 and 2 of the keys 10ˣ and 2ˣ are exact numbers.
    if (name === 'ten' || name === 'two') {
      return literalValue(NAMED_VALUES.get(name).re);
    }
    if (NAMED_VALUES.has(name)) {
      return NAMED_VALUES.get(name);
    }
    if (name === 'Ans') {
      return context.ans || makeValue(0);
    }
    const variables = context.variables || {};
    if (!variables[name]) {
      throw new CalcError('emptyVariable', name);
    }
    return copyValue(variables[name]);
  }

  /**
   * JavaScript gives NaN or Infinity instead of an error.
   * @param {{re: number, im: number}} value
   * @returns {{re: number, im: number}} the same value
   * @throws {CalcError} "undefinedResult" or "tooLarge"
   */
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
      return literalValue(node.value);
    }
    if (node.isSymbolNode) {
      return lookUp(node.name, context);
    }
    if (node.isParenthesisNode) {
      return evaluateTree(node.content, context);
    }
    // In a call, "fn" is a node with the name; in an operator, it is the name itself.
    let name = node.fn.name;
    if (node.isOperatorNode) {
      name = node.fn;
    }
    const values = node.args.map((argument) => evaluateTree(argument, context));
    const calculate = core.FUNCTIONS.get(name);
    return checkRange(calculate(context.angleMode, ...values));
  }

  core.checkRange = checkRange;
  core.evaluateTree = evaluateTree;
})();
