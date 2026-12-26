/*
 * Geckulator - core: the functions of the calculator
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: one JavaScript function per calculator function. Each one gets the angle
 * mode ("DEG" or "RAD") and values { re, im }, and returns a value.
 * Only the functions in core.FUNCTIONS can ever be called.
 * Not here: no reading of input, no formatting.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { CalcError, makeValue, removeNoise, addReal, toMathValue, fromMathValue } = core;
  const complex = core.complex;
  const { literalValue, keepExact, keepExactPower, countValue, quotient } = core.fractions;

  const HALF_TURN_DEGREES = 180;
  const FULL_TURN_DEGREES = 360;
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

  // keepExact gives the result an exact fraction if all inputs have one; its last argument
  // does the same calculation with fractions. Fixed numbers such as the 100 of percent come
  // from literalValue, because makeValue has no fraction.
  function add(angleMode, a, b) {
    const sum = makeValue(addReal(a.re, b.re), addReal(a.im, b.im));
    return keepExact(sum, [a, b], (x, y) => x.add(y));
  }

  function subtract(angleMode, a, b) {
    const difference = makeValue(addReal(a.re, -b.re), addReal(a.im, -b.im));
    return keepExact(difference, [a, b], (x, y) => x.sub(y));
  }

  function negate(angleMode, a) {
    return keepExact(makeValue(-a.re, -a.im), [a], (x) => x.neg());
  }

  function multiply(angleMode, a, b) {
    if (isReal(a) && isReal(b)) {
      return keepExact(makeValue(a.re * b.re), [a, b], (x, y) => x.mul(y));
    }
    const re = addReal(a.re * b.re, -a.im * b.im);
    const im = addReal(a.re * b.im, a.im * b.re);
    // A part that overflows must not be dropped as rounding noise.
    if (!Number.isFinite(re) || !Number.isFinite(im)) {
      throw new CalcError('tooLarge');
    }
    return removeNoise(makeValue(re, im));
  }

  // Only real numbers keep an exact quotient; math.js divides complex ones.
  function divide(angleMode, a, b) {
    if (isZero(b)) {
      throw new CalcError('divisionByZero');
    }
    if (isReal(a) && isReal(b)) {
      return keepExact(makeValue(a.re / b.re), [a, b], quotient);
    }
    return fromMathValue(globalThis.math.divide(toMathValue(a), toMathValue(b)));
  }

  // The key "a/b": a divided by b, shown as a fraction.
  function fraction(angleMode, a, b) {
    const result = divide(angleMode, a, b);
    if (result.exact !== undefined) {
      result.fraction = true;
    }
    return result;
  }

  function percent(angleMode, a) {
    return divide(angleMode, a, literalValue(100));
  }

  // "a + rate%": the rate is a share of a, so 200 + 10% is 220.
  function addPercent(angleMode, a, rate) {
    return add(angleMode, a, percent(angleMode, multiply(angleMode, a, rate)));
  }

  function subtractPercent(angleMode, a, rate) {
    return subtract(angleMode, a, percent(angleMode, multiply(angleMode, a, rate)));
  }

  // --- Powers and roots ---

  function isWhole(value) {
    return isReal(value) && Number.isInteger(value.re);
  }

  // Repeated squaring keeps results exact, e.g. (1+i)^2 = 2i.
  function complexWholePower(angleMode, base, exponent) {
    let result = makeValue(1);
    let factor = base;
    let remaining = Math.abs(exponent);
    while (remaining > 0) {
      if (remaining % 2 === 1) {
        result = multiply(angleMode, result, factor);
      }
      remaining = Math.floor(remaining / 2);
      if (remaining > 0) {
        factor = multiply(angleMode, factor, factor);
      }
      if (!Number.isFinite(result.re + result.im + factor.re + factor.im)) {
        throw new CalcError('tooLarge');
      }
    }
    if (exponent < 0) {
      return divide(angleMode, makeValue(1), result);
    }
    return result;
  }

  // e^(x + iy) = e^x (cos y + i sin y), with y in radians. So e^(iπ) is exactly -1.
  function exponential(value) {
    const radius = Math.exp(value.re);
    if (radius === Infinity) {
      throw new CalcError('tooLarge');
    }
    const re = radius * cosineOfReal('RAD', value.im);
    const im = radius * sineOfReal('RAD', value.im);
    return removeNoise(makeValue(re, im));
  }

  // Whole exponents are exact and e^x goes to exponential(); the rest is e^(w ln z).
  function power(angleMode, base, exponent) {
    if (isZero(base) && exponent.re < 0) {
      throw new CalcError('divisionByZero');
    }
    if (isWhole(exponent)) {
      if (isReal(base)) {
        return keepExactPower(makeValue(Math.pow(base.re, exponent.re)), base, exponent);
      }
      return complexWholePower(angleMode, base, exponent.re);
    }
    if (isReal(base) && base.re === Math.E) {
      return exponential(exponent);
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
    // z^w = e^(w ln z)
    return exponential(multiply(angleMode, exponent, ln(angleMode, base)));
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
    return fromMathValue(globalThis.math.sqrt(toMathValue(a)));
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

  // n ˣ√ a. Odd roots of negative numbers are real, like the cube root.
  function root(angleMode, n, a) {
    if (isZero(n)) {
      throw new CalcError('undefinedResult');
    }
    if (isWhole(n) && isReal(a)) {
      if (n.re === 3) {
        return makeValue(Math.cbrt(a.re));
      }
      if (n.re > 0 && a.re >= 0) {
        return makeValue(positiveRoot(n.re, a.re));
      }
      if (n.re > 0 && Math.abs(n.re % 2) === 1) {
        return makeValue(-positiveRoot(n.re, -a.re));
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
    const rounded = Math.round(value.re);
    if (rounded < 0 || Math.abs(value.re - rounded) > WHOLE_NUMBER_TOLERANCE) {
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
    let result = 1;
    for (let step = 1; step <= steps; step += 1) {
      // Multiplied first, the division leaves no remainder.
      result = (result * (n - steps + step)) / step;
      if (!Number.isFinite(result)) {
        throw new CalcError('tooLarge');
      }
    }
    return countValue(Math.round(result), [nValue, kValue]);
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

  function toRadians(angleMode, angle) {
    if (angleMode === 'DEG') {
      return scale(angle, Math.PI / HALF_TURN_DEGREES);
    }
    return angle;
  }

  function fromRadians(angleMode, angle) {
    if (angleMode === 'DEG') {
      return scale(angle, HALF_TURN_DEGREES / Math.PI);
    }
    return angle;
  }

  // In degrees, full turns can be removed without any rounding.
  function reduceAngle(angleMode, angle) {
    if (angleMode === 'DEG') {
      return angle % FULL_TURN_DEGREES;
    }
    return angle;
  }

  // Whole number of quarter turns (0 to 3) if the angle is one, otherwise null.
  // This gives sin(π) = 0 without rounding other small results such as sin(1e-20).
  function quarterTurns(angleMode, angle) {
    let quarterAngle = Math.PI / 2;
    if (angleMode === 'DEG') {
      quarterAngle = 90;
    }
    const turns = reduceAngle(angleMode, angle) / quarterAngle;
    if (turns === 0) {
      return 0;
    }
    const whole = Math.round(turns);
    if (whole === 0 || Math.abs(whole) > MAX_QUARTER_TURNS) {
      return null;
    }
    // A multiple of π is rounded itself, so its last digits may differ.
    if (Math.abs(turns - whole) > 4 * Number.EPSILON * Math.abs(turns)) {
      return null;
    }
    return ((whole % 4) + 4) % 4;
  }

  function radiansOfReal(angleMode, angle) {
    return toRadians(angleMode, makeValue(reduceAngle(angleMode, angle))).re;
  }

  // sin, cos and tan of a real angle; whole quarter turns are exact, so sin(180°) is 0.
  function sineOfReal(angleMode, angle) {
    const turns = quarterTurns(angleMode, angle);
    if (turns !== null) {
      return [0, 1, 0, -1][turns];
    }
    return Math.sin(radiansOfReal(angleMode, angle));
  }

  function cosineOfReal(angleMode, angle) {
    const turns = quarterTurns(angleMode, angle);
    if (turns !== null) {
      return [1, 0, -1, 0][turns];
    }
    return Math.cos(radiansOfReal(angleMode, angle));
  }

  function tangentOfReal(angleMode, angle) {
    const turns = quarterTurns(angleMode, angle);
    if (turns === 0 || turns === 2) {
      return 0;
    }
    if (turns !== null) {
      throw new CalcError('tangentPole');
    }
    return Math.tan(radiansOfReal(angleMode, angle));
  }

  // For a purely imaginary input the real hyperbolic functions give exact results.
  function sin(angleMode, a) {
    if (isReal(a)) {
      return makeValue(sineOfReal(angleMode, a.re));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.sinh(angle.im));
    }
    return fromMathValue(globalThis.math.sin(toMathValue(angle)));
  }

  function cos(angleMode, a) {
    if (isReal(a)) {
      return makeValue(cosineOfReal(angleMode, a.re));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(Math.cosh(angle.im));
    }
    return fromMathValue(globalThis.math.cos(toMathValue(angle)));
  }

  function tan(angleMode, a) {
    if (isReal(a)) {
      return makeValue(tangentOfReal(angleMode, a.re));
    }
    const angle = toRadians(angleMode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.tanh(angle.im));
    }
    if (Math.abs(angle.im) > TANH_LIMIT) {
      return makeValue(0, Math.sign(angle.im));
    }
    return fromMathValue(globalThis.math.tan(toMathValue(angle)));
  }

  // The complex functions work in radians; the result is converted to the angle mode.
  function inverse(angleMode, complexFunction, a) {
    return fromRadians(angleMode, removeNoise(complexFunction(a)));
  }

  function arcsin(angleMode, a) {
    return inverse(angleMode, complex.arcsin, a);
  }

  function arccos(angleMode, a) {
    return inverse(angleMode, complex.arccos, a);
  }

  function arctan(angleMode, a) {
    return inverse(angleMode, complex.arctan, a);
  }

  // r∠φ = r (cos φ + i sin φ), with φ in the current angle mode.
  function polar(angleMode, r, angle) {
    if (!isReal(angle)) {
      throw new CalcError('angle');
    }
    const direction = makeValue(cosineOfReal(angleMode, angle.re), sineOfReal(angleMode, angle.re));
    return multiply(angleMode, r, direction);
  }

  // --- Hyperbolic functions (independent of the angle mode) ---

  // For a purely imaginary input they are sin, cos and tan, which are exact.
  function sinh(angleMode, a) {
    if (isImaginary(a)) {
      return makeValue(0, sineOfReal('RAD', a.im));
    }
    return fromMathValue(globalThis.math.sinh(toMathValue(a)));
  }

  function cosh(angleMode, a) {
    if (isImaginary(a)) {
      return makeValue(cosineOfReal('RAD', a.im));
    }
    return fromMathValue(globalThis.math.cosh(toMathValue(a)));
  }

  function tanh(angleMode, a) {
    if (isImaginary(a)) {
      return makeValue(0, tangentOfReal('RAD', a.im));
    }
    if (Math.abs(a.re) > TANH_LIMIT) {
      return makeValue(Math.sign(a.re));
    }
    return fromMathValue(globalThis.math.tanh(toMathValue(a)));
  }

  function arsinh(angleMode, a) {
    return removeNoise(complex.arsinh(a));
  }

  function arcosh(angleMode, a) {
    return removeNoise(complex.arcosh(a));
  }

  function artanh(angleMode, a) {
    return removeNoise(complex.artanh(a));
  }

  // --- Logarithms ---

  // The natural logarithm.
  function ln(angleMode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
    }
    return removeNoise(complex.ln(a));
  }

  // The key "log" is the logarithm to base 10.
  function log(angleMode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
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

  // --- Parts of complex numbers ---

  function abs(angleMode, a) {
    return keepExact(makeValue(Math.hypot(a.re, a.im)), [a], (x) => x.abs());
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
