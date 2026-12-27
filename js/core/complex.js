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
    // math.js squares the parts, which fails below 1e-154 and above 9e307.
    const largest = Math.max(Math.abs(x), Math.abs(y));
    let scale = 1;
    if (largest < 1e-100) {
      scale = 2 ** 400;
    } else if (largest > 1e300) {
      scale = 2 ** -20;
    }
    const scaled = globalThis.math.complex(x * scale * scale, y * scale * scale);
    const root = globalThis.math.sqrt(scaled);
    return makeValue(root.re / scale, root.im / scale);
  }

  // ln |x + iy|. Near |z| = 1, Math.log(Math.hypot(x, y)) would lose digits.
  function lnOfModulus(x, y) {
    const large = Math.max(Math.abs(x), Math.abs(y));
    const small = Math.min(Math.abs(x), Math.abs(y));
    if (large > 0.5 && large < 2) {
      return Math.log1p((large - 1) * (large + 1) + small * small) / 2;
    }
    if (large > 1e300) {
      return Math.log(Math.hypot(x / 4, y / 4)) + Math.log(4);
    }
    return Math.log(Math.hypot(x, y));
  }

  // -i f(iz). This turns arcsin into arsinh and artanh into arctan.
  function turned(complexFunction, z) {
    const result = complexFunction(makeValue(-z.im, z.re));
    return makeValue(result.im, -result.re);
  }

  /**
   * ln z = ln |z| + i arg z. Math.hypot does not overflow for large parts.
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the natural logarithm, z must not be 0
   */
  function ln(z) {
    return makeValue(lnOfModulus(z.re, z.im), Math.atan2(z.im, z.re));
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the logarithm to base 10, z must not be 0
   */
  function log10(z) {
    let re = Math.log10(Math.hypot(z.re, z.im));
    if (z.im !== 0) {
      re = lnOfModulus(z.re, z.im) / Math.LN10;
    }
    const im = Math.atan2(z.im, z.re) / Math.LN10;
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the arc sine in radians
   */
  function arcsin(z) {
    const { re: x, im: y } = z;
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
    // √(1 − z) and √(1 + z)
    const rootMinus = squareRoot(1 - x, -y);
    const rootPlus = squareRoot(1 + x, y);
    const re = Math.atan2(x, rootMinus.re * rootPlus.re - rootMinus.im * rootPlus.im);
    const im = Math.asinh(rootMinus.re * rootPlus.im - rootMinus.im * rootPlus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the arc cosine in radians
   */
  function arccos(z) {
    const { re: x, im: y } = z;
    if (y === 0) {
      if (Math.abs(x) <= 1) {
        return makeValue(Math.acos(x));
      }
      const imaginary = Math.acosh(Math.abs(x));
      if (x > 0) {
        return makeValue(0, imaginary);
      }
      return makeValue(Math.PI, -imaginary);
    }
    if (x === 0) {
      return makeValue(HALF_PI, -Math.asinh(y));
    }
    // √(1 − z) and √(1 + z)
    const rootMinus = squareRoot(1 - x, -y);
    const rootPlus = squareRoot(1 + x, y);
    const re = 2 * Math.atan2(rootMinus.re, rootPlus.re);
    const im = Math.asinh(rootPlus.re * rootMinus.im - rootPlus.im * rootMinus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the inverse of sinh
   */
  function arsinh(z) {
    return turned(arcsin, z);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the inverse of cosh
   */
  function arcosh(z) {
    const { re: x, im: y } = z;
    if (y === 0) {
      if (x >= 1) {
        return makeValue(Math.acosh(x));
      }
      if (x > -1) {
        return makeValue(0, Math.acos(x));
      }
      return makeValue(Math.acosh(-x), Math.PI);
    }
    // √(z − 1) and √(z + 1)
    const rootMinus = squareRoot(x - 1, y);
    const rootPlus = squareRoot(x + 1, y);
    const re = Math.asinh(rootMinus.re * rootPlus.re + rootMinus.im * rootPlus.im);
    const im = 2 * Math.atan2(rootMinus.im, rootPlus.re);
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the inverse of tanh; z must not be 1 or -1
   */
  function artanh(z) {
    const { re: x, im: y } = z;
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
      return makeValue(Math.log1p(2 / (x - 1)) / 2, -HALF_PI);
    }
    if (x === 0) {
      return makeValue(0, Math.atan(y));
    }
    // The real part is ln(1 + 4x ÷ |1 − z|²) ÷ 4. Math.log1p(t) is ln(1 + t) and does not
    // lose the digits of a small t.
    const distance = Math.hypot(1 - x, y);
    if (distance > 1e100) {
      // artanh z is ±iπ/2 + 1/z here; the products below would overflow.
      return makeValue(x / distance / distance, Math.sign(y) * HALF_PI);
    }
    const quotient = (4 * x) / distance / distance;
    let re = Math.log1p(quotient) / 4;
    if (quotient === Infinity) {
      re = (Math.log(4 * x) - 2 * Math.log(distance)) / 4;
    }
    const im = Math.atan2(2 * y, (1 - x) * (1 + x) - y * y) / 2;
    return makeValue(re, im);
  }

  /**
   * @param {{re: number, im: number}} z
   * @returns {{re: number, im: number}} the arc tangent in radians
   */
  function arctan(z) {
    // Above i the real part is +π/2 and below -i it is −π/2, so that arctan(−z) = −arctan(z).
    if (z.re === 0 && Math.abs(z.im) > 1) {
      const sign = Math.sign(z.im);
      return makeValue(sign * HALF_PI, (sign * Math.log1p(2 / (Math.abs(z.im) - 1))) / 2);
    }
    return turned(artanh, z);
  }

  core.complex = { squareRoot, ln, log10, arcsin, arccos, arctan, arsinh, arcosh, artanh };
})();
