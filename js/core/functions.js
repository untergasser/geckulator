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

  const HALF_TURN_DEGREES = 180;
  const FULL_TURN_DEGREES = 360;
  // sin, cos and tan are exact for whole quarter turns up to this count.
  const MAX_QUARTER_TURNS = 1e6;
  // How far a number may be from a whole number and still count as one.
  const WHOLE_NUMBER_TOLERANCE = 1e-9;
  const MAX_FACTORIAL = 170;
  const MAX_COMBINATORICS = 1e15;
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

  function add(mode, a, b) {
    return makeValue(addReal(a.re, b.re), addReal(a.im, b.im));
  }

  function subtract(mode, a, b) {
    return makeValue(addReal(a.re, -b.re), addReal(a.im, -b.im));
  }

  function negate(mode, a) {
    return makeValue(-a.re, -a.im);
  }

  function multiply(mode, a, b) {
    if (isReal(a) && isReal(b)) {
      return makeValue(a.re * b.re);
    }
    const re = addReal(a.re * b.re, -a.im * b.im);
    const im = addReal(a.re * b.im, a.im * b.re);
    // A part that overflows must not be dropped as rounding noise.
    if (!Number.isFinite(re) || !Number.isFinite(im)) {
      throw new CalcError('tooLarge');
    }
    return removeNoise(makeValue(re, im));
  }

  function divide(mode, a, b) {
    if (isZero(b)) {
      throw new CalcError('divisionByZero');
    }
    if (isReal(a) && isReal(b)) {
      return makeValue(a.re / b.re);
    }
    return fromMathValue(globalThis.math.divide(toMathValue(a), toMathValue(b)));
  }

  function percent(mode, a) {
    return divide(mode, a, makeValue(100));
  }

  function addPercent(mode, a, p) {
    return add(mode, a, percent(mode, multiply(mode, a, p)));
  }

  function subtractPercent(mode, a, p) {
    return subtract(mode, a, percent(mode, multiply(mode, a, p)));
  }

  // --- Powers and roots ---

  function isWhole(value) {
    return isReal(value) && Number.isInteger(value.re);
  }

  // Repeated squaring keeps results exact, e.g. (1+i)^2 = 2i.
  function complexWholePower(mode, base, exponent) {
    let result = makeValue(1);
    let factor = base;
    let remaining = Math.abs(exponent);
    while (remaining > 0) {
      if (remaining % 2 === 1) {
        result = multiply(mode, result, factor);
      }
      remaining = Math.floor(remaining / 2);
      if (remaining > 0) {
        factor = multiply(mode, factor, factor);
      }
      if (!Number.isFinite(result.re + result.im + factor.re + factor.im)) {
        throw new CalcError('tooLarge');
      }
    }
    if (exponent < 0) {
      return divide(mode, makeValue(1), result);
    }
    return result;
  }

  // e^(x + iy) = e^x (cos y + i sin y), with y in radians. So e^(iπ) is exactly -1.
  function exponential(value) {
    const size = Math.exp(value.re);
    if (size === Infinity) {
      throw new CalcError('tooLarge');
    }
    const re = size * cosineOfReal('RAD', value.im);
    const im = size * sineOfReal('RAD', value.im);
    return removeNoise(makeValue(re, im));
  }

  function power(mode, base, exponent) {
    if (isZero(base) && exponent.re < 0) {
      throw new CalcError('divisionByZero');
    }
    if (isWhole(exponent)) {
      if (isReal(base)) {
        return makeValue(Math.pow(base.re, exponent.re));
      }
      return complexWholePower(mode, base, exponent.re);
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
    return exponential(multiply(mode, exponent, ln(mode, base)));
  }

  function square(mode, a) {
    return power(mode, a, makeValue(2));
  }

  function cube(mode, a) {
    return power(mode, a, makeValue(3));
  }

  function reciprocal(mode, a) {
    return divide(mode, makeValue(1), a);
  }

  function sqrt(mode, a) {
    return fromMathValue(globalThis.math.sqrt(toMathValue(a)));
  }

  function cbrt(mode, a) {
    if (isReal(a)) {
      return makeValue(Math.cbrt(a.re));
    }
    return power(mode, a, divide(mode, makeValue(1), makeValue(3)));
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
  function root(mode, n, a) {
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
    return power(mode, a, reciprocal(mode, n));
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

  function factorial(mode, a) {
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
    return makeValue(result);
  }

  function readPair(nValue, kValue) {
    const n = asCount(nValue);
    const k = asCount(kValue);
    if (n === null || k === null || k > n || n > MAX_COMBINATORICS) {
      throw new CalcError('combinatorics');
    }
    return { n, k };
  }

  // Both loops end early: the result is Infinity after about 1000 steps at most.
  function combinations(mode, nValue, kValue) {
    const { n, k } = readPair(nValue, kValue);
    const steps = Math.min(k, n - k);
    let result = 1;
    for (let step = 1; step <= steps; step += 1) {
      result = (result * (n - steps + step)) / step;
      if (!Number.isFinite(result)) {
        throw new CalcError('tooLarge');
      }
    }
    return makeValue(Math.round(result));
  }

  function permutations(mode, nValue, kValue) {
    const { n, k } = readPair(nValue, kValue);
    let result = 1;
    for (let step = 0; step < k; step += 1) {
      result *= n - step;
      if (!Number.isFinite(result)) {
        throw new CalcError('tooLarge');
      }
    }
    return makeValue(result);
  }

  // --- Angles ---

  function scale(value, factor) {
    return makeValue(value.re * factor, value.im * factor);
  }

  function toRadians(mode, angle) {
    if (mode === 'DEG') {
      return scale(angle, Math.PI / HALF_TURN_DEGREES);
    }
    return angle;
  }

  function fromRadians(mode, angle) {
    if (mode === 'DEG') {
      return scale(angle, HALF_TURN_DEGREES / Math.PI);
    }
    return angle;
  }

  // In degrees, full turns can be removed without any rounding.
  function reduceAngle(mode, angle) {
    if (mode === 'DEG') {
      return angle % FULL_TURN_DEGREES;
    }
    return angle;
  }

  // Whole number of quarter turns (0 to 3) if the angle is one, otherwise null.
  // This gives sin(π) = 0 without rounding other small results such as sin(1e-20).
  function quarterTurns(mode, angle) {
    let quarter = Math.PI / 2;
    if (mode === 'DEG') {
      quarter = 90;
    }
    const turns = reduceAngle(mode, angle) / quarter;
    if (turns === 0) {
      return 0;
    }
    const whole = Math.round(turns);
    if (whole === 0 || Math.abs(whole) > MAX_QUARTER_TURNS) {
      return null;
    }
    if (Math.abs(turns - whole) > 4 * Number.EPSILON * Math.abs(turns)) {
      return null;
    }
    return ((whole % 4) + 4) % 4;
  }

  function radiansOfReal(mode, angle) {
    return toRadians(mode, makeValue(reduceAngle(mode, angle))).re;
  }

  function sineOfReal(mode, angle) {
    const turns = quarterTurns(mode, angle);
    if (turns !== null) {
      return [0, 1, 0, -1][turns];
    }
    return Math.sin(radiansOfReal(mode, angle));
  }

  function cosineOfReal(mode, angle) {
    const turns = quarterTurns(mode, angle);
    if (turns !== null) {
      return [1, 0, -1, 0][turns];
    }
    return Math.cos(radiansOfReal(mode, angle));
  }

  function tangentOfReal(mode, angle) {
    const turns = quarterTurns(mode, angle);
    if (turns === 0 || turns === 2) {
      return 0;
    }
    if (turns !== null) {
      throw new CalcError('tangentPole');
    }
    return Math.tan(radiansOfReal(mode, angle));
  }

  // For a purely imaginary input the real hyperbolic functions give exact results.
  function sin(mode, a) {
    if (isReal(a)) {
      return makeValue(sineOfReal(mode, a.re));
    }
    const angle = toRadians(mode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.sinh(angle.im));
    }
    return fromMathValue(globalThis.math.sin(toMathValue(angle)));
  }

  function cos(mode, a) {
    if (isReal(a)) {
      return makeValue(cosineOfReal(mode, a.re));
    }
    const angle = toRadians(mode, a);
    if (isImaginary(a)) {
      return makeValue(Math.cosh(angle.im));
    }
    return fromMathValue(globalThis.math.cos(toMathValue(angle)));
  }

  function tan(mode, a) {
    if (isReal(a)) {
      return makeValue(tangentOfReal(mode, a.re));
    }
    const angle = toRadians(mode, a);
    if (isImaginary(a)) {
      return makeValue(0, Math.tanh(angle.im));
    }
    if (Math.abs(angle.im) > TANH_LIMIT) {
      return makeValue(0, Math.sign(angle.im));
    }
    return fromMathValue(globalThis.math.tan(toMathValue(angle)));
  }

  function inverse(mode, complexFunction, a) {
    return fromRadians(mode, removeNoise(complexFunction(a)));
  }

  function arcsin(mode, a) {
    return inverse(mode, complex.arcsin, a);
  }

  function arccos(mode, a) {
    return inverse(mode, complex.arccos, a);
  }

  function arctan(mode, a) {
    return inverse(mode, complex.arctan, a);
  }

  // r∠φ = r (cos φ + i sin φ), with φ in the current angle mode.
  function polar(mode, r, angle) {
    if (!isReal(angle)) {
      throw new CalcError('angle');
    }
    const direction = makeValue(cosineOfReal(mode, angle.re), sineOfReal(mode, angle.re));
    return multiply(mode, r, direction);
  }

  // --- Hyperbolic functions (independent of the angle mode) ---

  // For a purely imaginary input they are sin, cos and tan, which are exact.
  function sinh(mode, a) {
    if (isImaginary(a)) {
      return makeValue(0, sineOfReal('RAD', a.im));
    }
    return fromMathValue(globalThis.math.sinh(toMathValue(a)));
  }

  function cosh(mode, a) {
    if (isImaginary(a)) {
      return makeValue(cosineOfReal('RAD', a.im));
    }
    return fromMathValue(globalThis.math.cosh(toMathValue(a)));
  }

  function tanh(mode, a) {
    if (isImaginary(a)) {
      return makeValue(0, tangentOfReal('RAD', a.im));
    }
    if (Math.abs(a.re) > TANH_LIMIT) {
      return makeValue(Math.sign(a.re));
    }
    return fromMathValue(globalThis.math.tanh(toMathValue(a)));
  }

  function arsinh(mode, a) {
    return removeNoise(complex.arsinh(a));
  }

  function arcosh(mode, a) {
    return removeNoise(complex.arcosh(a));
  }

  function artanh(mode, a) {
    return removeNoise(complex.artanh(a));
  }

  // --- Logarithms ---

  // The natural logarithm.
  function ln(mode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
    }
    return removeNoise(complex.ln(a));
  }

  // The key "log" is the logarithm to base 10.
  function log(mode, a) {
    if (isZero(a)) {
      throw new CalcError('undefinedResult');
    }
    return removeNoise(complex.log10(a));
  }

  function logBase(mode, a, base) {
    const baseLog = ln(mode, base);
    if (isZero(baseLog)) {
      throw new CalcError('undefinedResult');
    }
    return divide(mode, ln(mode, a), baseLog);
  }

  // --- Parts of complex numbers ---

  function abs(mode, a) {
    return makeValue(Math.hypot(a.re, a.im));
  }

  function arg(mode, a) {
    return fromRadians(mode, makeValue(Math.atan2(a.im, a.re)));
  }

  function conj(mode, a) {
    return makeValue(a.re, -a.im);
  }

  function re(mode, a) {
    return makeValue(a.re);
  }

  function im(mode, a) {
    return makeValue(a.im);
  }

  core.FUNCTIONS = new Map(
    Object.entries({
      add,
      subtract,
      negate,
      multiply,
      divide,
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
      abs,
      arg,
      conj,
      re,
      im,
    }),
  );
})();
