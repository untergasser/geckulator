/*
 * Geckulator - ui: an example for each key that has one
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: the input of each example and its result, shown while the key is held. The
 * input holds the units of the input line, separated by spaces. The result is written
 * with a decimal point; help.js shows the mark of the language.
 * Not here: no calculation. Check a changed example with the calculator.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // An example that is the same in both angle modes.
  function example(input, result) {
    return { units: input.split(' '), result };
  }

  // An example that depends on the angle mode.
  function byAngle(degrees, radians, gon) {
    return { DEG: degrees, RAD: radians, GON: gon };
  }

  ui.EXAMPLES = {
    i: example('i × i', '-1'),
    polar: byAngle(
      example('2 ∠ 9 0', '2i'),
      example('2 ∠ ( π ÷ 2 )', '2i'),
      example('2 ∠ 1 0 0', '2i'),
    ),
    reciprocal: example('4 ⁻¹', '0.25'),
    fraction: example('1 ⁄ 2 ÷ 3 ⁄ 4', '2⁄3'),
    sexagesimal: example('1 ° 4 5 ′ + 5 0 ′', '2°35′0″'),
    sin: byAngle(
      example('sin( 3 0 )', '0.5'),
      example('sin( π ÷ 6 )', '0.5'),
      example('sin( 1 0 0 )', '1'),
    ),
    cos: byAngle(
      example('cos( 6 0 )', '0.5'),
      example('cos( π ÷ 3 )', '0.5'),
      example('cos( 2 0 0 )', '-1'),
    ),
    tan: byAngle(
      example('tan( 4 5 )', '1'),
      example('tan( π ÷ 4 )', '1'),
      example('tan( 5 0 )', '1'),
    ),
    arcsin: byAngle(
      example('arcsin( 0 , 5 )', '30'),
      example('arcsin( 1 )', '1.57079632679'),
      example('arcsin( 1 )', '100'),
    ),
    arccos: byAngle(
      example('arccos( 0 , 5 )', '60'),
      example('arccos( 0 )', '1.57079632679'),
      example('arccos( 0 )', '100'),
    ),
    arctan: byAngle(
      example('arctan( 1 )', '45'),
      example('arctan( 1 )', '0.785398163397'),
      example('arctan( 1 )', '50'),
    ),
    ln: example('ln( ℯ )', '1'),
    log: example('log( 1 0 0 0 )', '3'),
    logBase: example('2 ₐlog 8', '3'),
    int: example('Int( 2 , 7 )', '2'),
    remainder: example('7 mod 3', '1'),
    round: example('3 , 1 4 1 5 9 rnd 2', '3.14'),
    gcd: example('1 2 gcd 1 8', '6'),
    lcm: example('4 lcm 6', '12'),
    // The same in every angle mode.
    angleUnit: example('sin( 3 0 deg )', '0.5'),
    log2: example('log₂( 8 )', '3'),
    power: example('2 ^ 1 0', '1024'),
    sqrt: example('√( 9 )', '3'),
    square: example('5 ²', '25'),
    percent: example('2 0 0 + 1 0 %', '220'),
    open: example('2 × ( 3 + 4 )', '14'),
    close: example('2 × ( 3 + 4 )', '14'),
    exp: example('ℯ^( 1 )', '2.71828182846'),
    exp10: example('⏨^( 3 )', '1000'),
    exp2: example('②^( 3 )', '8'),
    cube: example('2 ³', '8'),
    cbrt: example('∛( − 8 )', '-2'),
    root: example('3 ˣ√ 8', '2'),
    factorial: example('5 !', '120'),
    combinations: example('5 nCr 2', '10'),
    permutations: example('5 nPr 2', '20'),
    abs: example('abs( 3 + 4 i )', '5'),
    arg: byAngle(
      example('arg( i )', '90'),
      example('arg( i )', '1.57079632679'),
      example('arg( i )', '100'),
    ),
    conj: example('conj( 3 + 4 i )', '3-4i'),
    re: example('Re( 3 + 4 i )', '3'),
    im: example('Im( 3 + 4 i )', '4'),
    e: example('ln( ℯ )', '1'),
    sinh: example('sinh( 1 )', '1.17520119364'),
    cosh: example('cosh( 0 )', '1'),
    tanh: example('tanh( 1 )', '0.761594155956'),
    arsinh: example('arsinh( 1 )', '0.88137358702'),
    arcosh: example('arcosh( 1 )', '0'),
    artanh: example('artanh( 0 , 5 )', '0.549306144334'),
  };
})();
