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
 *   readSum      a + b, a - b, and a rnd b, which rounds all before it
 *   readProduct  a × b, a ÷ b, a mod b, a gcd b, a lcm b, and "2π" without an operator
 *   readLink     a ∠ b, a nCr b, a nPr b
 *   readFraction a ⁄ b, the bar of the key "a/b", and the mixed number a⁄b⁄c
 *   readSigned   -a
 *   readPower    a ^ b, a ˣ√ b, a ₐlog b (from right to left)
 *   readPostfix  a², a³, a⁻¹, a!, a%, a°, a′, a″
 *   readPrimary  numbers, names, brackets, functions and roots
 *
 * Every read function returns a part { code, percentOf, rank, whole, negated }. "percentOf"
 * is set if the part is exactly "something %", because "a + b%" means "a plus b percent of
 * a". "rank" tells whether the code needs brackets inside another operation. "whole" marks a
 * typed whole number and "negated" is the part behind a minus sign; the mixed number needs
 * both.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  const SUM_OPERATORS = ['add', 'subtract'];
  // "rnd" stands where a plus could stand: it rounds all that is before it.
  const SUM_LEVEL_OPERATORS = [...SUM_OPERATORS, 'roundTo'];
  const PRODUCT_OPERATORS = ['multiply', 'divide', 'remainder', 'gcd', 'lcm'];
  const LINK_OPERATORS = ['polar', 'combinations', 'permutations'];
  const POWER_OPERATORS = ['power', 'root', 'baseLog'];
  const PERCENT_FUNCTIONS = { add: 'addPercent', subtract: 'subtractPercent' };
  const OPERATOR_SIGNS = { add: '+', subtract: '-', multiply: '*', divide: '/' };

  const SUM_RANK = 1;
  const PRODUCT_RANK = 2;
  // Numbers, names and function calls never need brackets.
  const ATOM_RANK = 3;

  // A translated part, see the header.
  function part(code, percentOf = null, rank = ATOM_RANK) {
    return { code, percentOf, rank, whole: false, negated: null };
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

  // The sum of a + b and a − b, with percent as a share: 200 + 10% is 220.
  function addToSum(operator, sum, right) {
    if (right.percentOf !== null) {
      return call(PERCENT_FUNCTIONS[operator], sum, right.percentOf);
    }
    return operation(operator, SUM_RANK, sum, right);
  }

  function readSum(parser) {
    let result = readProduct(parser);
    let operator = takeOperator(parser, SUM_LEVEL_OPERATORS);
    while (operator !== null) {
      if (operator === 'roundTo') {
        // All before "rnd" is rounded, and only the next number says to how many places: 1÷3
        // rnd 2 is 0,33. What follows goes on with the rounded value.
        const rounded = call('roundTo', result, readSigned(parser));
        result = continueProduct(parser, continueLink(parser, rounded));
      } else {
        result = addToSum(operator, result, readProduct(parser));
      }
      operator = takeOperator(parser, SUM_LEVEL_OPERATORS);
    }
    return result;
  }

  // True if the next word multiplies without an operator, as in "2π" or "3(4+1)".
  function startsImplicitFactor(parser) {
    const word = peek(parser);
    if (word === undefined) {
      return false;
    }
    const isNumber = word.type === 'number' || word.type === 'sexagesimal';
    const startsValue = isNumber || ['name', 'function', 'root', 'open'].includes(word.type);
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
    if (isNumber) {
      throw new core.CalcError('missingOperator');
    }
    return true;
  }

  // One step of a product: × and ÷ are written as operators, "mod", "gcd" and "lcm" as calls.
  function productOf(operator, left, right) {
    if (OPERATOR_SIGNS[operator] === undefined) {
      return call(operator, left, right);
    }
    return operation(operator, PRODUCT_RANK, left, right);
  }

  function readProduct(parser) {
    return continueProduct(parser, readLink(parser));
  }

  // The product that starts with the part "first", from left to right: 2×7 mod 4 is
  // (2×7) mod 4.
  function continueProduct(parser, first) {
    let result = first;
    for (;;) {
      const operator = takeOperator(parser, PRODUCT_OPERATORS);
      if (operator !== null) {
        result = productOf(operator, result, readLink(parser));
      } else if (startsImplicitFactor(parser)) {
        result = productOf('multiply', result, readLink(parser));
      } else {
        return result;
      }
    }
  }

  function readLink(parser) {
    return continueLink(parser, readFraction(parser));
  }

  // The links that start with the part "first".
  function continueLink(parser, first) {
    let result = first;
    let operator = takeOperator(parser, LINK_OPERATORS);
    while (operator !== null) {
      result = call(operator, result, readFraction(parser));
      operator = takeOperator(parser, LINK_OPERATORS);
    }
    return result;
  }

  // True if the part is one typed whole number, with or without a sign.
  function isWholeNumber(operand) {
    if (operand.negated !== null) {
      return isWholeNumber(operand.negated);
    }
    return operand.whole;
  }

  // a⁄b⁄c is the mixed number a + b⁄c. A sign in front belongs to all of it: −2⁄1⁄3 is
  // −(2 + 1⁄3).
  function mixedNumber(whole, numerator, denominator) {
    if (whole.negated !== null) {
      return call('negate', mixedNumber(whole.negated, numerator, denominator));
    }
    return call('mixed', whole, numerator, denominator);
  }

  // Two whole numbers and a second bar, typed with the key "a/b" twice, start a mixed number:
  // 2⁄1⁄3 is 2 + 1⁄3. All other bars divide from left to right.
  function readFraction(parser) {
    let result = readSigned(parser);
    if (takeOperator(parser, ['fraction']) === null) {
      return result;
    }
    // A sign before the numerator: no mixed number then, the bars divide, as the display
    // draws them.
    const next = peek(parser);
    const hasSign = next !== undefined && next.type === 'operator' &&
      SUM_OPERATORS.includes(next.name);
    const second = readSigned(parser);
    const startsMixedNumber = isWholeNumber(result) && second.whole && !hasSign;
    if (startsMixedNumber && takeOperator(parser, ['fraction']) !== null) {
      result = mixedNumber(result, second, readSigned(parser));
      // A fourth part, as in 1⁄2⁄3⁄4, would be unclear.
      if (takeOperator(parser, ['fraction']) !== null) {
        throw new core.CalcError('syntax');
      }
      return result;
    }
    result = call('fraction', result, second);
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
    result.negated = operand;
    if (operand.percentOf !== null) {
      // "200 + -10%" still means percent of 200.
      result.percentOf = call('negate', operand.percentOf);
    }
    return result;
  }

  // a ^ b, a ˣ√ b and a ₐlog b. What follows the operator belongs to it, so 2^3ˣ√8 is
  // 2^(3ˣ√8).
  function readPower(parser) {
    const left = readPostfix(parser);
    const operator = takeOperator(parser, POWER_OPERATORS);
    if (operator === null) {
      return left;
    }
    const right = readSigned(parser);
    if (operator === 'baseLog') {
      // The base is typed first, but logBase() takes the number first.
      return call('logBase', right, left);
    }
    return call(operator, left, right);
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
    const result = part(String(number));
    result.whole = /^\d+$/.test(word.name);
    return result;
  }

  // 2°30′15″ is one word with the three numbers "2 30 15", see read.js.
  function readSexagesimal(word) {
    const numbers = word.name.split(' ').map((name) => readNumberValue({ name }));
    return call('sexagesimal', ...numbers);
  }

  // The part after "(" up to the matching ")". Bars outside cannot be closed inside.
  function readInsideBrackets(parser) {
    const barsOutside = parser.openBars;
    parser.openBars = 0;
    const inner = readSum(parser);
    takeClosing(parser, 'close');
    parser.openBars = barsOutside;
    return inner;
  }

  // |x| is abs(x).
  function readBars(parser) {
    parser.openBars += 1;
    const inner = readSum(parser);
    takeClosing(parser, 'bar');
    parser.openBars -= 1;
    return call('abs', inner);
  }

  // The value after a function name, e.g. "(9)".
  function readFunction(parser, name) {
    const open = take(parser);
    if (open === undefined) {
      throw new core.CalcError('incomplete');
    }
    if (open.type !== 'open') {
      throw new core.CalcError('syntax');
    }
    return call(name, readInsideBrackets(parser));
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
      case 'sexagesimal':
        return readSexagesimal(word);
      case 'name':
        return part(word.name);
      case 'open': {
        const inner = readInsideBrackets(parser);
        // A new part without percentOf: "200+(10%)" is 200.1.
        return part(inner.code, null, inner.rank);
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
