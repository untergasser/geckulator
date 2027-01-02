/*
 * Geckulator - core: formatting results
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: turns a value into text with 12 significant digits, in the formats normal,
 * scientific (SCI) and engineering (ENG), whole numbers in base 16 (HEX), complex numbers
 * as a+bi or r∠φ, exact fractions as "7⁄3" or as the mixed number "2 1⁄3", and angles as
 * "2°30′15″". The decimal mark is a comma, or a point if asked for; numbers of HEX can get a
 * prefix such as "0x". It also knows which of these forms the key ⇄ shows next, writes a
 * fixed number of places behind the comma if asked for, shifts the exponent of ENG, and
 * writes a whole number as its prime factors.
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
  // HEX shows a number this close to a whole number as whole, e.g. √2 × √2: relative to the
  // number, but never a real digit after the comma.
  const WHOLE_TOLERANCE = 4 * Number.EPSILON;
  const MAX_WHOLE_DISTANCE = 0.05;
  // Between the whole part of a mixed number and its fraction: a space that does not break.
  const MIXED_SPACE = '\u00a0';
  const SECONDS_PER_DEGREE = 3600;
  const SECONDS_PER_MINUTE = 60;

  // The whole number that "number" is apart from rounding noise, or null.
  function nearWhole(number) {
    const rounded = Math.round(number);
    const tolerance = Math.min(Math.abs(number) * WHOLE_TOLERANCE, MAX_WHOLE_DISTANCE);
    if (Math.abs(number - rounded) <= tolerance) {
      return rounded;
    }
    return null;
  }

  // A typed value is exact: it is a whole number only if its fraction has no denominator.
  function isExactFraction(value) {
    return value.exact !== undefined && value.exact.includes('/');
  }

  /**
   * @param {{re: number, im: number}} value
   * @returns {string|null} why HEX cannot show the value, "hexInteger" or "hexRange";
   *   null if it can
   */
  function hexProblem(value) {
    const parts = [nearWhole(value.re), nearWhole(value.im)];
    if (parts.includes(null) || isExactFraction(value)) {
      return 'hexInteger';
    }
    if (!parts.every(Number.isSafeInteger)) {
      return 'hexRange';
    }
    return null;
  }

  // The amount of a fraction such as "-7/3" as two whole numbers: [7n, 3n].
  function amountOf(exact) {
    const [numerator, denominator = '1'] = exact.replace('-', '').split('/');
    return [BigInt(numerator), BigInt(denominator)];
  }

  // The fraction to round a number from, or undefined. A fraction of 0 cannot belong to a
  // number that is not 0 (stored data that do not fit): then the number alone counts, and the
  // search for the exponent in roundToDigits always ends.
  function fractionFor(number, exact) {
    if (exact === undefined || number === 0 || amountOf(exact)[0] === 0n) {
      return undefined;
    }
    return exact;
  }

  // The whole number nearest to numerator × 10^power ÷ denominator, half away from zero.
  function scaledQuotient([numerator, denominator], power) {
    let top = numerator;
    let bottom = denominator;
    if (power >= 0) {
      top *= 10n ** BigInt(power);
    } else {
      bottom *= 10n ** BigInt(-power);
    }
    return (2n * top + bottom) / (2n * bottom);
  }

  // True if numerator ÷ denominator is at least 10^power.
  function reachesPower([numerator, denominator], power) {
    if (power >= 0) {
      return numerator >= denominator * 10n ** BigInt(power);
    }
    return numerator * 10n ** BigInt(-power) >= denominator;
  }

  // Rounds to 12 digits and returns them with the decimal exponent:
  // 1234.5 gives { digits: "123450000000", exponent: 3 }. A value with a fraction ("exact")
  // is rounded from it, half away from zero: the number alone would round what is stored.
  function roundToDigits(number, exact) {
    const [mantissa, exponentText] = Math.abs(number).toExponential(DIGITS - 1).split('e');
    let exponent = Number(exponentText);
    if (exact === undefined) {
      return { digits: mantissa.replace('.', ''), exponent };
    }
    const amount = amountOf(exact);
    // The stored number can lie on the other side of a power of ten than the fraction.
    while (!reachesPower(amount, exponent)) {
      exponent -= 1;
    }
    while (reachesPower(amount, exponent + 1)) {
      exponent += 1;
    }
    let digits = scaledQuotient(amount, DIGITS - 1 - exponent);
    // Rounded up to the next power of ten: 999999999999,5 is 1,00000000000e12.
    if (digits >= 10n ** BigInt(DIGITS)) {
      digits /= 10n;
      exponent += 1;
    }
    return { digits: digits.toString(), exponent };
  }

  // Puts the comma after "count" digits and drops zeros at the end. Where the digits do not
  // reach, zeros are added: in front for a count of 0 or less, behind for a large one.
  function placeComma(digits, count) {
    let whole = '0';
    let fraction = '0'.repeat(Math.max(0, -count)) + digits;
    if (count > 0) {
      whole = digits.slice(0, count).padEnd(count, '0');
      fraction = digits.slice(count);
    }
    fraction = fraction.replace(/0+$/, '');
    if (fraction === '') {
      return whole;
    }
    return `${whole},${fraction}`;
  }

  // The whole number digits × 10^power as a BigInt; digits that fall away round half up.
  function scaleDigits(digits, power) {
    const number = BigInt(digits);
    if (power >= 0) {
      return number * 10n ** BigInt(power);
    }
    const divisor = 10n ** BigInt(-power);
    return (number + divisor / 2n) / divisor;
  }

  // A count of steps of 10^−places as text: 314 with 2 places is "3,14".
  function withPlaces(steps, places) {
    const text = steps.toString().padStart(places + 1, '0');
    if (places === 0) {
      return text;
    }
    return `${text.slice(0, -places)},${text.slice(-places)}`;
  }

  // Without an exponent and with a fixed number of places, e.g. "3,14" or "2,00". Places
  // beyond the 12 digits are left out. Null if a number would be written as 0.
  function formatFixed(digits, exponent, places, exact) {
    const shownPlaces = Math.min(places, Math.max(0, DIGITS - 1 - exponent));
    let steps = scaleDigits(digits, exponent - (DIGITS - 1) + shownPlaces);
    if (exact !== undefined) {
      // Rounded once, from the fraction, not a second time from the 12 digits.
      steps = scaledQuotient(amountOf(exact), shownPlaces);
    }
    if (steps === 0n) {
      return null;
    }
    return withPlaces(steps, shownPlaces);
  }

  // Without an exponent, e.g. "0,00125".
  function formatPlain(digits, exponent) {
    if (exponent >= 0) {
      return placeComma(digits, exponent + 1);
    }
    const zeros = '0'.repeat(-exponent - 1);
    return placeComma(`0${zeros}${digits}`, 1);
  }

  // The mantissa before an exponent, with a fixed number of places; rounding may reach the
  // next power of ten, as in 9,996 → 10,00.
  function fixedMantissa(digits, exponent, shownExponent, places, exact) {
    if (exact !== undefined) {
      // Rounded once, from the fraction, not a second time from the 12 digits.
      return scaledQuotient(amountOf(exact), places - shownExponent);
    }
    return scaleDigits(digits, exponent - (DIGITS - 1) - shownExponent + places);
  }

  // The exponent is a multiple of "step": 1 in SCI, 3 in ENG. "layout" may ask for a fixed
  // number of places in the mantissa (places) and for an exponent that is some steps larger
  // or smaller (shift, the keys of ENG).
  function formatWithExponent(digits, exponent, step, layout = {}) {
    const shift = layout.shift ?? 0;
    let shownExponent = (Math.floor(exponent / step) + shift) * step;
    let mantissa = placeComma(digits, exponent - shownExponent + 1);
    if (layout.places !== undefined && layout.places !== null) {
      // Places beyond the 12 digits are left out, as in formatFixed.
      const before = Math.max(1, exponent - shownExponent + 1);
      const places = Math.min(layout.places, Math.max(0, DIGITS - before));
      let steps = fixedMantissa(digits, exponent, shownExponent, places, layout.exact);
      // Rounded up to the next power of ten, the mantissa starts again with 1.
      if (shift === 0 && steps >= 10n ** BigInt(step + places)) {
        shownExponent += step;
        steps = fixedMantissa(digits, exponent, shownExponent, places, layout.exact);
      }
      // A number that is not 0 is never written as 0: then all its digits are shown.
      if (steps !== 0n) {
        mantissa = withPlaces(steps, places);
      }
    }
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
   * @param {object} [layout]
   * @param {number|null} [layout.places] places behind the comma, 0 to 9; left out or null:
   *   all digits that are no zeros at the end
   * @param {number} [layout.shift] in "eng": the exponent is this many steps of 3 larger
   * @returns {string} e.g. "0,333333333333", "7,25741561531e306" or "1F"
   */
  function formatNumber(number, numberFormat = 'normal', layout = {}) {
    if (numberFormat === 'hex') {
      return nearWhole(number).toString(16).toUpperCase();
    }
    const places = layout.places ?? null;
    if (number === 0) {
      if (places === null) {
        return '0';
      }
      return withPlaces(0n, places);
    }
    let sign = '';
    if (number < 0) {
      sign = '-';
    }
    const exact = fractionFor(number, layout.exact);
    const { digits, exponent } = roundToDigits(number, exact);
    if (numberFormat === 'eng') {
      return sign + formatWithExponent(digits, exponent, 3, { ...layout, exact });
    }
    const tooLong = exponent > LARGEST_EXPONENT || exponent < SMALLEST_EXPONENT;
    if (numberFormat === 'sci' || tooLong) {
      return sign + formatWithExponent(digits, exponent, 1, { places, exact });
    }
    if (places === null) {
      return sign + formatPlain(digits, exponent);
    }
    // A number that is not 0 is never written as 0: then it gets its exponent.
    const fixed = formatFixed(digits, exponent, places, exact);
    if (fixed === null) {
      return sign + formatWithExponent(digits, exponent, 1, { places, exact });
    }
    return sign + fixed;
  }

  // a+bi; a real part of 0 is left out, and so is the 1 of "1i".
  function formatRectangular(value, numberFormat, layout) {
    let realText = '';
    if (value.re !== 0) {
      realText = formatNumber(value.re, numberFormat, layout);
    }
    let imaginaryText = formatNumber(Math.abs(value.im), numberFormat, layout);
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

  // Half a turn as the angle mode writes it: π in RAD, 200 in GON, else 180 (DEG).
  function halfTurnOf(angleMode) {
    if (angleMode === 'RAD') {
      return Math.PI;
    }
    if (angleMode === 'GON') {
      return 200;
    }
    return 180;
  }

  // r∠φ, with φ in the angle mode.
  function formatPolar(value, numberFormat, angleMode, layout) {
    const radius = Math.hypot(value.re, value.im);
    if (radius === Infinity) {
      return formatRectangular(value, numberFormat, layout);
    }
    const halfTurn = halfTurnOf(angleMode);
    // In RAD the factor is 1.
    const angle = Math.atan2(value.im, value.re) * (halfTurn / Math.PI);
    let angleText = formatNumber(angle, numberFormat, layout);
    // Written as −180° (or −π, −200 gon) it is the same direction as 180° (or π, 200 gon).
    if (Number(angleText.replace(',', '.')) <= -halfTurn) {
      angleText = formatNumber(halfTurn, numberFormat, layout);
    }
    return `${formatNumber(radius, numberFormat, layout)}∠${angleText}`;
  }

  // The parts of "-7/3": { sign: "-", numerator: 7, denominator: 3 }; null if the value is not
  // shown as a fraction.
  function fractionParts(value) {
    if (!value.fraction || value.exact === undefined || !value.exact.includes('/')) {
      return null;
    }
    const [numerator, denominator] = value.exact.replace('-', '').split('/');
    if (Math.max(numerator.length, denominator.length) > MAX_FRACTION_DIGITS) {
      return null;
    }
    let sign = '';
    if (value.exact.startsWith('-')) {
      sign = '-';
    }
    return { sign, numerator: Number(numerator), denominator: Number(denominator) };
  }

  // "-7⁄3", or as a mixed number "-2 1⁄3". A fraction below 1 has no whole part and stays as
  // it is.
  function fractionText({ sign, numerator, denominator }, mixed) {
    if (!mixed || numerator < denominator) {
      return `${sign}${numerator}⁄${denominator}`;
    }
    const whole = Math.floor(numerator / denominator);
    return `${sign}${whole}${MIXED_SPACE}${numerator % denominator}⁄${denominator}`;
  }

  // Degrees, minutes and seconds, e.g. "2°30′15,5″", with 12 digits in all like other numbers.
  // Null if the value does not have this form, is complex, or is too large or too small for it.
  function sexagesimalText(value) {
    if (!value.sexagesimal || value.im !== 0) {
      return null;
    }
    const totalSeconds = Math.abs(value.re) * SECONDS_PER_DEGREE;
    // More than 12 digits before the comma have no room.
    if (!(totalSeconds < 10 ** DIGITS)) {
      return null;
    }
    const wholeDigits = String(Math.floor(totalSeconds)).length;
    // Rounded first: 59.9999999999995 seconds are a full minute.
    let rounded = totalSeconds.toFixed(DIGITS - wholeDigits);
    if (fractionFor(totalSeconds, value.exact) !== undefined) {
      // A value with a fraction is rounded from it, half away from zero.
      const [numerator, denominator] = amountOf(value.exact);
      const seconds = [numerator * BigInt(SECONDS_PER_DEGREE), denominator];
      const places = DIGITS - wholeDigits;
      rounded = withPlaces(scaledQuotient(seconds, places), places).replace(',', '.');
    }
    const [wholeText, decimals = ''] = rounded.split('.');
    const whole = Number(wholeText);
    const shownDecimals = decimals.replace(/0+$/, '');
    // An angle that is not 0 must not look like 0.
    if (whole === 0 && shownDecimals === '' && value.re !== 0) {
      return null;
    }
    const degrees = Math.floor(whole / SECONDS_PER_DEGREE);
    const minutes = Math.floor((whole % SECONDS_PER_DEGREE) / SECONDS_PER_MINUTE);
    let seconds = String(whole % SECONDS_PER_MINUTE);
    if (shownDecimals !== '') {
      seconds = `${seconds},${shownDecimals}`;
    }
    let sign = '';
    if (value.re < 0) {
      sign = '-';
    }
    return `${sign}${degrees}°${minutes}′${seconds}″`;
  }

  // The forms in which a value can be shown; the first one is its own, the last one always
  // "decimal". A fraction above 1 is also a mixed number.
  function formsOf(value) {
    const forms = [];
    if (sexagesimalText(value) !== null) {
      forms.push('sexagesimal');
    }
    const parts = fractionParts(value);
    if (parts !== null) {
      const isImproper = parts.numerator > parts.denominator;
      if (isImproper && value.mixed) {
        forms.push('mixed', 'fraction');
      } else if (isImproper) {
        forms.push('fraction', 'mixed');
      } else {
        forms.push('fraction');
      }
    }
    forms.push('decimal');
    return forms;
  }

  /**
   * The form that the key ⇄ shows next. All results on the screen change together.
   * @param {object[]} values the results that are shown together
   * @param {number} presses how often ⇄ was pressed since they appeared
   * @returns {string|null} "sexagesimal", "mixed", "fraction" or "decimal" for format();
   *   null for the form of each value itself
   */
  function resultForm(values, presses) {
    // null stands for the form of each value itself.
    const forms = [null];
    for (const value of values) {
      for (const form of formsOf(value)) {
        if (form !== 'decimal' && !forms.includes(form)) {
          forms.push(form);
        }
      }
    }
    forms.push('decimal');
    // A form in which every value reads as in an earlier one would change nothing.
    const seen = [];
    const distinct = [];
    for (const form of forms) {
      const texts = values.map((value) => formText(value, form ?? formsOf(value)[0]) ?? '');
      const shown = texts.join('\n');
      if (!seen.includes(shown)) {
        seen.push(shown);
        distinct.push(form);
      }
    }
    return distinct[presses % distinct.length];
  }

  // The value as a fraction, a mixed number or in degrees, or null if it has no such form.
  function formText(value, form) {
    if (form === 'sexagesimal') {
      return sexagesimalText(value);
    }
    const parts = fractionParts(value);
    if (parts === null || (form !== 'fraction' && form !== 'mixed')) {
      return null;
    }
    return fractionText(parts, form === 'mixed');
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
    // A form that the value does not have gives its decimal number.
    const text = formText(value, options.form ?? formsOf(value)[0]);
    if (text !== null) {
      return text;
    }
    const layout = { places: options.places, shift: options.engShift };
    if (value.im === 0) {
      // A real value with a fraction is rounded from it.
      return formatNumber(value.re, options.numberFormat, { ...layout, exact: value.exact });
    }
    if (options.complexFormat === 'polar') {
      return formatPolar(value, options.numberFormat, options.angleMode, layout);
    }
    return formatRectangular(value, options.numberFormat, layout);
  }

  // A whole number as raised digits, e.g. 12 as "¹²".
  const RAISED_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  function raised(number) {
    let text = '';
    for (const digit of String(number)) {
      text += RAISED_DIGITS[Number(digit)];
    }
    return text;
  }

  /**
   * A whole number as the product of its prime factors.
   * @param {{re: number, im: number}} value
   * @returns {string|null} e.g. "2³×3²×5" for 360 and "-2²×3" for −12; null if the value is
   *   no whole number with an amount from 2 to 10¹²
   */
  function factorsText(value) {
    const whole = nearWhole(value.re);
    if (value.im !== 0 || whole === null || isExactFraction(value)) {
      return null;
    }
    const factors = core.primeFactors(Math.abs(whole));
    if (factors === null) {
      return null;
    }
    const parts = [];
    for (const [prime, count] of factors) {
      if (count === 1) {
        parts.push(String(prime));
      } else {
        parts.push(`${prime}${raised(count)}`);
      }
    }
    let sign = '';
    if (whole < 0) {
      sign = '-';
    }
    return sign + parts.join('×');
  }

  /**
   * Formats a result.
   * @param {{re: number, im: number}} value
   * @param {object} [options]
   * @param {string} [options.numberFormat] "normal", "sci", "eng" or "hex"
   * @param {string} [options.complexFormat] "rect" (a+bi) or "polar" (r∠φ)
   * @param {string} [options.angleMode] "DEG" (default), "RAD" or "GON", used for r∠φ
   * @param {string} [options.form] "fraction", "mixed", "sexagesimal" or "decimal"; left
   *   out, the value has its own form: what was typed as a fraction is shown as one
   * @param {number|null} [options.places] places behind the comma of decimal numbers, 0 to 9;
   *   left out or null: all digits, up to 12
   * @param {number} [options.engShift] in "eng": the exponent is this many steps of 3 larger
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
  core.resultForm = resultForm;
  core.factorsText = factorsText;
  core.format = format;
})();
