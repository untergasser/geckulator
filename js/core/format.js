/*
 * Geckulator - core: formatting results
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: turns a value into text with 12 significant digits, in the formats normal,
 * scientific (SCI) and engineering (ENG), and complex numbers as a+bi or r∠φ. The
 * decimal mark is a comma, or a point if asked for.
 * Not here: nothing is calculated, nothing is shown on screen.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  const DIGITS = 12;
  // Normal format switches to an exponent outside of this range.
  const LARGEST_EXPONENT = DIGITS - 1;
  const SMALLEST_EXPONENT = -9;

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

  function formatPlain(digits, exponent) {
    if (exponent >= 0) {
      return placeComma(digits, exponent + 1);
    }
    const zeros = '0'.repeat(-exponent - 1);
    return placeComma(`0${zeros}${digits}`, 1);
  }

  function formatWithExponent(digits, exponent, step) {
    const shown = Math.floor(exponent / step) * step;
    return `${placeComma(digits, exponent - shown + 1)}e${shown}`;
  }

  /**
   * Formats a real number.
   * @param {number} number a finite number
   * @param {string} [numberFormat] "normal", "sci" or "eng"
   * @returns {string} e.g. "0,333333333333" or "7,25741561531e306"
   */
  function formatNumber(number, numberFormat = 'normal') {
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

  function formatPolar(value, numberFormat, angleMode) {
    const radius = Math.hypot(value.re, value.im);
    let angle = Math.atan2(value.im, value.re);
    if (angleMode === 'DEG') {
      angle *= 180 / Math.PI;
    }
    return `${formatNumber(radius, numberFormat)}∠${formatNumber(angle, numberFormat)}`;
  }

  // With a decimal comma.
  function formatValue(value, options) {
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
   * @param {string} [options.numberFormat] "normal", "sci" or "eng"
   * @param {string} [options.complexFormat] "rect" (a+bi) or "polar" (r∠φ)
   * @param {string} [options.angleMode] "DEG" or "RAD", used for r∠φ
   * @param {string} [options.decimalMark] "," (default) or "."
   * @returns {string} the text for the display
   */
  function format(value, options = {}) {
    const text = formatValue(value, options);
    if (options.decimalMark === '.') {
      // Numbers have no thousands separators, so every comma is a decimal comma.
      return text.replaceAll(',', '.');
    }
    return text;
  }

  core.formatNumber = formatNumber;
  core.format = format;
})();
