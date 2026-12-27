/*
 * Geckulator - core: reading the input
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: splits the input into words such as numbers, operators and functions.
 * The input is a string, or a list of units with one unit per pressed key. A number in
 * degrees, minutes and seconds such as 2°30′15″ is one word.
 * Not here: no check of the order of the words (see translate.js).
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Variables of the calculator, and the name of the memory.
  const VARIABLE_NAMES = ['A', 'B', 'C', 'D', 'X', 'Y'];
  const MEMORY_NAME = 'M';

  // Every symbol that may appear in the input, mapped to [type, name].
  const SYMBOLS = new Map();

  // Each of the texts is read as a word with this type and name.
  function addSymbols(type, name, texts) {
    for (const text of texts) {
      SYMBOLS.set(text, [type, name]);
    }
  }

  for (const name of ['sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan']) {
    addSymbols('function', name, [name]);
  }
  for (const name of ['sinh', 'cosh', 'tanh', 'arsinh', 'arcosh', 'artanh']) {
    addSymbols('function', name, [name]);
  }
  for (const name of ['ln', 'log', 'abs', 'arg']) {
    addSymbols('function', name, [name]);
  }
  // The key "Int": the whole part of a number.
  addSymbols('function', 'int', ['Int']);
  // The key "₂log x".
  addSymbols('function', 'log2', ['log₂']);
  // "konj" and "konjugiert" are the German names, as in "konjugiert(3+4i)".
  addSymbols('function', 'conj', ['conj', 'konj', 'konjugiert']);
  addSymbols('function', 're', ['Re']);
  addSymbols('function', 'im', ['Im']);
  addSymbols('root', 'sqrt', ['√']);
  addSymbols('root', 'cbrt', ['∛', '³√']);

  addSymbols('operator', 'add', ['+']);
  addSymbols('operator', 'subtract', ['−', '-']);
  addSymbols('operator', 'multiply', ['×', '*', '·']);
  addSymbols('operator', 'divide', ['÷', '/', ':']);
  addSymbols('operator', 'power', ['^']);
  addSymbols('operator', 'polar', ['∠']);
  // The bar of the key "a/b".
  addSymbols('operator', 'fraction', ['⁄']);
  addSymbols('operator', 'combinations', ['nCr']);
  addSymbols('operator', 'permutations', ['nPr']);
  // The key "ₐ√x". Its unit keeps the first name of the key: stored histories contain it.
  addSymbols('operator', 'root', ['ˣ√']);
  // The key "ₐlog x": the base stands before it, as in 2ₐlog8.
  addSymbols('operator', 'baseLog', ['ₐlog']);
  // Remainder, greatest common divisor and least common multiple stand between their two
  // numbers, like nCr; "rnd" stands between a value and the number of places to round to.
  addSymbols('operator', 'remainder', ['mod']);
  addSymbols('operator', 'gcd', ['gcd']);
  addSymbols('operator', 'lcm', ['lcm']);
  addSymbols('operator', 'roundTo', ['rnd']);

  addSymbols('postfix', 'square', ['²']);
  addSymbols('postfix', 'cube', ['³']);
  addSymbols('postfix', 'reciprocal', ['⁻¹']);
  addSymbols('postfix', 'factorial', ['!']);
  addSymbols('postfix', 'percent', ['%']);
  // The marks of the key "°′″" behind a value that is no typed number, as in Ans°.
  addSymbols('postfix', 'degrees', ['°']);
  addSymbols('postfix', 'arcminutes', ['′']);
  addSymbols('postfix', 'arcseconds', ['″']);
  // The marks of the key "DRG": the value before them is an angle in this unit.
  addSymbols('postfix', 'angleDegrees', ['deg']);
  addSymbols('postfix', 'angleRadians', ['rad']);
  addSymbols('postfix', 'angleGon', ['gon']);

  addSymbols('open', '(', ['(']);
  addSymbols('close', ')', [')']);
  addSymbols('bar', '|', ['|']);

  addSymbols('name', 'pi', ['π', 'pi']);
  // "ℯ" is the key for Euler's number. It is never read as part of a number.
  addSymbols('name', 'e', ['e', 'ℯ']);
  addSymbols('name', 'i', ['i']);
  // "⏨" is the 10 of the key 10ˣ and "②" the 2 of 2ˣ. They do not join the digits
  // before them.
  addSymbols('name', 'ten', ['⏨']);
  addSymbols('name', 'two', ['②']);
  addSymbols('name', 'Ans', ['Ans']);
  // The key "rand": a random number.
  addSymbols('name', 'rand', ['rand']);
  for (const name of [...VARIABLE_NAMES, MEMORY_NAME]) {
    addSymbols('name', name, [name]);
  }
  // The constants of the key "cons" have their own units, e.g. "const:c".
  for (const constant of core.CONSTANTS) {
    addSymbols('name', constant.name, [constant.input]);
  }

  // Longest symbols first, so that "cosh" is not read as "cos" followed by "h".
  const SYMBOL_TEXTS = [...SYMBOLS.keys()].sort((a, b) => b.length - a.length);

  // Digits with "," or "." and an optional exponent such as E-20.
  const NUMBER_PATTERN = /^(\d+([.,]\d*)?|[.,]\d+)([eE][+\-−]?\d+)?/;
  // A digit key of HEX, e.g. "hF", and the number they are joined to, e.g. "#1F".
  const HEX_UNIT_PATTERN = /^h([0-9A-F])$/;
  const HEX_NUMBER_PATTERN = /^#([0-9A-F]+)/;
  // The marks of degrees, minutes and seconds, and a number without an exponent before one.
  const SEXAGESIMAL_MARKS = ['°', '′', '″'];
  const MARKED_NUMBER = '(\\d+(?:[.,]\\d*)?|[.,]\\d+)';
  // "2°30′15,5″"; each of the three parts may be missing, as in "2°" or "30′15″".
  const SEXAGESIMAL_PATTERN = new RegExp(
    `^(?:${MARKED_NUMBER}°)?(?:${MARKED_NUMBER}′)?(?:${MARKED_NUMBER}″)?`,
  );

  // True if the unit is a part of the number that was typed so far.
  function belongsToNumber(number, unit) {
    if (/^[0-9.,E]$/.test(unit)) {
      return true;
    }
    // A mark directly behind digits, and the digits after it: 2°30′ is one number.
    if (SEXAGESIMAL_MARKS.includes(unit)) {
      return /[0-9.,]$/.test(number);
    }
    if (unit === 'e') {
      return number !== '';
    }
    if (unit === '+' || unit === '−' || unit === '-') {
      return /[eE]$/.test(number);
    }
    return false;
  }

  // Joins the single keys of a number, e.g. "1", ",", "5" to "1,5", and the digit
  // keys of HEX, e.g. "h1", "hF" to "#1F".
  function joinNumberUnits(units) {
    const texts = [];
    let number = '';
    let hexDigits = '';
    function endNumber() {
      if (number !== '') {
        texts.push(number);
        number = '';
      }
    }
    function endHexNumber() {
      if (hexDigits !== '') {
        texts.push(`#${hexDigits}`);
        hexDigits = '';
      }
    }
    for (const unit of units) {
      const hexMatch = HEX_UNIT_PATTERN.exec(unit);
      if (hexMatch !== null) {
        endNumber();
        hexDigits += hexMatch[1];
      } else {
        endHexNumber();
        if (belongsToNumber(number, unit)) {
          number += unit;
        } else {
          endNumber();
          texts.push(unit);
        }
      }
    }
    endNumber();
    endHexNumber();
    return texts;
  }

  // The next four functions read the word at the start of "rest", the input not yet read,
  // and give its type, name and length. The three for numbers give null if there is none.
  function readHexNumber(rest) {
    const match = HEX_NUMBER_PATTERN.exec(rest);
    if (match === null) {
      return null;
    }
    const value = parseInt(match[1], 16);
    if (!Number.isSafeInteger(value)) {
      throw new core.CalcError('hexRange');
    }
    return { type: 'number', name: String(value), length: match[0].length };
  }

  // "2°30′15″" as one word with the name "2 30 15"; a missing part is 0.
  function readSexagesimal(rest) {
    const [text, ...parts] = SEXAGESIMAL_PATTERN.exec(rest);
    if (text === '') {
      return null;
    }
    const numbers = parts.map((part) => (part ?? '0').replace(',', '.'));
    return { type: 'sexagesimal', name: numbers.join(' '), length: text.length };
  }

  function readNumber(rest) {
    const match = NUMBER_PATTERN.exec(rest);
    if (match === null) {
      return null;
    }
    const after = rest.charAt(match[0].length);
    // A second comma or point, e.g. "1,5,2".
    if (/^[0-9.,]$/.test(after)) {
      throw new core.CalcError('badNumber');
    }
    const name = match[0].replace(',', '.').replace('−', '-');
    return { type: 'number', name, length: match[0].length };
  }

  function readSymbol(rest, isLast) {
    const text = SYMBOL_TEXTS.find((symbol) => rest.startsWith(symbol));
    if (text === undefined) {
      // The digits of the exponent are still missing, as in "2E" or "2E−".
      if (isLast && /^E[+\-−]?$/.test(rest)) {
        throw new core.CalcError('incomplete');
      }
      // An "E" without a number on both sides, as in "E5".
      if (rest.startsWith('E')) {
        throw new core.CalcError('exponent');
      }
      // A comma or point that does not belong to a number, e.g. "π,".
      if (rest.startsWith(',') || rest.startsWith('.')) {
        throw new core.CalcError('badNumber');
      }
      const [character] = rest;
      throw new core.CalcError('unknownSymbol', character);
    }
    const [type, name] = SYMBOLS.get(text);
    return { type, name, length: text.length };
  }

  // Adds the words of a text to "words"; spaces are skipped.
  function readText(text, words, isLast) {
    let position = 0;
    while (position < text.length) {
      const rest = text.slice(position);
      if (rest.startsWith(' ')) {
        position += 1;
      } else {
        const number = readHexNumber(rest) || readSexagesimal(rest) || readNumber(rest);
        const word = number || readSymbol(rest, isLast);
        words.push({ type: word.type, name: word.name });
        position += word.length;
      }
    }
  }

  /**
   * Splits the input into words.
   * @param {string|string[]} input a string, or one unit per pressed key
   * @returns {{type: string, name: string}[]} the words
   * @throws {CalcError} if the input contains something unknown
   */
  function readWords(input) {
    let texts = [input];
    if (Array.isArray(input)) {
      texts = joinNumberUnits(input);
    }
    const words = [];
    texts.forEach((text, index) => readText(text, words, index === texts.length - 1));
    return words;
  }

  core.VARIABLE_NAMES = VARIABLE_NAMES;
  core.MEMORY_NAME = MEMORY_NAME;
  core.readWords = readWords;
})();
