/*
 * Geckulator - core: exact fractions
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: beside its decimal value, a value can carry an exact fraction "exact", e.g.
 * "1/3". + − × ÷, signs, percent, whole powers and counting keep it, everything else
 * drops it. A value that came through the fraction bar also has "fraction": true and
 * is shown as a fraction. The arithmetic is done by the Fraction class of math.js.
 * Not here: no formatting (format.js).
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { makeValue } = core;

  // A longer numerator or denominator is given up; the decimal value remains.
  const MAX_DIGITS = 100;
  // A number with more digits than this may not be what was typed.
  const MAX_LITERAL_DIGITS = 15;
  // Longer powers are not calculated exactly, that would take too long.
  const MAX_POWER_DIGITS = 1000;
  // How far a decimal result may be from the exact one by rounding.
  const ROUNDING_TOLERANCE = 1e-12;

  // A Fraction object of math.js, from a number or a text such as "1/3".
  function toFraction(text) {
    return new globalThis.math.Fraction(text);
  }

  // Digits of the longer one of numerator and denominator.
  function lengthOf(fraction) {
    return Math.max(String(fraction.n).length, String(fraction.d).length);
  }

  // The value with the fraction as "exact", unless that is too long.
  function withExact(value, fraction) {
    if (lengthOf(fraction) > MAX_DIGITS) {
      return value;
    }
    return { ...value, exact: fraction.toFraction() };
  }

  /**
   * The value of a number as it is written, e.g. 0.25 is exactly 1/4.
   * @param {number} number a finite number
   * @returns {object} the value, with "exact" if the number can be written exactly
   */
  function literalValue(number) {
    const value = makeValue(number);
    if (Number.isInteger(number) && !Number.isSafeInteger(number)) {
      return value;
    }
    // math.js reads no exponent in a fraction: "1.5e-7" is 1.5 times 10^-7.
    const [mantissa, exponent = '0'] = String(number).split('e');
    const digits = mantissa.replace(/^-|\./g, '').replace(/^0+/, '');
    if (digits.length > MAX_LITERAL_DIGITS || Math.abs(Number(exponent)) > MAX_DIGITS) {
      return value;
    }
    const powerOfTen = toFraction(10).pow(Number(exponent));
    return withExact(value, toFraction(mantissa).mul(powerOfTen));
  }

  // True if the decimal number is the fraction up to rounding. After 1e20 + 1 - 1e20 it is
  // not: 0 as a decimal number, 1 as a fraction.
  function agrees(number, fraction) {
    const exact = fraction.valueOf();
    return Math.abs(number - exact) <= Math.abs(exact) * ROUNDING_TOLERANCE;
  }

  /**
   * Keeps the fraction of a calculation, if all of its parts have one.
   * @param {object} result the decimal result
   * @param {object[]} parts the values it was calculated from
   * @param {function(...object): (object|null)} combine the same with Fraction objects,
   *   or null if there is no exact result
   * @returns {object} the result, with "exact" and "fraction" if possible
   */
  function keepExact(result, parts, combine) {
    if (result.im !== 0 || !parts.every((part) => part.exact !== undefined)) {
      return result;
    }
    const fraction = combine(...parts.map((part) => toFraction(part.exact)));
    if (fraction === null) {
      return result;
    }
    const shownAsFraction = parts.some((part) => part.fraction);
    // Without the fraction bar the decimal number counts, not a fraction that differs.
    if (!shownAsFraction && !agrees(result.re, fraction)) {
      return result;
    }
    const kept = withExact(result, fraction);
    if (kept.exact !== undefined && shownAsFraction) {
      kept.fraction = true;
      // The decimal value follows the fraction, e.g. if large numbers cancel.
      kept.re = fraction.valueOf() + 0;
    }
    return kept;
  }

  /**
   * @param {object} a a Fraction
   * @param {object} b a Fraction
   * @returns {object|null} the exact quotient; null if b is exactly 0 and only rounding
   *   made it differ
   */
  function quotient(a, b) {
    if (b.n === 0n) {
      return null;
    }
    return a.div(b);
  }

  /**
   * Keeps the fraction of a power with a whole exponent, if it stays short enough.
   * @param {object} result the decimal result
   * @param {object} base
   * @param {object} exponent a whole number
   * @returns {object} the result
   */
  function keepExactPower(result, base, exponent) {
    const kept = keepExact(result, [base], (fraction) => {
      const digits = String(fraction.n).length + String(fraction.d).length;
      // Checked before calculating.
      if (digits * Math.abs(exponent.re) > MAX_POWER_DIGITS) {
        return null;
      }
      if (fraction.n === 0n && exponent.re < 0) {
        return null;
      }
      return fraction.pow(exponent.re);
    });
    if (kept.exact !== undefined && exponent.fraction) {
      kept.fraction = true;
    }
    return kept;
  }

  /**
   * The result of counting (n!, nCr, nPr) is exact if it is a safe whole number.
   * @param {number} count the result
   * @param {object[]} parts the values it was calculated from
   * @returns {object} the value
   */
  function countValue(count, parts) {
    const value = makeValue(count);
    if (!Number.isSafeInteger(count)) {
      return value;
    }
    value.exact = String(count);
    if (parts.some((part) => part.fraction)) {
      value.fraction = true;
    }
    return value;
  }

  core.fractions = { literalValue, keepExact, keepExactPower, countValue, quotient };
})();
