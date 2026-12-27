/*
 * Geckulator - core: prime factors and random numbers
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: splits a whole number into its prime factors, e.g. 360 into 2³ × 3² × 5, and gives
 * a source of random numbers that repeats itself for the same seed.
 * Not here: no text (format.js writes the factors), no calculator function (functions.js).
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Up to here the factors are found at once: the search tries divisors up to the square root,
  // at most a million of them.
  const LARGEST_FACTORED = 1e12;

  // How often "divisor" divides "number", and what is left of the number.
  function divideOut(number, divisor) {
    let rest = number;
    let count = 0;
    while (rest % divisor === 0) {
      rest /= divisor;
      count += 1;
    }
    return { rest, count };
  }

  /**
   * The prime factors of a whole number.
   * @param {number} number a whole number from 2 to 10¹²
   * @returns {number[][]|null} pairs of a prime and how often it divides the number, the
   *   smallest prime first: 360 gives [[2, 3], [3, 2], [5, 1]]; null for any other number
   */
  function primeFactors(number) {
    if (!Number.isInteger(number) || number < 2 || number > LARGEST_FACTORED) {
      return null;
    }
    const factors = [];
    let rest = number;
    let divisor = 2;
    while (divisor * divisor <= rest) {
      const divided = divideOut(rest, divisor);
      if (divided.count > 0) {
        factors.push([divisor, divided.count]);
        rest = divided.rest;
      }
      // After 2 only odd numbers can be primes.
      if (divisor === 2) {
        divisor = 3;
      } else {
        divisor += 2;
      }
    }
    // What is left has no divisor up to its square root: it is a prime itself.
    if (rest > 1) {
      factors.push([rest, 1]);
    }
    return factors;
  }

  /**
   * A source of random numbers. The same seed gives the same numbers again, so that the
   * preview and "=" show the same value. The steps are those of "mulberry32", a small
   * generator in common use.
   * @param {number} seed any number
   * @returns {function(): number} each call gives the next number from 0 to below 1
   */
  function randomSource(seed) {
    // ">>> 0" keeps the whole number between 0 and 2³² − 1.
    let state = Math.floor(seed) >>> 0;
    return function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), state | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  core.primeFactors = primeFactors;
  core.randomSource = randomSource;
})();
