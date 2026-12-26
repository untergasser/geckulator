/*
 * Geckulator - core: formatting results
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: turns a value into text with 12 significant digits, in the formats normal,
 * scientific (SCI) and engineering (ENG), whole numbers in base 16 (HEX), complex numbers
 * as a+bi or r∠φ, and exact fractions as "1⁄3". The decimal mark is a comma, or a point if
 * asked for; numbers of HEX can get a prefix such as "0x".
 * Not here: nothing is calculated, nothing is shown on screen.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  const DIGITS = 12;
  // Normal format switches to an exponent outside of this range.
  const LARGEST_EXPONENT = DIGITS - 1;
  const SMALLEST_EXPONENT = -9;
  // A fraction with a longer numerator or denominator is shown as a decimal number.
  const MAX_FRACTION_DIGITS = 12;
  // HEX shows a number this close to a whole number as whole, e.g. 0.1 × 30.
  const WHOLE_TOLERANCE = 1e-14;

  // The whole number that "number" is apart from rounding noise, or null.
  function nearWhole(number) {
    const rounded = Math.round(number);
    if (Math.abs(number - rounded) <= Math.abs(number) * WHOLE_TOLERANCE) {
      return rounded;
    }
    return null;
  }

  /**
   * @param {{re: number, im: number}} value
   * @returns {string|null} why HEX cannot show the value, "hexInteger" or "hexRange";
   *   null if it can
   */
  function hexProblem(value) {
    const parts = [nearWhole(value.re), nearWhole(value.im)];
    if (parts.includes(null)) {
      return 'hexInteger';
    }
    if (!parts.every(Number.isSafeInteger)) {
      return 'hexRange';
    }
    return null;
  }

  // Rounds to 12 digits and returns them with the decimal exponent:
  // 1234.5 gives { digits: "123450000000", exponent: 3 }.
  function roundToDigits(number) {
    const [mantissa, exponent] = Math.abs(number).toExponential(DIGITS - 1).split('e');
    return { digits: mantissa.replace('.', ''), exponent: Number(exponent) };
  }

  // Puts the comma after "count" digits and drops zeros at the end.
  function placeComma(digits, count) {
    const whole = digits.slice(0, count);
    const fraction = digits.slice(count).replace(/0+$/, '');
    if (fraction === '') {
      return whole;
    }
    return `${whole},${fraction}`;
  }

  // Without an exponent, e.g. "0,00125".
  function formatPlain(digits, exponent) {
    if (exponent >= 0) {
      return placeComma(digits, exponent + 1);
    }
    const zeros = '0'.repeat(-exponent - 1);
    return placeComma(`0${zeros}${digits}`, 1);
  }

  // The exponent is a multiple of "step": 1 in SCI, 3 in ENG.
  function formatWithExponent(digits, exponent, step) {
    const shownExponent = Math.floor(exponent / step) * step;
    const mantissa = placeComma(digits, exponent - shownExponent + 1);
    // "×10⁰" says nothing and is left out.
    if (shownExponent === 0) {
      return mantissa;
    }
    return `${mantissa}e${shownExponent}`;
  }

  /**
   * Formats a real number.
   * @param {number} number a finite number, for "hex" a whole one, see hexProblem
   * @param {string} [numberFormat] "normal", "sci", "eng" or "hex"
   * @returns {string} e.g. "0,333333333333", "7,25741561531e306" or "1F"
   */
  function formatNumber(number, numberFormat = 'normal') {
    if (numberFormat === 'hex') {
      return nearWhole(number).toString(16).toUpperCase();
    }
    if (number === 0) {
      return '0';
    }
    let sign = '';
    if (number < 0) {
      sign = '-';
    }
    const { digits, exponent } = roundToDigits(number);
    if (numberFormat === 'eng') {
      return sign + formatWithExponent(digits, exponent, 3);
    }
    const tooLong = exponent > LARGEST_EXPONENT || exponent < SMALLEST_EXPONENT;
    if (numberFormat === 'sci' || tooLong) {
      return sign + formatWithExponent(digits, exponent, 1);
    }
    return sign + formatPlain(digits, exponent);
  }

  // a+bi; a real part of 0 is left out, and so is the 1 of "1i".
  function formatRectangular(value, numberFormat) {
    let realText = '';
    if (value.re !== 0) {
      realText = formatNumber(value.re, numberFormat);
    }
    let imaginaryText = formatNumber(Math.abs(value.im), numberFormat);
    if (imaginaryText === '1') {
      imaginaryText = '';
    }
    let sign = '';
    if (value.im < 0) {
      sign = '-';
    } else if (realText !== '') {
      sign = '+';
    }
    return `${realText}${sign}${imaginaryText}i`;
  }

  // r∠φ, with φ in the angle mode.
  function formatPolar(value, numberFormat, angleMode) {
    const radius = Math.hypot(value.re, value.im);
    let angle = Math.atan2(value.im, value.re);
    if (angleMode === 'DEG') {
      angle *= 180 / Math.PI;
    }
    return `${formatNumber(radius, numberFormat)}∠${formatNumber(angle, numberFormat)}`;
  }

  // "-1/3" as "-1⁄3", or null if the value is not shown as a fraction.
  function fractionText(value) {
    if (!value.fraction || value.exact === undefined || !value.exact.includes('/')) {
      return null;
    }
    const [numerator, denominator] = value.exact.split('/');
    const digits = Math.max(numerator.replace('-', '').length, denominator.length);
    if (digits > MAX_FRACTION_DIGITS) {
      return null;
    }
    return `${numerator}⁄${denominator}`;
  }

  // Complex numbers as a+bi; null if HEX cannot show the value. The prefix stands before
  // every number, e.g. "-0x1A+0x3i".
  function formatHexValue(value, prefix) {
    if (hexProblem(value) !== null) {
      return null;
    }
    let text;
    if (nearWhole(value.im) === 0) {
      text = formatNumber(value.re, 'hex');
    } else {
      text = formatRectangular(value, 'hex');
    }
    return text.replace(/[0-9A-F]+/g, (digits) => `${prefix}${digits}`);
  }

  // The text with a decimal comma, which format() turns into a point if asked for.
  function formatValue(value, options) {
    if (options.numberFormat === 'hex') {
      return formatHexValue(value, options.hexPrefix ?? '');
    }
    if (options.showFractions !== false) {
      const fraction = fractionText(value);
      if (fraction !== null) {
        return fraction;
      }
    }
    if (value.im === 0) {
      return formatNumber(value.re, options.numberFormat);
    }
    if (options.complexFormat === 'polar') {
      return formatPolar(value, options.numberFormat, options.angleMode);
    }
    return formatRectangular(value, options.numberFormat);
  }

  /**
   * Formats a result.
   * @param {{re: number, im: number}} value
   * @param {object} [options]
   * @param {string} [options.numberFormat] "normal", "sci", "eng" or "hex"
   * @param {string} [options.complexFormat] "rect" (a+bi) or "polar" (r∠φ)
   * @param {string} [options.angleMode] "DEG" or "RAD", used for r∠φ
   * @param {boolean} [options.showFractions] false shows fractions as decimal numbers
   * @param {string} [options.decimalMark] "," (default) or "."
   * @param {string} [options.hexPrefix] written before every number in HEX, e.g. "0x"
   * @returns {string|null} the text for the display; null if HEX cannot show the value
   */
  function format(value, options = {}) {
    const text = formatValue(value, options);
    if (text !== null && options.decimalMark === '.') {
      // Numbers have no thousands separators, so every comma is a decimal comma.
      return text.replaceAll(',', '.');
    }
    return text;
  }

  core.formatNumber = formatNumber;
  core.hexProblem = hexProblem;
  core.format = format;
})();
