/*
 * Geckulator - core: complex logarithm and inverse functions
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the functions where math.js loses digits or fails for very small or very
 * large complex numbers. The formulas follow W. Kahan, "Branch cuts for complex
 * elementary functions". Angles are in radians. All functions take and return
 * values { re, im }.
 * Real and purely imaginary inputs are handled first. So the side of a branch cut
 * never depends on the sign of a zero.
 * Not here: no angle mode and no removal of rounding noise.
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;
  const { CalcError, makeValue } = core;

  const HALF_PI = Math.PI / 2;

  // The principal square root of x + iy.
  function squareRoot(x, y) {
    return globalThis.math.sqrt(globalThis.math.complex(x, y));
  }

  // -i f(iz). This turns arcsin into arsinh and artanh into arctan.
  function turned(complexFunction, a) {
    const result = complexFunction(makeValue(-a.im, a.re));
    return makeValue(result.im, -result.re);
  }

  /**
   * ln z = ln |z| + i arg z. Math.hypot does not overflow for large parts.
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the natural logarithm, a must not be 0
   */
  function ln(a) {
    return makeValue(Math.log(Math.hypot(a.re, a.im)), Math.atan2(a.im, a.re));
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the logarithm to base 10, a must not be 0
   */
  function log10(a) {
    const size = Math.log10(Math.hypot(a.re, a.im));
    return makeValue(size, Math.atan2(a.im, a.re) / Math.LN10);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the arc sine in radians
   */
  function arcsin(a) {
    const { re: x, im: y } = a;
    if (y === 0) {
      if (Math.abs(x) <= 1) {
        return makeValue(Math.asin(x));
      }
      // On the cut: arcsin(2) = π/2 - 1.317i and arcsin(-x) = -arcsin(x).
      return makeValue(Math.sign(x) * HALF_PI, -Math.sign(x) * Math.acosh(Math.abs(x)));
    }
    if (x === 0) {
      return makeValue(0, Math.asinh(y));
    }
    const minus = squareRoot(1 - x, -y);
    const plus = squareRoot(1 + x, y);
    const re = Math.atan2(x, minus.re * plus.re - minus.im * plus.im);
    const im = Math.asinh(minus.re * plus.im - minus.im * plus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the arc cosine in radians
   */
  function arccos(a) {
    const { re: x, im: y } = a;
    if (y === 0) {
      if (Math.abs(x) <= 1) {
        return makeValue(Math.acos(x));
      }
      const height = Math.acosh(Math.abs(x));
      if (x > 0) {
        return makeValue(0, height);
      }
      return makeValue(Math.PI, -height);
    }
    if (x === 0) {
      return makeValue(HALF_PI, -Math.asinh(y));
    }
    const minus = squareRoot(1 - x, -y);
    const plus = squareRoot(1 + x, y);
    const re = 2 * Math.atan2(minus.re, plus.re);
    const im = Math.asinh(plus.re * minus.im - plus.im * minus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the inverse of sinh
   */
  function arsinh(a) {
    return turned(arcsin, a);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the inverse of cosh
   */
  function arcosh(a) {
    const { re: x, im: y } = a;
    if (y === 0) {
      if (x >= 1) {
        return makeValue(Math.acosh(x));
      }
      if (x > -1) {
        return makeValue(0, Math.acos(x));
      }
      return makeValue(Math.acosh(-x), Math.PI);
    }
    const minus = squareRoot(x - 1, y);
    const plus = squareRoot(x + 1, y);
    const re = Math.asinh(minus.re * plus.re + minus.im * plus.im);
    const im = 2 * Math.atan2(minus.im, plus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the inverse of tanh; a must not be 1 or -1
   */
  function artanh(a) {
    const { re: x, im: y } = a;
    // artanh is odd, and the formula keeps more digits for a positive real part.
    if (x < 0) {
      const mirrored = artanh(makeValue(-x, -y));
      return makeValue(-mirrored.re, -mirrored.im);
    }
    if (y === 0) {
      if (x === 1) {
        throw new CalcError('undefinedResult');
      }
      if (x < 1) {
        return makeValue(Math.atanh(x));
      }
      return makeValue(Math.atanh(1 / x), -HALF_PI);
    }
    if (x === 0) {
      return makeValue(0, Math.atan(y));
    }
    const distance = (1 - x) * (1 - x) + y * y;
    const re = Math.log1p((4 * x) / distance) / 4;
    const im = Math.atan2(2 * y, (1 - x) * (1 + x) - y * y) / 2;
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} a
   * @returns {{re: number, im: number}} the arc tangent in radians
   */
  function arctan(a) {
    // Above i and below -i the real part is +π/2.
    if (a.re === 0 && Math.abs(a.im) > 1) {
      return makeValue(HALF_PI, Math.atanh(1 / a.im));
    }
    return turned(artanh, a);
  }

  core.complex = { ln, log10, arcsin, arccos, arctan, arsinh, arcosh, artanh };
})();
