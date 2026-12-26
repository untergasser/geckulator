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
  function byAngle(degrees, radians) {
    return { DEG: degrees, RAD: radians };
  }

  ui.EXAMPLES = {
    i: example('i × i', '-1'),
    polar: byAngle(example('2 ∠ 9 0', '2i'), example('2 ∠ ( π ÷ 2 )', '2i')),
    reciprocal: example('4 ⁻¹', '0.25'),
    fraction: example('1 ⁄ 2 ÷ 3 ⁄ 4', '2⁄3'),
    sin: byAngle(example('sin( 3 0 )', '0.5'), example('sin( π ÷ 6 )', '0.5')),
    cos: byAngle(example('cos( 6 0 )', '0.5'), example('cos( π ÷ 3 )', '0.5')),
    tan: byAngle(example('tan( 4 5 )', '1'), example('tan( π ÷ 4 )', '1')),
    arcsin: byAngle(example('arcsin( 0 , 5 )', '30'), example('arcsin( 1 )', '1.57079632679')),
    arccos: byAngle(example('arccos( 0 , 5 )', '60'), example('arccos( 0 )', '1.57079632679')),
    arctan: byAngle(example('arctan( 1 )', '45'), example('arctan( 1 )', '0.785398163397')),
    ln: example('ln( ℯ )', '1'),
    log: example('log( 1 0 0 0 )', '3'),
    logBase: example('log( 8 ; 2 )', '3'),
    semicolon: example('log( 8 ; 2 )', '3'),
    log2: example('log₂( 8 )', '3'),
    power: example('2 ^ 1 0', '1024'),
    sqrt: example('√( 9 )', '3'),
    square: example('5 ²', '25'),
    percent: example('2 0 0 + 1 0 %', '220'),
    open: example('2 × ( 3 + 4 )', '14'),
    close: example('2 × ( 3 + 4 )', '14'),
    multiply: example('6 × 7', '42'),
    divide: example('1 ÷ 8', '0.125'),
    add: example('2 + 3 × 4', '14'),
    subtract: example('5 − 8', '-3'),
    comma: example('1 , 5 + 2', '3.5'),
    exponent: example('2 E 3', '2000'),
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
    arg: byAngle(example('arg( i )', '90'), example('arg( i )', '1.57079632679')),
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
