/*
 * Geckulator - core: the functions of the calculator
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: one JavaScript function per calculator function. Each one gets the angle
 * mode ("DEG", "RAD" or "GON") and values { re, im }, and returns a value.
 * Only the functions in core.FUNCTIONS can ever be called.
 * Not here: no reading of input, no formatting.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { CalcError, makeValue, removeNoise, addReal, toMathValue, fromMathValue } = core;
  const complex = core.complex;
  const { toFraction, distanceFrom, literalValue, countValue, quotient } = core.fractions;
  const { keepExact, keepExactPower, valueOfFraction, numberOf } = core.fractions;

  // Half a turn in degrees and in gon; in radians it is π.
  const HALF_TURN_DEGREES = 180;
  const HALF_TURN_GON = 200;
  // sin, cos and tan are exact for whole quarter turns up to this count.
  const MAX_QUARTER_TURNS = 1e6;
  // How far a number may be from a whole number and still count as one.
  const WHOLE_NUMBER_TOLERANCE = 1e-9;
  // 171! is larger than any number that JavaScript can hold.
  const MAX_FACTORIAL = 170;
  // Above about 9e15 not every whole number can be told from the next one.
  const MAX_COMBINATORICS_N = 1e15;
  // Beyond this, tanh is ±1 and tan is ±i in all digits that a number can hold.
  const TANH_LIMIT = 20;
  // This close to 1, logarithms and inverse functions depend on the distance from 1.
  const NEAR_ONE = 0.1;
  // The digits that the display shows: "rnd" rounds what the user sees.
  const SHOWN_DIGITS = 12;
  // "rnd" rounds to at most this many places behind the comma, or before it.
  const MAX_ROUND_PLACES = 12;

  function isReal(value) {
    return value.im === 0;
  }

  function isImaginary(value) {
    return value.re === 0 && value.im !== 0;
  }

  function isZero(value) {
    return value.re === 0 && value.im === 0;
  }

  // --- Basic arithmetic ---

  // A value typed with the key "°′″" has the mark "sexagesimal" and is shown in degrees,
  // minutes and seconds. The result gets the mark if "marked" is true.
  function withMark(result, marked) {
    if (marked) {
      return { ...result, sexagesimal: true };
    }
    return result;
  }

  // True if exactly one of the two values has the mark: 2°30′ × 2 is an angle again, but
  // 5° ÷ 2°30′ and 2° × 3° are plain numbers.
  function oneIsMarked(a, b) {
    return Boolean(a.sexagesimal) !== Boolean(b.sexagesimal);
  }

  // keepExact gives the result an exact fraction if all inputs have one; its last argument
  // does the same calculation with fractions. Fixed numbers such as the 100 of percent come
  // from literalValue, because makeValue has no fraction.
  function add(angleMode, a, b) {
    const sum = makeValue(addReal(a.re, b.re), addReal(a.im, b.im));
    const kept = keepExact(sum, [a, b], (x, y) => x.add(y));
    return withMark(kept, a.sexagesimal || b.sexagesimal);
  }

  function subtract(angleMode, a, b) {
    const difference = makeValue(addReal(a.re, -b.re), addReal(a.im, -b.im));
    const kept = keepExact(difference, [a, b], (x, y) => x.sub(y));
    return withMark(kept, a.sexagesimal || b.sexagesimal);
  }

  function negate(angleMode, a) {
    return withMark(keepExact(makeValue(-a.re, -a.im), [a], (x) => x.neg()), a.sexagesimal);
  }

  function multiply(angleMode, a, b) {
    if (isReal(a) && isReal(b)) {
      const kept = keepExact(makeValue(a.re * b.re), [a, b], (x, y) => x.mul(y));
      return withMark(kept, oneIsMarked(a, b));
    }
    return removeNoise(complexProduct(a, b));
  }

  // With small parts that may still count in the next step, as in e^(w ln z).
  function complexProduct(a, b) {
    const re = addReal(a.re * b.re, -a.im * b.im);
    const im = addReal(a.re * b.im, a.im * b.re);
    // A part that overflows must not be dropped as rounding noise.
    if (!Number.isFinite(re) || !Number.isFinite(im)) {
      throw new CalcError('tooLarge');
    }
    return makeValue(re, im);
  }

  // Only real numbers keep an exact quotient; math.js divides complex ones.
  function divide(angleMode, a, b) {
    if (isZero(b)) {
      throw new CalcError('divisionByZero');
    }
    if (isReal(a) && isReal(b)) {
      const kept = keepExact(makeValue(a.re / b.re), [a, b], quotient);
      return withMark(kept, a.sexagesimal && !b.sexagesimal);
    }
    // math.js multiplies the parts, which overflows near the largest number.
    const largest = Math.max(Math.abs(a.re), Math.abs(a.im), Math.abs(b.re), Math.abs(b.im));
    let factor = 1;
    if (largest > 1e300) {
      factor = 2 ** -20;
    }
    const dividend = toMathValue(scale(a, factor));
    return fromMathValue(globalThis.math.divide(dividend, toMathValue(scale(b, factor))));
  }

  // The key "a/b": a divided by b, shown as a fraction.
  function fraction(angleMode, a, b) {
    const result = divide(angleMode, a, b);
    if (result.exact !== undefined) {
      result.fraction = true;
    }
    return result;
  }

  // The mixed number a b⁄c, typed with the key "a/b" twice: a + b ÷ c, shown as one again.
  function mixed(angleMode, whole, numerator, denominator) {
    const result = add(angleMode, whole, fraction(angleMode, numerator, denominator));
    if (result.fraction) {
      result.mixed = true;
    }
    return result;
  }

  function percent(angleMode, a) {
    return divide(angleMode, a, literalValue(100));
  }

  // "a + rate%": the rate is a share of a, so 200 + 10% is 220.
  function addPercent(angleMode, a, rate) {
    return add(angleMode, a, multiply(angleMode, a, percent(angleMode, rate)));
  }

  function subtractPercent(angleMode, a, rate) {
    return subtract(angleMode, a, multiply(angleMode, a, percent(angleMode, rate)));
  }

  // --- Powers and roots ---

  function isWhole(value) {
    return isReal(value) && Number.isInteger(value.re);
  }

  // 1 ÷ z without removing noise: a part that is tiny here counts again after the power. It
  // divides by the larger part first, so nothing overflows on the way.
  function plainReciprocal(z) {
    if (Math.abs(z.re) >= Math.abs(z.im)) {
      const ratio = z.im / z.re;
      const divisor = z.re + z.im * ratio;
      return makeValue(1 / divisor, -ratio / divisor);
    }
    const ratio = z.re / z.im;
    const divisor = z.re * ratio + z.im;
    return makeValue(ratio / divisor, -1 / divisor);
  }

  // Repeated squaring keeps results exact, e.g. (1+i)^2 = 2i.
  function complexWholePower(angleMode, base, exponent) {
    if (exponent < 0) {
      // The reciprocal first: the power of a large base would overflow.
      return complexWholePower(angleMode, plainReciprocal(base), -exponent);
    }
    const logarithm = complex.ln(base);
    // Many squarings add up their rounding; near 1, e^(n ln z) keeps more digits.
    if (exponent > 1000 && Math.hypot(logarithm.re, logarithm.im) < 0.5) {
      return exponential(complexProduct(makeValue(exponent), logarithm));
    }
    let result = makeValue(1);
    let factor = base;
    let remaining = exponent;
    while (remaining > 0) {
      if (remaining % 2 === 1) {
        result = complexProduct(result, factor);
      }
      remaining = Math.floor(remaining / 2);
      if (remaining > 0) {
        factor = complexProduct(factor, factor);
      }
    }
    return removeNoise(result);
  }

  // e^(x + iy) = e^x (cos y + i sin y), with y in radians. So e^(iπ) is exactly -1.
  function exponential(value) {
    const radius = Math.exp(value.re);
    if (radius === Infinity) {
      throw new CalcError('tooLarge');
    }
    const re = radius * cosineOfReal('RAD', makeValue(value.im));
    const im = radius * sineOfReal('RAD', makeValue(value.im));
    return removeNoise(makeValue(re, im));
  }

  // The power of a typed number beside 1 or −1, for a real exponent. Math.pow would multiply
  // the rounding of the base by the exponent, so it is calculated from the fraction, as in ln:
  // 1.000001^1000000 is 2.71828046932. A negative base only comes with a whole exponent.
  function powerBesideOne(base, exponent) {
    const amount = Math.exp(exponent.re * Math.log1p(amountMinusOne(base)));
    if (base.re < 0 && Math.abs(exponent.re % 2) === 1) {
      return makeValue(-amount);
    }
    return makeValue(amount);
  }

  // Whole exponents are exact and e^x goes to exponential(); the rest is e^(w ln z).
  function power(angleMode, base, exponent) {
    if (isZero(base) && exponent.re < 0) {
      throw new CalcError('divisionByZero');
    }
    if (isWhole(exponent)) {
      if (isReal(base)) {
        const kept = keepExactPower(makeValue(Math.pow(base.re, exponent.re)), base, exponent);
        if (kept.exact === undefined && isBesideOne(base)) {
          return powerBesideOne(base, exponent);
        }
        return kept;
      }
      return complexWholePower(angleMode, base, exponent.re);
    }
    if (isReal(base) && base.re === Math.E) {
      return exponential(exponent);
    }
    if (isBesideOne(base) && base.re > 0 && isReal(exponent)) {
      return powerBesideOne(base, exponent);
    }
    if (isReal(base) && isReal(exponent) && base.re >= 0) {
      return makeValue(Math.pow(base.re, exponent.re));
    }
    if (isZero(base)) {
      if (exponent.re > 0) {
        return makeValue(0);
      }
      throw new CalcError('undefinedResult');
    }
    if (isReal(exponent) && exponent.re === 0.5) {
      return sqrt(angleMode, base);
    }
    // z^w = e^(w ln z); beside 1 and −1 ln takes the fraction of the base.
    let logarithm = complex.ln(base);
    if (isBesideOne(base)) {
      logarithm = ln(angleMode, base);
    }
    return exponential(complexProduct(exponent, logarithm));
  }

  function square(angleMode, a) {
    return power(angleMode, a, literalValue(2));
  }

  function cube(angleMode, a) {
    return power(angleMode, a, literalValue(3));
  }

  function reciprocal(angleMode, a) {
    return divide(angleMode, literalValue(1), a);
  }

  function sqrt(angleMode, a) {
    if (isReal(a)) {
      return fromMathValue(globalThis.math.sqrt(a.re));
    }
    return removeNoise(complex.squareRoot(a.re, a.im));
  }

  // The real cube root of a real number, so ∛(-8) is -2.
  function cbrt(angleMode, a) {
    if (isReal(a)) {
      return makeValue(Math.cbrt(a.re));
    }
    return power(angleMode, a, divide(angleMode, makeValue(1), makeValue(3)));
  }

  // The real n-th root of a positive number, exact for results such as 4^5.
  function positiveRoot(n, x) {
    const approximate = Math.pow(x, 1 / n);
    const rounded = Math.round(approximate);
    if (Math.pow(rounded, n) === x) {
      return rounded;
    }
    return approximate;
  }

  // A whole number that is only rounded counts as whole, e.g. log(1000;10) as 3.
  function withoutRounding(value) {
    // A value with a fraction is exact, it has no rounding.
    if (value.exact !== undefined) {
      return value;
    }
    const rounded = Math.round(value.re);
    // As in asCount: a real digit after the comma counts.
    const noise = Math.min(4 * Number.EPSILON * Math.abs(rounded), 0.05);
    if (isReal(value) && Math.abs(value.re - rounded) <= noise) {
      return { ...value, re: rounded };
    }
    return value;
  }

  // n ˣ√ a. Odd roots of negative numbers are real, like the cube root.
  function root(angleMode, degree, a) {
    if (isZero(degree)) {
      throw new CalcError('undefinedResult');
    }
    const n = withoutRounding(degree);
    if (isWhole(n) && isReal(a)) {
      if (n.re === 3) {
        return makeValue(Math.cbrt(a.re));
      }
      if (n.re > 0 && a.re >= 0) {
        return makeValue(positiveRoot(n.re, a.re));
      }
      if (a.re < 0 && Math.abs(n.re % 2) === 1) {
        const size = positiveRoot(Math.abs(n.re), -a.re);
        if (n.re > 0) {
          return makeValue(-size);
        }
        return reciprocal(angleMode, makeValue(-size));
      }
    }
    return power(angleMode, a, reciprocal(angleMode, n));
  }

  // --- Factorial and combinatorics ---

  // Returns the whole number that the value stands for, or null.
  function asCount(value) {
    if (!isReal(value)) {
      return null;
    }
    if (value.exact !== undefined) {
      // A typed number is exact: it counts only if it is a whole number from 0 on.
      const typed = toFraction(value.exact);
      if (typed.d !== 1n || (typed.s < 0n && typed.n !== 0n)) {
        return null;
      }
      return Number(typed.n);
    }
    const rounded = Math.round(value.re);
    // Large numbers are rounded more, e.g. √2×√2×1E9, but a real digit after the comma counts.
    const noise = Math.min(4 * Number.EPSILON * rounded, 0.05);
    if (rounded < 0 || Math.abs(value.re - rounded) > Math.max(WHOLE_NUMBER_TOLERANCE, noise)) {
      return null;
    }
    return rounded;
  }

  function factorial(angleMode, a) {
    const n = asCount(a);
    if (n === null) {
      throw new CalcError('factorial');
    }
    if (n > MAX_FACTORIAL) {
      throw new CalcError('tooLarge');
    }
    let result = 1;
    for (let factor = 2; factor <= n; factor += 1) {
      result *= factor;
    }
    return countValue(result, [a]);
  }

  // n and k of nCr and nPr: whole numbers with 0 ≤ k ≤ n.
  function asCounts(nValue, kValue) {
    const n = asCount(nValue);
    const k = asCount(kValue);
    if (n === null || k === null || k > n || n > MAX_COMBINATORICS_N) {
      throw new CalcError('combinatorics');
    }
    return { n, k };
  }

  // Both loops end early: the result is Infinity after about 1000 steps at most.
  function combinations(angleMode, nValue, kValue) {
    const { n, k } = asCounts(nValue, kValue);
    const steps = Math.min(k, n - k);
    // BigInt, because the product can be longer than the exact digits of a number.
    let result = 1n;
    for (let step = 1; step <= steps; step += 1) {
      // Multiplied first, the division leaves no remainder.
      result = (result * BigInt(n - steps + step)) / BigInt(step);
      if (Number(result) === Infinity) {
        throw new CalcError('tooLarge');
      }
    }
    return countValue(Number(result), [nValue, kValue]);
  }

  function permutations(angleMode, nValue, kValue) {
    const { n, k } = asCounts(nValue, kValue);
    let result = 1;
    for (let step = 0; step < k; step += 1) {
      result *= n - step;
      if (!Number.isFinite(result)) {
        throw new CalcError('tooLarge');
      }
    }
    return countValue(result, [nValue, kValue]);
  }

  // --- Angles ---

  function scale(value, factor) {
    return makeValue(value.re * factor, value.im * factor);
  }

  // Half a turn in the angle mode: 180 in DEG and 200 in GON; null in RAD, where it is π.
  function halfTurnOf(angleMode) {
    if (angleMode === 'DEG') {
      return HALF_TURN_DEGREES;
    }
    if (angleMode === 'GON') {
      return HALF_TURN_GON;
    }
    return null;
  }

  function toRadians(angleMode, angle) {
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn !== null) {
      return scale(angle, Math.PI / halfTurn);
    }
    return angle;
  }

  function fromRadians(angleMode, angle) {
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn !== null) {
      return scale(angle, halfTurn / Math.PI);
    }
    return angle;
  }

  // In degrees and gon, full turns can be removed without any rounding.
  function reduceAngle(angleMode, angle) {
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn !== null) {
      return angle % (2 * halfTurn);
    }
    return angle;
  }

  // Whole number of quarter turns (0 to 3) if the angle is one, otherwise null.
  // This gives sin(π) = 0 without rounding other small results such as sin(1e-20).
  function quarterTurns(angleMode, angle) {
    let quarterAngle = Math.PI / 2;
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn !== null) {
      quarterAngle = halfTurn / 2;
    }
    const turns = reduceAngle(angleMode, angle) / quarterAngle;
    if (turns === 0) {
      return 0;
    }
    const whole = Math.round(turns);
    const allTurns = Math.min(Math.abs(angle / quarterAngle), MAX_QUARTER_TURNS);
    if (allTurns < 0.5 || Math.abs(whole) > MAX_QUARTER_TURNS) {
      return null;
    }
    // A calculated angle is rounded itself, so its last digits may differ. In degrees and gon
    // this depends on the angle before the full turns were taken off, e.g. 360×√2×√2.
    if (Math.abs(turns - whole) > 4 * Number.EPSILON * allTurns) {
      return null;
    }
    return ((whole % 4) + 4) % 4;
  }

  // Whole quarter turns of an angle (0 to 3), or null. A typed angle is exact: in degrees and
  // gon its fraction says whether it is a quarter turn, in radians only 0 is one.
  function quarterTurnsOf(angleMode, value) {
    if (value.exact === undefined) {
      return quarterTurns(angleMode, value.re);
    }
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn === null) {
      if (value.re === 0) {
        return 0;
      }
      return null;
    }
    const turns = toFraction(value.exact).mod(2 * halfTurn).div(halfTurn / 2);
    if (turns.d !== 1n) {
      return null;
    }
    return (Number(turns.s * turns.n) + 4) % 4;
  }

  // sin of (angle + shift quarter turns). In degrees and gon the whole quarter turns are taken
  // off without any rounding, so sin(180.0001) keeps its digits.
  function shiftedSine(angleMode, value, shift) {
    let turns = 0;
    let rest = value.re;
    const halfTurn = halfTurnOf(angleMode);
    if (halfTurn !== null) {
      const quarterTurn = halfTurn / 2;
      const reduced = reduceAngle(angleMode, value.re);
      turns = Math.round(reduced / quarterTurn);
      let angle = reduced - turns * quarterTurn;
      if (value.exact !== undefined) {
        // A typed angle such as 89.9999 is rounded as a number, but exact as a fraction.
        angle = numberOf(toFraction(value.exact).mod(2 * halfTurn).sub(turns * quarterTurn));
      }
      rest = (angle * Math.PI) / halfTurn;
    }
    switch ((((turns + shift) % 4) + 4) % 4) {
      case 0:
        return Math.sin(rest);
      case 1:
        return Math.cos(rest);
      case 2:
        return -Math.sin(rest);
      default:
        return -Math.cos(rest);
    }
  }

  // sin, cos and tan of a real angle; whole quarter turns are exact, so sin(180°) is 0.
  function sineOfReal(angleMode, value) {
    const turns = quarterTurnsOf(angleMode, value);
    if (turns !== null) {
      return [0, 1, 0, -1][turns];
    }
    return shiftedSine(angleMode, value, 0);
  }

  function cosineOfReal(angleMode, value) {
    const turns = quarterTurnsOf(angleMode, value);
    if (turns !== null) {
      return [1, 0, -1, 0][turns];
    }
    return shiftedSine(angleMode, value, 1);
  }

  function tangentOfReal(angleMode, value) {
    const turns = quarterTurnsOf(angleMode, value);
    if (turns === 0 || turns === 2) {
      return 0;
    }
    if (turns !== null) {
      throw new CalcError('tangentPole');
    }
    return shiftedSine(angleMode, value, 0) / shiftedSine(angleMode, value, 1);
  }

  // A value from two products: [2, 3], [4, 5] is 6 + 20i. An overflow is an error, also if
  // the other factor is 0.
  function ofParts(realFactors, imaginaryFactors) {
    const factors = [...realFactors, ...imaginaryFactors];
    if (!factors.every(Number.isFinite)) {
      throw new CalcError('tooLarge');
    }
    const re = realFactors[0] * realFactors[1];
    const im = imaginaryFactors[0] * imaginaryFactors[1];
    return removeNoise(makeValue(re, im));
  }

  // For a purely imaginary input the real hyperbolic functions give exact results.
  function sin(angleMode, a) {
    if (isReal(a)) {
      return makeValue(sineOfReal(angleMode, a));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.sinh(angle.im));
    }
    // sin(x + iy) = sin x cosh y + i cos x sinh y, with exact quarter turns of x.
    return ofParts(
      [sineOfReal(angleMode, a), Math.cosh(angle.im)],
      [cosineOfReal(angleMode, a), Math.sinh(angle.im)],
    );
  }

  function cos(angleMode, a) {
    if (isReal(a)) {
      return makeValue(cosineOfReal(angleMode, a));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(Math.cosh(angle.im));
    }
    return ofParts(
      [cosineOfReal(angleMode, a), Math.cosh(angle.im)],
      [-sineOfReal(angleMode, a), Math.sinh(angle.im)],
    );
  }

  function tan(angleMode, a) {
    if (isReal(a)) {
      return makeValue(tangentOfReal(angleMode, a));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.tanh(angle.im));
    }
    if (Math.abs(angle.im) > TANH_LIMIT) {
      return makeValue(0, Math.sign(angle.im));
    }
    // (sin x cos x + i sinh y cosh y) ÷ (cos² x + sinh² y); the sum has no cancellation.
    const sine = sineOfReal(angleMode, a);
    const cosine = cosineOfReal(angleMode, a);
    const sinhY = Math.sinh(angle.im);
    const size = Math.hypot(cosine, sinhY);
    const re = ((sine / size) * cosine) / size;
    const im = (sinhY / size) * (Math.cosh(angle.im) / size);
    return removeNoise(makeValue(re, im));
  }

  // The complex functions work in radians; the result is converted to the angle mode.
  function inverse(angleMode, complexFunction, a) {
    return fromRadians(angleMode, removeNoise(complexFunction(a)));
  }

  // A calculated value that is ±1 apart from rounding counts as ±1, e.g. 3 ÷ (√3 × √3). Beside
  // ±1, arcsin, arccos and arcosh would give a complex result such as 0.0000012i. Typed numbers
  // are exact and stay as they are.
  function asExactOne(value) {
    const isCalculated = value.exact === undefined;
    if (isCalculated && Math.abs(Math.round(value.re)) === 1) {
      return withoutRounding(value);
    }
    return value;
  }

  // |x| − 1, for a typed number from its fraction.
  function amountMinusOne(value) {
    const sign = Math.sign(value.re);
    return sign * distanceFrom(value, sign);
  }

  // True for typed numbers beside 1 or −1 such as 1.0000001 or −0.9999999, whose fraction says
  // more than the decimal value, but not for 1 and −1 themselves.
  function isBesideOne(value) {
    const isNear = Math.abs(Math.abs(value.re) - 1) < NEAR_ONE;
    return value.exact !== undefined && isNear && amountMinusOne(value) !== 0;
  }

  // arcosh(1 + distance) and arccos(1 − distance), for a small distance above 0.
  function arcoshAboveOne(distance) {
    return Math.log1p(distance + Math.sqrt(distance * (distance + 2)));
  }

  function arccosBelowOne(distance) {
    return 2 * Math.asin(Math.sqrt(distance / 2));
  }

  // The inverse functions of a typed number beside 1 or −1, in radians. Beyond 1 and −1 the
  // results are complex, as in js/core/complex.js.
  function arcsinBesideOne(a) {
    const sign = Math.sign(a.re);
    const distance = amountMinusOne(a);
    if (distance < 0) {
      return makeValue(sign * (Math.PI / 2 - arccosBelowOne(-distance)));
    }
    return makeValue((sign * Math.PI) / 2, -sign * arcoshAboveOne(distance));
  }

  function arccosBesideOne(a) {
    const distance = amountMinusOne(a);
    if (a.re > 0 && distance < 0) {
      return makeValue(arccosBelowOne(-distance));
    }
    if (a.re > 0) {
      return makeValue(0, arcoshAboveOne(distance));
    }
    if (distance < 0) {
      return makeValue(Math.PI - arccosBelowOne(-distance));
    }
    return makeValue(Math.PI, -arcoshAboveOne(distance));
  }

  function arcoshBesideOne(a) {
    const distance = amountMinusOne(a);
    if (a.re > 0 && distance > 0) {
      return makeValue(arcoshAboveOne(distance));
    }
    if (a.re > 0) {
      return makeValue(0, arccosBelowOne(-distance));
    }
    if (distance < 0) {
      return makeValue(0, Math.PI - arccosBelowOne(-distance));
    }
    return makeValue(arcoshAboveOne(distance), Math.PI);
  }

  function artanhBesideOne(a) {
    const sign = Math.sign(a.re);
    const distance = amountMinusOne(a);
    const real = (sign * Math.log((2 + distance) / Math.abs(distance))) / 2;
    if (distance < 0) {
      return makeValue(real);
    }
    return makeValue(real, (-sign * Math.PI) / 2);
  }

  function arcsin(angleMode, a) {
    if (isBesideOne(a)) {
      return fromRadians(angleMode, arcsinBesideOne(a));
    }
    return inverse(angleMode, complex.arcsin, asExactOne(a));
  }

  function arccos(angleMode, a) {
    if (isBesideOne(a)) {
      return fromRadians(angleMode, arccosBesideOne(a));
    }
    return inverse(angleMode, complex.arccos, asExactOne(a));
  }

  function arctan(angleMode, a) {
    return inverse(angleMode, complex.arctan, a);
  }

  // r∠φ = r (cos φ + i sin φ), with φ in the current angle mode.
  function polar(angleMode, r, angle) {
    if (!isReal(angle)) {
      throw new CalcError('angle');
    }
    const direction = makeValue(cosineOfReal(angleMode, angle), sineOfReal(angleMode, angle));
    return multiply(angleMode, r, direction);
  }

  // --- Hyperbolic functions (independent of the angle mode) ---

  // For a purely imaginary input they are sin, cos and tan, which are exact.
  function sinh(angleMode, a) {
    if (isImaginary(a)) {
      return makeValue(0, sineOfReal('RAD', makeValue(a.im)));
    }
    return ofParts(
      [Math.sinh(a.re), cosineOfReal('RAD', makeValue(a.im))],
      [Math.cosh(a.re), sineOfReal('RAD', makeValue(a.im))],
    );
  }

  function cosh(angleMode, a) {
    if (isImaginary(a)) {
      return makeValue(cosineOfReal('RAD', makeValue(a.im)));
    }
    return ofParts(
      [Math.cosh(a.re), cosineOfReal('RAD', makeValue(a.im))],
      [Math.sinh(a.re), sineOfReal('RAD', makeValue(a.im))],
    );
  }

  function tanh(angleMode, a) {
    if (isImaginary(a)) {
      const turns = quarterTurns('RAD', a.im);
      if (turns === 1 || turns === 3) {
        throw new CalcError('undefinedResult');
      }
      return makeValue(0, tangentOfReal('RAD', makeValue(a.im)));
    }
    if (Math.abs(a.re) > TANH_LIMIT) {
      return makeValue(Math.sign(a.re));
    }
    // tanh z = −i tan(iz)
    const turned = tan('RAD', makeValue(-a.im, a.re));
    return makeValue(turned.im, -turned.re);
  }

  function arsinh(angleMode, a) {
    return removeNoise(complex.arsinh(a));
  }

  function arcosh(angleMode, a) {
    if (isBesideOne(a)) {
      return arcoshBesideOne(a);
    }
    return removeNoise(complex.arcosh(asExactOne(a)));
  }

  function artanh(angleMode, a) {
    if (isBesideOne(a)) {
      return artanhBesideOne(a);
    }
    return removeNoise(complex.artanh(a));
  }

  // --- Logarithms ---

  // True for typed numbers such as 1.0000001, whose fraction says more than the decimal value.
  function isNearOne(value) {
    return value.exact !== undefined && Math.abs(value.re - 1) < NEAR_ONE;
  }

  // The natural logarithm.
  function ln(angleMode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
    }
    if (isNearOne(a)) {
      return makeValue(Math.log1p(distanceFrom(a, 1)));
    }
    if (isBesideOne(a)) {
      // Beside −1: ln x is ln |x| + iπ.
      return makeValue(Math.log1p(amountMinusOne(a)), Math.PI);
    }
    return removeNoise(complex.ln(a));
  }

  // The key "log" is the logarithm to base 10.
  function log(angleMode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
    }
    if (isNearOne(a)) {
      return makeValue(Math.log1p(distanceFrom(a, 1)) / Math.LN10);
    }
    if (isBesideOne(a)) {
      return makeValue(Math.log1p(amountMinusOne(a)) / Math.LN10, Math.PI / Math.LN10);
    }
    return removeNoise(complex.log10(a));
  }

  // ln a ÷ ln base. To base 1 there is no logarithm, because ln 1 is 0.
  function logBase(angleMode, a, base) {
    const baseLog = ln(angleMode, base);
    if (isZero(baseLog)) {
      throw new CalcError('undefinedResult');
    }
    return divide(angleMode, ln(angleMode, a), baseLog);
  }

  function log2(angleMode, a) {
    return logBase(angleMode, a, makeValue(2));
  }

  // --- Degrees, minutes and seconds (key "°′″") ---

  // 2°30′15″ is 2 + 30 ÷ 60 + 15 ÷ 3600. It is only a way to write a number: the angle mode
  // stays what it is.
  function sexagesimal(angleMode, wholeDegrees, minutes, seconds) {
    const minutePart = divide(angleMode, minutes, literalValue(60));
    const secondPart = divide(angleMode, seconds, literalValue(3600));
    const sum = add(angleMode, add(angleMode, wholeDegrees, minutePart), secondPart);
    return withMark(sum, true);
  }

  // The marks behind a value that is no typed number: Ans° shows Ans in degrees, minutes and
  // seconds, Ans′ takes it as minutes and Ans″ as seconds.
  function degrees(angleMode, a) {
    return withMark(a, true);
  }

  function arcminutes(angleMode, a) {
    return withMark(divide(angleMode, a, literalValue(60)), true);
  }

  function arcseconds(angleMode, a) {
    return withMark(divide(angleMode, a, literalValue(3600)), true);
  }

  // --- Whole parts, remainders, rounding and divisors (keys Int, mod, rnd, gcd, lcm) ---

  // These functions know real numbers only.
  function needReal(...values) {
    if (!values.every(isReal)) {
      throw new CalcError('realNumber');
    }
  }

  // A whole number as a value; it is exact as long as every whole number can be told from the
  // next one.
  function wholeValue(number) {
    return countValue(number, []);
  }

  // The key "Int": the part before the comma, so Int(−2,7) is −2. A calculated value that is
  // only rounding noise away from a whole number counts as that number: Int(√3×√3) is 3.
  function int(angleMode, a) {
    needReal(a);
    if (a.exact !== undefined) {
      const fraction = toFraction(a.exact);
      if (fraction.compare(0) < 0) {
        return valueOfFraction(fraction.ceil());
      }
      return valueOfFraction(fraction.floor());
    }
    return wholeValue(Math.trunc(withoutRounding(a).re));
  }

  // a mod b: what is left when a is divided by b. The whole part of a ÷ b is rounded down, so
  // the result has the sign of b, like % in Python: 7 mod 3 is 1 and −7 mod 3 is 2. From 2^53 on
  // only a fraction still knows the last digit of a number, and the result depends on it.
  function remainder(angleMode, a, b) {
    needReal(a, b);
    if (isZero(b)) {
      throw new CalcError('divisionByZero');
    }
    const ratio = divide(angleMode, a, b);
    let times = wholeValue(Math.floor(withoutRounding(ratio).re));
    if (ratio.exact !== undefined) {
      // From the fraction: 7^30 ÷ 10 has more digits than a number can hold.
      times = valueOfFraction(toFraction(ratio.exact).floor());
    }
    const rest = subtract(angleMode, a, multiply(angleMode, b, times));
    const isSure = rest.exact !== undefined || Math.abs(a.re) <= Number.MAX_SAFE_INTEGER;
    if (times.exact === undefined || (times.re !== 0 && !isSure)) {
      throw new CalcError('numberTooLarge');
    }
    return rest;
  }

  // The amount of the whole number that a value stands for.
  function asWholeAmount(value) {
    const settled = withoutRounding(value);
    if (!isWhole(settled)) {
      throw new CalcError('wholeNumber');
    }
    if (value.exact !== undefined && toFraction(value.exact).d !== 1n) {
      throw new CalcError('wholeNumber');
    }
    // A whole number from 2^53 on has no last digit any more.
    if (!Number.isSafeInteger(settled.re)) {
      throw new CalcError('numberTooLarge');
    }
    return Math.abs(settled.re);
  }

  // The greatest common divisor of two whole numbers, by the method of Euclid.
  function greatestDivisor(first, second) {
    let larger = first;
    let smaller = second;
    while (smaller !== 0) {
      const rest = larger % smaller;
      larger = smaller;
      smaller = rest;
    }
    return larger;
  }

  // a gcd b: the largest number that divides both, e.g. 12 gcd 18 is 6.
  function gcd(angleMode, a, b) {
    return wholeValue(greatestDivisor(asWholeAmount(a), asWholeAmount(b)));
  }

  // a lcm b: the smallest number that both divide, e.g. 4 lcm 6 is 12.
  function lcm(angleMode, a, b) {
    const first = asWholeAmount(a);
    const second = asWholeAmount(b);
    if (first === 0 || second === 0) {
      return wholeValue(0);
    }
    const multiple = (first / greatestDivisor(first, second)) * second;
    if (!Number.isSafeInteger(multiple)) {
      throw new CalcError('tooLarge');
    }
    return wholeValue(multiple);
  }

  // A Fraction of math.js rounded to places behind the comma, half away from zero as at school.
  function roundFraction(fraction, places) {
    const factor = toFraction(10).pow(places);
    const amount = fraction.abs().mul(factor).add(toFraction('1/2')).floor();
    const rounded = amount.div(factor);
    if (fraction.compare(0) < 0) {
      return rounded.neg();
    }
    return rounded;
  }

  // x rnd n: x rounded to n places behind the comma, so 2,675 rnd 2 is 2,68. A typed number
  // is rounded as it was typed, any other one as the display shows it, with 12 digits. The
  // result is a decimal number, also if x was a fraction.
  function roundTo(angleMode, a, places) {
    needReal(a, places);
    const count = withoutRounding(places);
    if (!isWhole(count) || Math.abs(count.re) > MAX_ROUND_PLACES) {
      throw new CalcError('roundPlaces');
    }
    let shown = a;
    if (a.exact === undefined) {
      // The 12 digits that the display shows, as an exact fraction: also from 2^53 on, where
      // literalValue() takes no whole number as exact.
      const [mantissa, exponent] = a.re.toExponential(SHOWN_DIGITS - 1).split('e');
      shown = valueOfFraction(toFraction(mantissa).mul(toFraction(10).pow(Number(exponent))));
    }
    if (shown.exact === undefined) {
      // Too large or too small to be written out: so many places change nothing, or leave 0.
      if (Math.abs(a.re) < 1) {
        return literalValue(0);
      }
      return makeValue(a.re);
    }
    return valueOfFraction(roundFraction(toFraction(shown.exact), count.re));
  }

  // --- A single value in degrees, radians or gon (key DRG) ---

  // The value of an angle that is given in the unit "from", in the unit of the angle mode:
  // 30 deg is 30 in DEG, π÷6 in RAD and 33,33… in GON. Between degrees and gon the result stays
  // exact.
  function inAngleMode(angleMode, a, from) {
    if (from === angleMode) {
      return a;
    }
    const fromHalfTurn = halfTurnOf(from);
    const toHalfTurn = halfTurnOf(angleMode);
    if (fromHalfTurn !== null && toHalfTurn !== null) {
      const turned = multiply(angleMode, a, literalValue(toHalfTurn));
      return divide(angleMode, turned, literalValue(fromHalfTurn));
    }
    // One of the two is the radian, with π as half a turn.
    return scale(a, (toHalfTurn ?? Math.PI) / (fromHalfTurn ?? Math.PI));
  }

  function angleDegrees(angleMode, a) {
    return inAngleMode(angleMode, a, 'DEG');
  }

  function angleRadians(angleMode, a) {
    return inAngleMode(angleMode, a, 'RAD');
  }

  function angleGon(angleMode, a) {
    return inAngleMode(angleMode, a, 'GON');
  }

  // --- Parts of complex numbers ---

  function abs(angleMode, a) {
    const kept = keepExact(makeValue(Math.hypot(a.re, a.im)), [a], (x) => x.abs());
    return withMark(kept, a.sexagesimal);
  }

  function arg(angleMode, a) {
    return fromRadians(angleMode, makeValue(Math.atan2(a.im, a.re)));
  }

  // Only real numbers have a fraction, so conj and re pass it on unchanged.
  function conj(angleMode, a) {
    return keepExact(makeValue(a.re, -a.im), [a], (x) => x);
  }

  function re(angleMode, a) {
    return keepExact(makeValue(a.re), [a], (x) => x);
  }

  function im(angleMode, a) {
    return makeValue(a.im);
  }

  core.FUNCTIONS = new Map(
    Object.entries({
      add,
      subtract,
      negate,
      multiply,
      divide,
      fraction,
      mixed,
      percent,
      addPercent,
      subtractPercent,
      power,
      square,
      cube,
      reciprocal,
      sqrt,
      cbrt,
      root,
      factorial,
      combinations,
      permutations,
      polar,
      sexagesimal,
      degrees,
      arcminutes,
      arcseconds,
      int,
      remainder,
      gcd,
      lcm,
      roundTo,
      angleDegrees,
      angleRadians,
      angleGon,
      sin,
      cos,
      tan,
      arcsin,
      arccos,
      arctan,
      sinh,
      cosh,
      tanh,
      arsinh,
      arcosh,
      artanh,
      ln,
      log,
      logBase,
      log2,
      abs,
      arg,
      conj,
      re,
      im,
    }),
  );
})();
