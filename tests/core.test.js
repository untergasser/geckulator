/*
 * Geckulator - tests of the calculation (js/core)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: a table of expected values, the known traps of math.js, formatting and errors.
 * Run with: node --test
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

test('comma and point, semicolon between arguments', () => {
  check([
    ['1,5+1.5', '3'],
    [',5×4', '2'],
    ['log(8;2)', '3'],
    ['log(8,5)', '0,929418925714'],
    ['1,2,3', 'error:badNumber'],
    ['sin(1;2)', 'error:argumentCount'],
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
    ['10mod3', 'error:unknownSymbol'],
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
