/*
 * Geckulator - core: checking the math.js expression tree
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: allows only numbers, known names, brackets, the operators + - * / and calls
 * of known functions. Everything else that math.js can parse (units, matrices, texts,
 * assignments, property access, other operators) is rejected before anything is
 * calculated.
 * Not here: nothing is calculated.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Constants, the last result and the variables.
  const ALLOWED_NAMES = [
    'pi', 'e', 'i', 'ten', 'two', 'Ans', 'rand', ...core.VARIABLE_NAMES, core.MEMORY_NAME,
    ...core.CONSTANTS.map((constant) => constant.name),
  ];
  // The operators of translate.js. math.js names them like our functions.
  const OPERATORS = new Map([
    ['add', '+'],
    ['subtract', '-'],
    ['multiply', '*'],
    ['divide', '/'],
  ]);

  // Only + - * / between two sides; math.js knows many more operators.
  function isAllowedOperator(node) {
    return OPERATORS.get(node.fn) === node.op && !node.implicit && node.args.length === 2;
  }

  // Only a call of a name in core.FUNCTIONS, never of a property or another function.
  function isKnownCall(node) {
    return node.fn.isSymbolNode && core.FUNCTIONS.has(node.fn.name);
  }

  /**
   * Checks a tree from math.parse.
   * @param {object} node root node of the tree
   * @throws {CalcError} "notAllowed" for anything that is not on the lists
   */
  function checkTree(node) {
    if (node.isConstantNode && typeof node.value === 'number') {
      return;
    }
    if (node.isSymbolNode && ALLOWED_NAMES.includes(node.name)) {
      return;
    }
    if (node.isParenthesisNode) {
      checkTree(node.content);
      return;
    }
    const isOperator = node.isOperatorNode && isAllowedOperator(node);
    const isCall = node.isFunctionNode && isKnownCall(node);
    if (isOperator || isCall) {
      for (const argument of node.args) {
        checkTree(argument);
      }
      return;
    }
    throw new core.CalcError('notAllowed');
  }

  core.checkTree = checkTree;
})();
