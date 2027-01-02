/*
 * Geckulator - tests of the calculation (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: a table of expected values, the known traps of math.js, the three angle modes,
 * degrees with minutes and seconds, formatting and errors. Run with: node --test
 * Not here: fractions, HEX and formulas have files of their own.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load.js');

const { core } = load('js/core/');

// The formatted result, or "error:<code>".
function result(input, context = {}, options = {}) {
  const answer = core.calculate(input, { angleMode: 'RAD', ...context });
  if (!answer.ok) {
    return `error:${answer.error}`;
  }
  return core.format(answer.value, { angleMode: context.angleMode || 'RAD', ...options });
}

// Every case is [input, expected result].
function check(cases, context) {
  for (const [input, expected] of cases) {
    assert.equal(result(input, context), expected, `input: ${JSON.stringify(input)}`);
  }
}

test('table of values in radians', () => {
  check([
    ['0,1+0,2', '0,3'],
    ['-2^2', '-4'],
    ['2^3^2', '512'],
    ['6/2(1+2)', '9'],
    ['1/2π', '1,57079632679'],
    ['200+10%', '220'],
    ['√(-4)', '2i'],
    ['³√(-8)', '-2'],
    ['(-8)^(1/3)', '1+1,73205080757i'],
    ['√i', '0,707106781187+0,707106781187i'],
    ['(3+4i)·(1-2i)', '11-2i'],
    ['(1+i)/(1-i)', 'i'],
    ['|3+4i|', '5'],
    ['konjugiert(3+4i)', '3-4i'],
    ['e^(iπ)', '-1'],
    ['i^i', '0,207879576351'],
    ['ln(e)', '1'],
    ['ln(-1)', '3,14159265359i'],
    ['log(100)', '2'],
    ['170!', '7,25741561531e306'],
    ['sin(π)', '0'],
    ['arcsin(2)', '1,57079632679-1,31695789692i'],
    ['1e-20', '1e-20'],
    ['1/0', 'error:divisionByZero'],
    ['0/0', 'error:divisionByZero'],
    ['171!', 'error:tooLarge'],
  ]);
});

test('table of values in degrees', () => {
  check(
    [
      ['sin(30)', '0,5'],
      ['cos(90)', '0'],
      ['sin(180)', '0'],
      ['arcsin(0,5)', '30'],
      ['tan(90)', 'error:tangentPole'],
    ],
    { angleMode: 'DEG' },
  );
});

test('table of values in gon', () => {
  check(
    [
      ['sin(100)', '1'],
      ['cos(100)', '0'],
      ['sin(200)', '0'],
      ['cos(400000100)', '0'],
      ['tan(50)', '1'],
      ['tan(100)', 'error:tangentPole'],
      ['sin(200,0001)', '-0,00000157079632679'],
      ['arcsin(1)', '100'],
      ['arccos(0,5)', '66,6666666667'],
      ['arctan(1)', '50'],
      ['arg(i)', '100'],
      ['5∠100', '5i'],
      ['5∠200', '-5'],
      // The hyperbolic functions do not depend on the angle mode.
      ['sinh(1)', '1,17520119364'],
    ],
    { angleMode: 'GON' },
  );
  const polar = { complexFormat: 'polar' };
  assert.equal(result('1+i', { angleMode: 'GON' }, polar), '1,41421356237∠50');
  assert.equal(result('-1-1e-20i', { angleMode: 'GON' }, polar), '1∠200');
});

test('comma and point; the semicolon is no sign of the calculator', () => {
  check([
    ['1,5+1.5', '3'],
    [',5×4', '2'],
    ['2ₐlog8', '3'],
    ['log(8,5)', '0,929418925714'],
    ['1,2,3', 'error:badNumber'],
    ['sin(1;2)', 'error:unknownSymbol'],
  ]);
});

test('log is base 10 and ln is the natural logarithm', () => {
  check([
    ['log(1000)', '3'],
    ['ln(1000)', '6,90775527898'],
    ['log(-100)', '2+1,36437635384i'],
    ['ln(0)', 'error:undefinedResult'],
  ]);
});

test('trigonometry without blanket rounding', () => {
  check([
    ['sin(1e-20)', '1e-20'],
    ['cos(π/2)', '0'],
    ['sin(100π)', '0'],
    ['tan(π)', '0'],
    ['tan(π/2)', 'error:tangentPole'],
    ['tan(3π/2)', 'error:tangentPole'],
    ['sin(3,14159265359)', '-2,0682310711e-13'],
    ['1e-20×1', '1e-20'],
    ['1e-20+0', '1e-20'],
  ]);
  check(
    [
      ['sin(360)', '0'],
      ['cos(270)', '0'],
      ['sin(3600000090)', '1'],
      ['tan(45)', '1'],
      ['tan(270)', 'error:tangentPole'],
      ['arccos(0)', '90'],
      ['arctan(1)', '45'],
      ['arcsin(2)', '90-75,4561292902i'],
    ],
    { angleMode: 'DEG' },
  );
});

test('percent', () => {
  check([
    ['200-10%', '180'],
    ['200×10%', '20'],
    ['200÷10%', '2000'],
    ['10%', '0,1'],
    ['200+10%+10%', '242'],
    ['200+10%×2', '200,2'],
    ['200+(10%)', '200,1'],
    ['200+-10%', '180'],
    ['(200+10%)×2', '440'],
    ['10%3', 'error:afterPercent'],
    ['10%π', 'error:afterPercent'],
    ['10%(3)', 'error:afterPercent'],
    [['1', '0', '%', '3'], 'error:afterPercent'],
  ]);
});

test('multiplication without operator has the rank of × and ÷', () => {
  check([
    ['2π', '6,28318530718'],
    ['1/2i', '0,5i'],
    ['2^2π', '12,5663706144'],
    ['2π^2', '19,7392088022'],
    ['(1+1)(2+1)', '6'],
    ['3√(16)', '12'],
    ['(2)3', 'error:missingOperator'],
    ['π2', 'error:missingOperator'],
  ]);
});

test('polar input with ∠', () => {
  check(
    [
      ['5∠30', '4,33012701892+2,5i'],
      ['5∠30×2', '8,66025403784+5i'],
      ['2×5∠30', '8,66025403784+5i'],
      ['5∠90', '5i'],
      ['5∠180', '-5'],
      ['5∠-90', '-5i'],
      ['1∠45+1∠-45', '1,41421356237'],
    ],
    { angleMode: 'DEG' },
  );
  check([
    ['5∠(π÷2)', '5i'],
    ['5∠π÷2', '-2,5'],
    ['5∠i', 'error:angle'],
  ]);
});

test('output as r∠φ', () => {
  const polar = { complexFormat: 'polar' };
  assert.equal(result('3+4i', { angleMode: 'DEG' }, polar), '5∠53,1301023542');
  assert.equal(result('2i', { angleMode: 'DEG' }, polar), '2∠90');
  assert.equal(result('i', { angleMode: 'RAD' }, polar), '1∠1,57079632679');
  assert.equal(result('-4', { angleMode: 'DEG' }, polar), '-4');
});

test('complex functions', () => {
  check([
    ['abs(-3)', '3'],
    ['arg(i)', '1,57079632679'],
    ['arg(-1)', '3,14159265359'],
    ['Re(3+4i)', '3'],
    ['Im(3+4i)', '4'],
    ['konj(2i)', '-2i'],
    ['(1+i)^2', '2i'],
    ['(1+i)^100', '-1,12589990684e15'],
    ['i^2', '-1'],
    ['(-1)^0,5', 'i'],
    ['e^(iπ/2)', 'i'],
    ['ln(e^(iπ))', '3,14159265359i'],
    ['√(-1)×√(-1)', '-1'],
    ['cosh(iπ/2)', '0'],
    ['sinh(iπ)', '0'],
    ['sin(i)', '1,17520119364i'],
    ['cos(i)', '1,54308063482'],
    ['√(3-4i)', '2-i'],
  ]);
  check([['arg(i)', '90']], { angleMode: 'DEG' });
});

test('the x-th root has the rank of a power', () => {
  check([
    ['-3ˣ√8', '-2'],
    ['2^3ˣ√8', '4'],
    ['3ˣ√8^2', '4'],
    ['2ˣ√16²', '16'],
    ['2×3ˣ√8', '4'],
    ['1⁄3ˣ√8', '0,5'],
    // From right to left, like powers.
    ['2ˣ√3ˣ√64', '2'],
    ['5nCr3ˣ√8', '10'],
  ]);
});

test('the logarithm to a base stands between base and number, with the rank of a power', () => {
  check([
    ['2ₐlog8', '3'],
    ['10ₐlog1000', '3'],
    ['2ₐlog(8)', '3'],
    ['-2ₐlog8', '-3'],
    ['2ₐlog8²', '6'],
    ['2^2ₐlog8', '8'],
    ['2×2ₐlog8', '6'],
    ['1⁄2ₐlog8', '0,333333333333'],
    // From right to left, like powers and roots.
    ['2ₐlog2ₐlog16', '2'],
    ['3ˣ√2ₐlog256', '2'],
    // The number behind it belongs to it: no mixed number.
    ['2ₐlog2⁄1⁄3', '0,333333333333'],
    ['1ₐlog8', 'error:undefinedResult'],
    ['0ₐlog8', 'error:undefinedResult'],
    ['2ₐlog0', 'error:undefinedResult'],
    ['2ₐlog', 'error:incomplete'],
    ['ₐlog8', 'error:syntax'],
  ]);
});

test('whole part, remainder, divisors and rounding', () => {
  check([
    ['Int(2,7)', '2'],
    ['Int(-2,7)', '-2'],
    // Rounding noise beside a whole number does not count.
    ['Int(√3×√3)', '3'],
    ['Int(3+4i)', 'error:realNumber'],
    ['7mod3', '1'],
    // The result has the sign of the divisor.
    ['-7mod3', '2'],
    ['7,5mod2', '1,5'],
    ['7mod0', 'error:divisionByZero'],
    ['7mod3×2', '2'],
    ['12gcd18', '6'],
    ['0gcd5', '5'],
    ['4lcm6', '12'],
    ['12,5gcd5', 'error:wholeNumber'],
    ['3,14159rnd2', '3,14'],
    // Half away from zero, as the number was typed.
    ['2,675rnd2', '2,68'],
    ['-2,675rnd2', '-2,68'],
    ['1234rnd-2', '1200'],
    // "rnd" rounds all that is before it, and what follows goes on with the rounded value.
    ['1÷3rnd2', '0,33'],
    ['2+1÷3rnd2', '2,33'],
    ['1÷3rnd2+1', '1,33'],
    ['1÷3rnd2×3', '0,99'],
    // A fraction becomes a decimal number.
    ['1⁄3rnd3', '0,333'],
    ['√2rnd4', '1,4142'],
    ['√2rnd13', 'error:roundPlaces'],
    ['√2rnd0,5', 'error:roundPlaces'],
  ]);
});

test('mod, gcd and lcm have the rank of × and ÷, from left to right', () => {
  check([
    ['2×7mod4', '2'],
    ['7×8mod10', '6'],
    ['8÷2mod3', '1'],
    ['2πmod2', '0,28318530718'],
    ['7mod4×2', '6'],
    ['7mod2π', '3,14159265359'],
    ['2×3lcm4', '12'],
    ['2×12gcd18', '6'],
    ['100mod30mod7', '3'],
    // What binds stronger than × comes first.
    ['7mod3nCr2', '1'],
    ['7^2mod5', '4'],
    ['7mod9⁄2', '5⁄2'],
    // + and − come last.
    ['10+7mod4', '13'],
    ['7mod4+10', '13'],
    ['1+7,5rnd0mod4', '1'],
  ]);
});

test('mod, gcd and lcm: exact with a fraction, an error for a number that is only rounded', () => {
  check([
    ['7^30mod10', '9'],
    ['2^60mod7', '1'],
    ['123456789012345mod0,00007', '0,00004'],
    ['999999999999999mod1,75', '1,5'],
    ['5mod1E20', '5'],
    // From 2^53 on a number without a fraction has lost its last digit.
    ['1E16mod3', 'error:numberTooLarge'],
    ['20!mod7', 'error:numberTooLarge'],
    ['7^20mod(1000√2)', 'error:numberTooLarge'],
    ['20!gcd19!', 'error:numberTooLarge'],
    ['1E16lcm3', 'error:numberTooLarge'],
    // Here only the result is too large.
    ['3E15lcm7E15', 'error:tooLarge'],
  ]);
});

test('a typed number is a whole number only if nothing stands behind its comma', () => {
  check([
    ['Int(600000000000000,7)', '6e14'],
    ['(1E15-0,3)mod1', '0,7'],
    ['(1E15-0,3)gcd5', 'error:wholeNumber'],
    ['3,0000000001!', 'error:factorial'],
    ['(-1E-9)!', 'error:factorial'],
    ['5,0000000001nCr2', 'error:combinatorics'],
    // A calculated number still counts as whole if only its rounding says otherwise.
    ['(√3×√3)!', '6'],
  ]);
});

test('"rnd" rounds large numbers too, and any operator can follow', () => {
  check([
    ['123456789012345678rnd-12', '1,23457e17'],
    ['7,5rnd0mod3', '2'],
    ['4,6rnd0nCr2', '10'],
  ]);
  check([['4,6rnd0∠90', '5i']], { angleMode: 'DEG' });
});

test('beside 1 and −1 the typed number counts, not the rounded one', () => {
  check([
    ['arcsin(0,999999999999999)', '1,57079628207'],
    ['arccos(-0,999999999999999)', '3,14159260887'],
    ['arccos(1,000000000001)', '0,00000141421356237i'],
    ['arcosh(0,9999999)', '0,000447213599227i'],
    ['artanh(1,0000001)', '8,40562144076-1,57079632679i'],
    ['ln(-0,9999999)', '-0,000000100000005+3,14159265359i'],
    ['log(-1,0000001)', '0,0000000434294460189+1,36437635384i'],
    // So does the base of a power.
    ['1,000001^1000000', '2,71828046932'],
    ['0,999999^1000000', '0,367879257232'],
    ['(-1,000001)^1000001', '-2,7182831876'],
    ['1,000001^1000000,5', '2,71828182846'],
  ]);
});

test('a typed angle is a quarter turn only if its number says so', () => {
  check(
    [
      ['sin(23^12)', '0,0174524064373'],
      ['sin(180+1E-13)', '-1,74532925199e-15'],
      ['tan(90+1E-20)', '-5,72957795131e21'],
    ],
    { angleMode: 'DEG' },
  );
  check([['cos(100+1E-13)', '-1,57079632679e-15']], { angleMode: 'GON' });
  // In radians no typed number but 0 is one.
  check([
    ['sin(6,28318530717959)', '3,30778431897e-15'],
    ['tan(7,85398163397448)', '3,36621343018e14'],
    ['cos(0)', '1'],
  ]);
});

test('a power with a negative exponent keeps the small part of a complex number', () => {
  check([['(1+1E-15i)^(-100)', '1-1e-13i']]);
});

test('a single angle in degrees, radians or gon, whatever the angle mode is', () => {
  check(
    [
      ['30deg', '30'],
      ['πrad', '180'],
      ['100gon', '90'],
      ['sin(100gon)', '1'],
    ],
    { angleMode: 'DEG' },
  );
  check(
    [
      ['sin(30deg)', '0,5'],
      ['πrad', '3,14159265359'],
      ['cos(200gon)', '-1'],
    ],
    { angleMode: 'RAD' },
  );
  check(
    [
      ['90deg', '100'],
      ['30deg', '33,3333333333'],
      ['50gon', '50'],
    ],
    { angleMode: 'GON' },
  );
});

test('random numbers come from the source of the context and repeat for a seed', () => {
  const fixed = { random: () => 0.3749 };
  assert.equal(result('rand', fixed), '0,374');
  assert.equal(result('Int(rand×6)+1', fixed), '3');
  const first = result('rand+rand×1000', { random: core.randomSource(7) });
  const again = result('rand+rand×1000', { random: core.randomSource(7) });
  const other = result('rand+rand×1000', { random: core.randomSource(8) });
  assert.equal(first, again);
  assert.notEqual(first, other);
  // Each number is from 0 to below 1, and 1000 of them are spread over the range.
  const random = core.randomSource(2026);
  const numbers = Array.from({ length: 1000 }, () => random());
  assert.equal(numbers.every((number) => number >= 0 && number < 1), true);
  const below = numbers.filter((number) => number < 0.5).length;
  assert.equal(below > 430 && below < 570, true, `${below} of 1000 below 0.5`);
});

test('places behind the comma, a shifted exponent of ENG and prime factors', () => {
  const cases = [
    [3.14159, 'normal', { places: 2 }, '3,14'],
    [2, 'normal', { places: 2 }, '2,00'],
    [2.675, 'normal', { places: 2 }, '2,68'],
    [-2.675, 'normal', { places: 2 }, '-2,68'],
    [0, 'normal', { places: 3 }, '0,000'],
    [999.996, 'normal', { places: 2 }, '1000,00'],
    // A number that is not 0 is never written as 0.
    [0.004, 'normal', { places: 2 }, '4,00e-3'],
    [1e-20, 'normal', { places: 2 }, '1,00e-20'],
    // Not more than 12 digits.
    [12345678.9012345, 'normal', { places: 9 }, '12345678,9012'],
    [12345, 'sci', { places: 2 }, '1,23e4'],
    [9996, 'sci', { places: 2 }, '1,00e4'],
    [12345, 'eng', { places: 2 }, '12,35e3'],
    [999996, 'eng', { places: 1 }, '1,0e6'],
    [12345, 'eng', { shift: 1 }, '0,012345e6'],
    [12345, 'eng', { shift: -1 }, '12345'],
    [12345, 'eng', { shift: -2 }, '12345000e-3'],
  ];
  for (const [number, format, layout, expected] of cases) {
    const label = `${number} ${format} ${JSON.stringify(layout)}`;
    assert.equal(core.formatNumber(number, format, layout), expected, label);
  }
  const third = { re: 1 / 3, im: 2 / 3 };
  assert.equal(core.format(third, { places: 2 }), '0,33+0,67i');
  // A fraction stays a fraction.
  const fraction = { re: 1 / 3, im: 0, exact: '1/3', fraction: true };
  assert.equal(core.format(fraction, { places: 2 }), '1⁄3');
  const factors = (number) => core.factorsText(core.makeValue(number));
  assert.equal(factors(360), '2³×3²×5');
  assert.equal(factors(97), '97');
  assert.equal(factors(-12), '-2²×3');
  assert.equal(factors(1024), '2¹⁰');
  assert.equal(factors(600851475143), '71×839×1471×6857');
  assert.equal(factors(1e12), '2¹²×5¹²');
  for (const number of [0, 1, -1, 2.5, 1e12 + 1]) {
    assert.equal(factors(number), null, String(number));
  }
  assert.equal(core.factorsText({ re: 6, im: 1 }), null);
});

test('the display rounds what was typed, and only once', () => {
  check([
    ['1,234567890125', '1,23456789013'],
    ['0,1234567890125', '0,123456789013'],
  ]);
  const rounded = (input, places) => result(input, {}, { places });
  assert.equal(rounded('123,4567890155', 9), '123,456789016');
  assert.equal(rounded('99999999999,95', 1), '100000000000');
  // 12 digits would end in …,0735, and that would be rounded up again.
  assert.equal(rounded('11070282,0734658', 3), '11070282,073');
  // The stored decimal value is the number nearest to the fraction.
  assert.equal(core.calculate('1-1E-16').value.re, 0.9999999999999999);
  assert.equal(core.calculate('1E15+0,1').value.re, 1000000000000000.1);
});

test('a shifted exponent of ENG with places behind the comma never shows 0', () => {
  assert.equal(core.formatNumber(0.004, 'eng', { places: 2, shift: 1 }), '0,004');
  assert.equal(core.formatNumber(12345, 'eng', { places: 2, shift: 2 }), '0,000012345e9');
  // Not more than 12 digits here either.
  assert.equal(core.formatNumber(1234, 'eng', { places: 9, shift: -2 }), '1234000,00000e-3');
});

test('r∠φ with places behind the comma shows 180 and never −180', () => {
  const polar = { complexFormat: 'polar', places: 2 };
  assert.equal(result('-1-0,00001i', { angleMode: 'DEG' }, polar), '1,00∠180,00');
  assert.equal(result('-1-0,00001i', { angleMode: 'GON' }, polar), '1,00∠200,00');
  assert.equal(result('-1-0,01i', { angleMode: 'DEG' }, polar), '1,00∠-179,43');
});

test('degrees, minutes and seconds', () => {
  check([
    ['2°30′15″', '2°30′15″'],
    ['2°30′', '2°30′0″'],
    ['30′', '0°30′0″'],
    ['15,5″', '0°0′15,5″'],
    ['2,5°', '2°30′0″'],
    ['-2°30′', '-2°30′0″'],
    ['1°45′+50′', '2°35′0″'],
    ['2°30′+1', '3°30′0″'],
    ['2°30′×2', '5°0′0″'],
    ['10°÷3', '3°20′0″'],
    ['1°÷7', '0°8′34,285714286″'],
    ['59,9999999999995″', '0°1′0″'],
    // An angle divided by an angle, a product of two and a power are plain numbers.
    ['5°÷2°30′', '2'],
    ['2°×3°', '6'],
    ['2°30′²', '6,25'],
    // The marks only write a number, the angle mode stays: this is sin(30 rad).
    ['sin(30°)', '-0,988031624093'],
    // Too small and too large for this form.
    ['1E-20°', '1e-20'],
    ['1E9°', '1000000000'],
    ['2°30', 'error:missingOperator'],
    ['30′2°', 'error:missingOperator'],
    ['π2°', 'error:missingOperator'],
  ]);
  check([
    [['2', '°', '3', '0', '′', '1', '5', '″'], '2°30′15″'],
    [['2', '°', '+', '3', '0', '′'], '2°30′0″'],
    // Behind a value that is no typed number the marks work too.
    [['Ans', '°'], '2°30′0″'],
    [['Ans', '′'], '0°2′30″'],
    [['(', '1', '+', '1', ')', '″'], '0°0′2″'],
  ], { ans: { re: 2.5, im: 0 } });
  const angle = core.calculate('2°30′15,5″').value;
  assert.equal(core.format(angle, { form: 'decimal' }), '2,50430555556');
  assert.equal(core.format(angle, { decimalMark: '.' }), '2°30′15.5″');
  // ⇄ shows it as a decimal number and back.
  assert.equal(core.resultForm([angle], 0), null);
  assert.equal(core.resultForm([angle], 1), 'decimal');
  assert.equal(core.resultForm([angle], 2), null);
});

test('roots, powers and postfix operators', () => {
  check([
    ['3ˣ√8', '2'],
    ['3ˣ√-8', '-2'],
    ['5ˣ√-32', '-2'],
    ['2ˣ√16', '4'],
    ['2ˣ√(-4)', '2i'],
    ['³√(27)', '3'],
    ['∛(-27)', '-3'],
    ['√(4)!', '2'],
    ['√4²', '4'],
    ['5²', '25'],
    ['2³', '8'],
    ['4⁻¹', '0,25'],
    ['0⁻¹', 'error:divisionByZero'],
    ['0^-1', 'error:divisionByZero'],
    ['0^0', '1'],
    ['10^(3)', '1000'],
    ['10^(400)', 'error:tooLarge'],
    ['1E999', 'error:tooLarge'],
  ]);
});

test('factorial and combinatorics', () => {
  check([
    ['0!', '1'],
    ['5!', '120'],
    // 3.0000000000000004! counts as 3!
    ['((0,1+0,2)×10)!', '6'],
    ['2,5!', 'error:factorial'],
    ['(-1)!', 'error:factorial'],
    ['5nCr2', '10'],
    ['5nPr2', '20'],
    ['2×5nCr2', '20'],
    ['50nCr6', '15890700'],
    ['2nCr5', 'error:combinatorics'],
    ['1e15nCr5e14', 'error:tooLarge'],
    ['1e15nPr1e15', 'error:tooLarge'],
    ['1e20nCr1', 'error:combinatorics'],
  ]);
});

test('hyperbolic functions', () => {
  check([
    ['sinh(0)', '0'],
    ['cosh(0)', '1'],
    ['tanh(1)', '0,761594155956'],
    ['arsinh(1)', '0,88137358702'],
    ['arcosh(0,5)', '1,0471975512i'],
    ['artanh(1)', 'error:undefinedResult'],
  ]);
  check([['sinh(1)', '1,17520119364']], { angleMode: 'DEG' });
});

test('rounding noise of sums', () => {
  check([
    ['0,1+0,2-0,3', '0'],
    ['1,000000000000001-1', '1,11022302463e-15'],
    ['1e16+2-1e16', '2'],
    ['1+1e-20i', '1+1e-20i'],
  ]);
});

test('letters are no units, other math.js features are rejected', () => {
  check([
    ['A', 'error:emptyVariable'],
    ['m', 'error:unknownSymbol'],
    ['2 m', 'error:unknownSymbol'],
    ['[1,2]', 'error:unknownSymbol'],
    ['x=1', 'error:unknownSymbol'],
    ['"a"', 'error:unknownSymbol'],
    ['1 to cm', 'error:unknownSymbol'],
    // "mod" is the remainder key of the calculator, not the operator of math.js.
    ['10mod3', '1'],
    ['import(1)', 'error:unknownSymbol'],
  ]);
});

test('the tree check rejects everything that is not on the lists', () => {
  const forbidden = [
    'x = 1',
    '[1, 2]',
    '"a"',
    'f(x) = 1',
    '1 to cm',
    'a.b',
    'a[1]',
    '1:2',
    'true',
    '2 ^ 3',
    '-2',
    '2 pi',
    '1 == 1',
    'unit("1 m")',
    'evaluate("1")',
    'import({})',
    'sin.constructor(1)',
    'toString(1)',
    'sin(x)',
    'add(1, m)',
    '{a: 1}',
    'sin(1) > 0 ? 1 : 2',
    '1; 2',
  ];
  for (const text of forbidden) {
    const tree = globalThis.math.parse(text);
    assert.throws(() => core.checkTree(tree), { code: 'notAllowed' }, text);
  }
  core.checkTree(globalThis.math.parse('add(2, multiply(pi, sin(Ans)))'));
  core.checkTree(globalThis.math.parse('2 + (3 - 4) * pi / Ans'));
});

test('variables, memory and Ans are parameters', () => {
  const variables = { A: { re: 0, im: 2 }, M: { re: 3, im: 0 } };
  const context = { ans: { re: 7, im: 0 }, variables };
  check(
    [
      ['Ans+1', '8'],
      ['2A', '4i'],
      ['A×A', '-4'],
      ['M+Ans', '10'],
      ['B', 'error:emptyVariable'],
    ],
    context,
  );
  assert.equal(result('Ans'), '0');
});

test('variables named i or e never replace the constants', () => {
  const variables = { i: { re: 5, im: 0 }, e: { re: 5, im: 0 }, pi: { re: 5, im: 0 } };
  assert.equal(result('i×i', { variables }), '-1');
  assert.equal(result('ln(e)', { variables }), '1');
  assert.equal(result('π', { variables }), '3,14159265359');
});

test('unfinished input', () => {
  check([
    ['', 'error:empty'],
    ['2+', 'error:incomplete'],
    ['sin(', 'error:incomplete'],
    ['1E', 'error:incomplete'],
    ['1E-', 'error:incomplete'],
    ['(2+3', '5'],
    ['√(16', '4'],
    ['|−2', '2'],
    ['2)', 'error:unbalanced'],
    ['2××3', 'error:syntax'],
    ['E5', 'error:exponent'],
  ]);
});

test('input as units of single keys', () => {
  check([
    [['1', ',', '5', '×', '2'], '3'],
    [['1', 'E', '−', '2', '0'], '1e-20'],
    [['1', 'e', '−', '2', '0'], '1e-20'],
    [['2', 'ℯ', '−', '3'], '2,43656365692'],
    [['2', '³', '√(', '4', ')'], '16'],
    [['2', '∛(', '8', ')'], '4'],
    [['2', '⏨^(', '3', ')'], '2000'],
    [['ℯ^(', 'i', 'π', ')'], '-1'],
    [['3', 'ˣ√', '8'], '2'],
    [['5', 'nCr', '2'], '10'],
    [['4', '⁻¹'], '0,25'],
    [['2', 'Ans'], '0'],
    [['abs(', '3', '+', '4', 'i', ')'], '5'],
    [['konj(', 'i', ')'], '-i'],
    [['Re(', '2', ')', '+', 'Im(', 'i', ')'], '3'],
  ]);
});

test('very large and very small arguments', () => {
  check([
    ['tanh(1000+i)', '1'],
    ['tan(1000i)', 'i'],
    ['sin(1000i)', 'error:tooLarge'],
    ['e^(1000+iπ÷2)', 'error:tooLarge'],
    ['(1e200i)×(1e200i)', 'error:tooLarge'],
    ['ln(1e200+1e200i)', '460,863592189+0,785398163397i'],
    ['arcsin(1e200)', '1,57079632679-461,210165779i'],
    ['arsinh(-1e8+i)', '-19,1138279245+0,00000001i'],
    ['arctan(1e-12+1e-12i)', '1e-12+1e-12i'],
    ['³√(1e-300+1e-300i)', '1,08421508149e-100+2,90514555507e-101i'],
    ['(1e-200+1e-200i)^0,5', '1,09868411347e-100+4,55089860562e-101i'],
  ]);
});

test('very long or deeply nested input does not crash', () => {
  assert.equal(result('('.repeat(200) + '1'), '1');
  assert.equal(result('sin('.repeat(200) + '0'), '0');
  assert.equal(result('-'.repeat(200) + '1'), '1');
  assert.equal(result('1+'.repeat(300) + '1'), '301');
  assert.equal(result('1+'.repeat(1000) + '1'), 'error:tooLong');
});

test('brackets and grouping survive the translation', () => {
  check([
    ['1-(2-3)', '2'],
    ['8÷(4÷2)', '4'],
    ['(1+2)×(3+4)', '21'],
    ['2×(3×4)-1', '23'],
    ['(1+2)%', '0,03'],
    ['100+(1+2)%', '103'],
    ['100-(1+2)', '97'],
    ['-(1+2)^2', '-9'],
  ]);
});

test('number formats', () => {
  const value = { re: 12345.678, im: 0 };
  assert.equal(core.format(value, { numberFormat: 'normal' }), '12345,678');
  assert.equal(core.format(value, { numberFormat: 'sci' }), '1,2345678e4');
  assert.equal(core.format(value, { numberFormat: 'eng' }), '12,345678e3');
  assert.equal(core.formatNumber(0.00012, 'eng'), '120e-6');
  assert.equal(core.formatNumber(-0.00012, 'sci'), '-1,2e-4');
  assert.equal(core.formatNumber(999999999999.9999), '1e12');
  assert.equal(core.formatNumber(123456789012), '123456789012');
  assert.equal(core.formatNumber(1234567890123), '1,23456789012e12');
  assert.equal(core.formatNumber(0.000000001234), '0,000000001234');
  assert.equal(core.formatNumber(1e-10), '1e-10');
  assert.equal(core.formatNumber(1 / 3), '0,333333333333');
  assert.equal(core.formatNumber(-2.5), '-2,5');
  assert.equal(core.formatNumber(0), '0');
});
