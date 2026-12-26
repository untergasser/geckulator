/*
 * Geckulator - core: translating to math.js notation
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: applies the calculator's rules of precedence and writes the expression in
 * math.js notation, e.g. "200+10%" becomes "addPercent(200, 10)" and "2π" becomes
 * "2 * pi". Only + - * / are written as operators, all the rest as function calls.
 * Not here: nothing is calculated.
 *
 * Precedence, from weak to strong (see docs/CALCULATION_RULES.md):
 *   readSum      a + b, a - b
 *   readProduct  a × b, a ÷ b, and "2π" without an operator
 *   readLink     a ∠ b, a nCr b, a nPr b, a ˣ√ b
 *   readFraction a ⁄ b, the bar of the key "a/b"
 *   readSigned   -a
 *   readPower    a ^ b (from right to left)
 *   readPostfix  a², a³, a⁻¹, a!, a%
 *   readPrimary  numbers, names, brackets, functions and roots
 *
 * Every read function returns a part { code, percentOf, rank }. "percentOf" is set if
 * the part is exactly "something %", because "a + b%" means "a plus b percent of a".
 * "rank" tells whether the code needs brackets inside another operation.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  const SUM_OPERATORS = ['add', 'subtract'];
  const PRODUCT_OPERATORS = ['multiply', 'divide'];
  const LINK_OPERATORS = ['polar', 'combinations', 'permutations', 'root'];
  const PERCENT_FUNCTIONS = { add: 'addPercent', subtract: 'subtractPercent' };
  const OPERATOR_SIGNS = { add: '+', subtract: '-', multiply: '*', divide: '/' };

  const SUM_RANK = 1;
  const PRODUCT_RANK = 2;
  // Numbers, names and function calls never need brackets.
  const ATOM_RANK = 3;

  // A translated part, see the header.
  function part(code, percentOf = null, rank = ATOM_RANK) {
    return { code, percentOf, rank };
  }

  // The code of an operand, in brackets if needed.
  function bracketed(operand, needed) {
    if (needed) {
      return `(${operand.code})`;
    }
    return operand.code;
  }

  // + - * / are written as operators. math.js reads long chains of them without deep
  // recursion, unlike deeply nested function calls. On the right, a part of the same rank
  // needs brackets too, as in 8 / (4 / 2).
  function operation(name, rank, left, right) {
    const leftCode = bracketed(left, left.rank < rank);
    const rightCode = bracketed(right, right.rank <= rank);
    return part(`${leftCode} ${OPERATOR_SIGNS[name]} ${rightCode}`, null, rank);
  }

  // A function call, e.g. "sqrt(9)".
  function call(name, ...parts) {
    const codes = parts.map((operand) => operand.code);
    return part(`${name}(${codes.join(', ')})`);
  }

  // The parser holds the words, the position of the next one and the number of open bars.
  // peek shows the next word, take also moves on.
  function peek(parser) {
    return parser.words[parser.position];
  }

  function take(parser) {
    const word = peek(parser);
    parser.position += 1;
    return word;
  }

  // Takes the next word if it has the given type.
  function takeType(parser, type) {
    const word = peek(parser);
    if (word !== undefined && word.type === type) {
      return take(parser);
    }
    return null;
  }

  // Takes the next word if it is one of the operators. Returns its name or null.
  function takeOperator(parser, names) {
    const word = peek(parser);
    if (word !== undefined && word.type === 'operator' && names.includes(word.name)) {
      take(parser);
      return word.name;
    }
    return null;
  }

  // A closing bracket or bar may be left out at the end of the input.
  function takeClosing(parser, type) {
    if (peek(parser) === undefined) {
      return;
    }
    if (takeType(parser, type) === null) {
      throw new core.CalcError('syntax');
    }
  }

  function readSum(parser) {
    let result = readProduct(parser);
    let operator = takeOperator(parser, SUM_OPERATORS);
    while (operator !== null) {
      const right = readProduct(parser);
      if (right.percentOf !== null) {
        result = call(PERCENT_FUNCTIONS[operator], result, right.percentOf);
      } else {
        result = operation(operator, SUM_RANK, result, right);
      }
      operator = takeOperator(parser, SUM_OPERATORS);
    }
    return result;
  }

  // True if the next word multiplies without an operator, as in "2π" or "3(4+1)".
  function startsImplicitFactor(parser) {
    const word = peek(parser);
    if (word === undefined) {
      return false;
    }
    const startsValue = ['number', 'name', 'function', 'root', 'open'].includes(word.type);
    // Inside |x|, the next "|" closes it and starts no factor.
    const startsBars = word.type === 'bar' && parser.openBars === 0;
    if (!startsValue && !startsBars) {
      return false;
    }
    const previous = parser.words[parser.position - 1];
    // "50%2" and "2 3" would be unclear, they need an operator.
    if (previous.name === 'percent') {
      throw new core.CalcError('afterPercent');
    }
    if (word.type === 'number') {
      throw new core.CalcError('missingOperator');
    }
    return true;
  }

  function readProduct(parser) {
    let result = readLink(parser);
    for (;;) {
      const operator = takeOperator(parser, PRODUCT_OPERATORS);
      if (operator !== null) {
        result = operation(operator, PRODUCT_RANK, result, readLink(parser));
      } else if (startsImplicitFactor(parser)) {
        result = operation('multiply', PRODUCT_RANK, result, readLink(parser));
      } else {
        return result;
      }
    }
  }

  function readLink(parser) {
    let result = readFraction(parser);
    let operator = takeOperator(parser, LINK_OPERATORS);
    while (operator !== null) {
      result = call(operator, result, readFraction(parser));
      operator = takeOperator(parser, LINK_OPERATORS);
    }
    return result;
  }

  function readFraction(parser) {
    let result = readSigned(parser);
    while (takeOperator(parser, ['fraction']) !== null) {
      result = call('fraction', result, readSigned(parser));
    }
    return result;
  }

  function readSigned(parser) {
    if (takeOperator(parser, ['add']) !== null) {
      return readSigned(parser);
    }
    if (takeOperator(parser, ['subtract']) === null) {
      return readPower(parser);
    }
    const operand = readSigned(parser);
    const result = call('negate', operand);
    if (operand.percentOf !== null) {
      // "200 + -10%" still means percent of 200.
      result.percentOf = call('negate', operand.percentOf);
    }
    return result;
  }

  function readPower(parser) {
    const base = readPostfix(parser);
    if (takeOperator(parser, ['power']) === null) {
      return base;
    }
    return call('power', base, readSigned(parser));
  }

  function readPostfix(parser) {
    let result = readPrimary(parser);
    let word = takeType(parser, 'postfix');
    while (word !== null) {
      if (word.name === 'percent') {
        result = part(`percent(${result.code})`, result);
      } else {
        result = call(word.name, result);
      }
      word = takeType(parser, 'postfix');
    }
    return result;
  }

  function readNumberValue(word) {
    const number = Number(word.name);
    if (!Number.isFinite(number)) {
      throw new core.CalcError('tooLarge');
    }
    return part(String(number));
  }

  // The part after "(" up to the matching ")". Bars outside cannot be closed inside.
  function readInsideBrackets(parser) {
    const barsOutside = parser.openBars;
    parser.openBars = 0;
    const parts = [readSum(parser)];
    while (takeType(parser, 'separator') !== null) {
      parts.push(readSum(parser));
    }
    takeClosing(parser, 'close');
    parser.openBars = barsOutside;
    return parts;
  }

  // |x| is abs(x).
  function readBars(parser) {
    parser.openBars += 1;
    const inner = readSum(parser);
    takeClosing(parser, 'bar');
    parser.openBars -= 1;
    return call('abs', inner);
  }

  // The arguments after a function name, e.g. "(9)" or "(8;2)".
  function readFunction(parser, name) {
    const open = take(parser);
    if (open === undefined) {
      throw new core.CalcError('incomplete');
    }
    if (open.type !== 'open') {
      throw new core.CalcError('syntax');
    }
    const parts = readInsideBrackets(parser);
    // "log" may have a second argument, the base: log(8;2) is 3.
    if (name === 'log' && parts.length === 2) {
      return call('logBase', ...parts);
    }
    if (parts.length !== 1) {
      throw new core.CalcError('argumentCount');
    }
    return call(name, ...parts);
  }

  // A root covers exactly the next number or bracket: √9, √(4+5), √-4.
  function readRoot(parser, name) {
    const negative = takeOperator(parser, ['subtract']) !== null;
    let operand = readPrimary(parser);
    if (negative) {
      operand = call('negate', operand);
    }
    return call(name, operand);
  }

  function readPrimary(parser) {
    const word = take(parser);
    if (word === undefined) {
      throw new core.CalcError('incomplete');
    }
    switch (word.type) {
      case 'number':
        return readNumberValue(word);
      case 'name':
        return part(word.name);
      case 'open': {
        const parts = readInsideBrackets(parser);
        if (parts.length !== 1) {
          throw new core.CalcError('syntax');
        }
        // A new part without percentOf: "200+(10%)" is 200.1.
        return part(parts[0].code, null, parts[0].rank);
      }
      case 'bar':
        return readBars(parser);
      case 'function':
        return readFunction(parser, word.name);
      case 'root':
        return readRoot(parser, word.name);
      default:
        throw new core.CalcError('syntax');
    }
  }

  /**
   * Translates words into an expression for math.parse.
   * @param {{type: string, name: string}[]} words result of readWords
   * @returns {string} the expression in math.js notation
   * @throws {CalcError} if the words do not form a complete expression
   */
  function translate(words) {
    if (words.length === 0) {
      throw new core.CalcError('empty');
    }
    const parser = { words, position: 0, openBars: 0 };
    const result = readSum(parser);
    const leftOver = peek(parser);
    if (leftOver !== undefined) {
      if (leftOver.type === 'close' || leftOver.type === 'bar') {
        throw new core.CalcError('unbalanced');
      }
      throw new core.CalcError('syntax');
    }
    return result.code;
  }

  core.translate = translate;
})();
