/*
 * Geckulator - core: values and errors
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the number type of the calculator (a plain object { re, im }, sometimes with
 * an exact fraction, see fractions.js, and with marks for the form in which it is shown),
 * the rules that remove rounding noise, and the error type of the core.
 * Not here: no user interface, no stored data, no texts for users.
 */
(function () {
  'use strict';

  const Geckulator = (globalThis.Geckulator = globalThis.Geckulator || {});
  const core = (Geckulator.core = Geckulator.core || {});

  // A part that is smaller than this fraction of the other part is rounding noise.
  const PART_NOISE_LIMIT = 1e-14;
  // A sum that is smaller than this fraction of its largest term is rounding noise.
  const SUM_NOISE_LIMIT = 4 * Number.EPSILON;
  // How a value is shown: as a fraction, as a mixed number, or in degrees, minutes and seconds.
  const FORM_MARKS = ['fraction', 'mixed', 'sexagesimal'];

  /**
   * An input that cannot be calculated. "code" names the reason, "detail" the symbol or
   * variable that the message is about.
   */
  class CalcError extends Error {
    constructor(code, detail) {
      super(code);
      this.code = code;
      this.detail = detail;
    }
  }

  /**
   * Creates a value.
   * @param {number} re real part
   * @param {number} [im] imaginary part
   * @returns {{re: number, im: number}} the value
   */
  function makeValue(re, im = 0) {
    // Adding 0 turns -0 into 0. With -0, ln(-1) would be -iπ instead of iπ.
    return { re: re + 0, im: im + 0 };
  }

  /**
   * @param {object} value
   * @returns {object} a copy with the exact fraction and the marks of its form, if it has them
   */
  function copyValue(value) {
    const copy = makeValue(value.re, value.im);
    if (value.exact !== undefined) {
      copy.exact = value.exact;
    }
    for (const mark of FORM_MARKS) {
      if (value[mark]) {
        copy[mark] = true;
      }
    }
    return copy;
  }

  /**
   * Removes a real or imaginary part that only exists because of rounding.
   * @param {{re: number, im: number}} value
   * @returns {{re: number, im: number}} the cleaned value
   */
  function removeNoise(value) {
    if (Math.abs(value.im) <= Math.abs(value.re) * PART_NOISE_LIMIT) {
      return makeValue(value.re, 0);
    }
    if (Math.abs(value.re) <= Math.abs(value.im) * PART_NOISE_LIMIT) {
      return makeValue(0, value.im);
    }
    return value;
  }

  /**
   * Adds two real numbers. 0.1 + 0.2 - 0.3 gives 0 and not 5.6e-17.
   * Whole numbers are exact and are never changed.
   * @param {number} x
   * @param {number} y
   * @returns {number} the sum
   */
  function addReal(x, y) {
    const sum = x + y;
    // An overflow is not rounding noise.
    if (!Number.isFinite(sum) || (Number.isInteger(x) && Number.isInteger(y))) {
      return sum;
    }
    const largest = Math.max(Math.abs(x), Math.abs(y));
    if (Math.abs(sum) <= largest * SUM_NOISE_LIMIT) {
      return 0;
    }
    return sum;
  }

  /**
   * Converts a value into what math.js expects.
   * @param {{re: number, im: number}} value
   * @returns {number|object} a number, or a math.js complex number
   */
  function toMathValue(value) {
    if (value.im === 0) {
      return value.re;
    }
    return globalThis.math.complex(value.re, value.im);
  }

  /**
   * Converts a math.js result into a value without rounding noise.
   * @param {number|object} result a number, or a math.js complex number
   * @returns {{re: number, im: number}} the value
   */
  function fromMathValue(result) {
    if (typeof result === 'number') {
      return makeValue(result);
    }
    return removeNoise(makeValue(result.re, result.im));
  }

  core.CalcError = CalcError;
  core.makeValue = makeValue;
  core.copyValue = copyValue;
  core.removeNoise = removeNoise;
  core.addReal = addReal;
  core.toMathValue = toMathValue;
  core.fromMathValue = fromMathValue;
})();
