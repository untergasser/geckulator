/*
 * Geckulator - core: exact fractions
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: beside its decimal value, a value can carry an exact fraction "exact", e.g.
 * "1/3". + − × ÷, signs, percent, whole powers and counting keep it, everything else
 * drops it. As long as a value has it, its decimal value is taken from it. A value that
 * came through the fraction bar also has "fraction": true and is shown as a fraction, one
 * that came through a mixed number such as 2⁄1⁄3 also "mixed": true.
 * The arithmetic is done by the Fraction class of math.js.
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
    const digits = mantissa.replace(/^-|\./g, '').replace(/^0+|0+$/g, '');
    if (digits.length > MAX_LITERAL_DIGITS || Math.abs(Number(exponent)) > MAX_DIGITS) {
      return value;
    }
    const powerOfTen = toFraction(10).pow(Number(exponent));
    return withExact(value, toFraction(mantissa).mul(powerOfTen));
  }

  /**
   * @param {object} fraction a Fraction of math.js
   * @returns {object} its value, with "exact" unless the fraction is too long
   */
  function valueOfFraction(fraction) {
    // "+ 0" turns −0 into 0.
    return withExact(makeValue(fraction.valueOf() + 0), fraction);
  }

  // A result of fractions is shown as a fraction, and as a mixed number if one was typed.
  function keepForm(value, parts) {
    if (parts.some((part) => part.fraction)) {
      value.fraction = true;
    }
    if (parts.some((part) => part.mixed)) {
      value.mixed = true;
    }
  }

  /**
   * Keeps the fraction of a calculation, if all of its parts have one.
   * @param {object} result the decimal result
   * @param {object[]} parts the values it was calculated from
   * @param {function(...object): (object|null)} combine the same with Fraction objects,
   *   or null if there is no exact result
   * @returns {object} the result, with "exact", "fraction" and "mixed" if possible
   */
  function keepExact(result, parts, combine) {
    if (result.im !== 0 || !parts.every((part) => part.exact !== undefined)) {
      return result;
    }
    const fraction = combine(...parts.map((part) => toFraction(part.exact)));
    if (fraction === null) {
      return result;
    }
    const kept = withExact(result, fraction);
    if (kept.exact !== undefined) {
      // The decimal value follows the fraction: 67.99 − 67.98 is 0.01, without rounding noise.
      kept.re = fraction.valueOf() + 0;
      keepForm(kept, parts);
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
    if (kept.exact !== undefined) {
      keepForm(kept, [exponent]);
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
    keepForm(value, parts);
    return value;
  }

  /**
   * How far a value is from another number. A typed number such as 1.0000001 is rounded as a
   * decimal value, but its fraction is not, so the small difference keeps all its digits.
   * @param {object} value a real value
   * @param {number} from a whole number
   * @returns {number} value − from
   */
  function distanceFrom(value, from) {
    if (value.exact === undefined) {
      return value.re - from;
    }
    return toFraction(value.exact).sub(from).valueOf();
  }

  core.fractions = {
    toFraction,
    distanceFrom,
    literalValue,
    valueOfFraction,
    keepExact,
    keepExactPower,
    countValue,
    quotient,
  };
})();
