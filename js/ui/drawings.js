/*
 * Geckulator - ui: the drawings in the explanations
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: a right triangle for sin, cos, tan and their inverses, the unit hyperbola for
 * the hyperbolic functions and the complex plane for the complex keys. Each picture
 * marks what the key is about: first and second colour, the rest grey.
 * Not here: no values of the user; the pictures show fixed points.
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  const SVG = 'http://www.w3.org/2000/svg';
  const WIDTH = 300;
  // sin, cos, tan and their inverses are ratios of two sides.
  const RATIO_KEY = /^(arc)?(sin|cos|tan)$/;

  // The sides above and below the fraction line.
  const RATIOS = {
    sin: ['opposite', 'hypotenuse'],
    cos: ['adjacent', 'hypotenuse'],
    tan: ['opposite', 'adjacent'],
  };

  function shape(tag, attributes, text = '') {
    const element = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, String(value));
    }
    element.textContent = text;
    return element;
  }

  function line(x1, y1, x2, y2, className) {
    return shape('line', { x1, y1, x2, y2, class: className });
  }

  function path(d, className) {
    return shape('path', { d, class: className });
  }

  function dot(x, y, className) {
    return shape('circle', { cx: x, cy: y, r: 5, class: className });
  }

  function label(x, y, text, className = 'draw-muted', anchor = 'middle') {
    return shape('text', { x, y, class: className, 'text-anchor': anchor }, text);
  }

  // Screen readers get the words of the explanation instead.
  function picture(height, shapes) {
    const svg = shape('svg', { viewBox: `0 0 ${WIDTH} ${height}`, class: 'drawing' });
    svg.setAttribute('aria-hidden', 'true');
    svg.append(...shapes);
    return svg;
  }

  function createElement(className, ...content) {
    const element = document.createElement('div');
    element.className = className;
    element.append(...content);
    return element;
  }

  function colored(className, text) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
  }

  // "left" followed by a fraction, e.g. "sin α =" and opposite over hypotenuse.
  function fractionFormula(left, top, bottom) {
    const fraction = createElement('fraction', colored('draw-first', top),
      createElement('fraction-bar'), colored('draw-second', bottom));
    return createElement('formula', left, fraction);
  }

  function sideClass(side, name) {
    const [top, bottom] = RATIOS[name];
    if (side === top) {
      return 'draw-first';
    }
    if (side === bottom) {
      return 'draw-second';
    }
    return 'draw-muted';
  }

  // A right triangle with α = 30° at the left and the sides named by "words".
  function triangle(name, words) {
    const classOf = (side) => sideClass(side, name);
    const slanted = label(132, 73, words.hypotenuse, classOf('hypotenuse'));
    slanted.setAttribute('transform', 'rotate(-30 132 73)');
    const upright = label(268, 84, words.opposite, classOf('opposite'));
    upright.setAttribute('transform', 'rotate(-90 268 84)');
    return picture(176, [
      line(30, 146, 246, 146, classOf('adjacent')),
      line(246, 146, 246, 21, classOf('opposite')),
      line(30, 146, 246, 21, classOf('hypotenuse')),
      path('M 230 146 V 130 H 246', 'draw-muted'),
      path('M 70 146 A 40 40 0 0 0 64.6 126', 'draw-muted'),
      label(84, 139, 'α'),
      label(138, 171, words.adjacent, classOf('adjacent')),
      upright,
      slanted,
    ]);
  }

  function ratio(key, words) {
    const inverse = key.startsWith('arc');
    const name = key.replace('arc', '');
    const [top, bottom] = RATIOS[name];
    let left = `${name} α =`;
    if (inverse) {
      left = `α = ${key}`;
    }
    return [triangle(name, words), fractionFormula(left, words[top], words[bottom])];
  }

  // The unit hyperbola x² − y² = 1 around (56, 85), one unit is 56 pixels.
  function hyperbolaPath() {
    const points = [];
    for (let step = -11; step <= 11; step += 1) {
      const t = step / 10;
      const x = (56 + 56 * Math.cosh(t)).toFixed(1);
      const y = (85 - 56 * Math.sinh(t)).toFixed(1);
      points.push(`${x} ${y}`);
    }
    return `M ${points.join(' L ')}`;
  }

  // The point (cosh t, sinh t) for t = 1; cosh is its x, sinh its y.
  function hyperbolic(key) {
    // "arsinh" marks the same as "sinh".
    const name = key.replace(/^ar/, '');
    let coshClass = 'draw-muted';
    let sinhClass = 'draw-muted';
    if (name === 'sinh') {
      sinhClass = 'draw-first';
    } else if (name === 'cosh') {
      coshClass = 'draw-first';
    } else {
      sinhClass = 'draw-first';
      coshClass = 'draw-second';
    }
    const shapes = [
      line(8, 85, 200, 85, 'draw-axis'),
      line(56, 4, 56, 166, 'draw-axis'),
      line(56, 85, 131, 10, 'draw-dashed'),
      line(56, 85, 131, 160, 'draw-dashed'),
      path(hyperbolaPath(), 'draw-muted'),
      line(56, 85, 142.4, 19.2, 'draw-muted'),
      line(56, 85, 142.4, 85, coshClass),
      line(142.4, 85, 142.4, 19.2, sinhClass),
      dot(142.4, 19.2, 'draw-muted'),
      label(99, 109, 'cosh t', coshClass),
      label(152, 60, 'sinh t', sinhClass, 'start'),
      label(240, 32, 'x² − y² = 1'),
    ];
    return [picture(170, shapes), hyperbolicFormula(key, name)];
  }

  function hyperbolicFormula(key, name) {
    if (key === 'artanh') {
      return fractionFormula('t = artanh', 'sinh t', 'cosh t');
    }
    if (key.startsWith('ar')) {
      const inverted = colored('draw-first', `${name} t`);
      return createElement('formula', 'y =', inverted, `→ t = ${key} y`);
    }
    if (name === 'sinh') {
      return fractionFormula(colored('draw-first', 'sinh t ='), 'eᵗ − e⁻ᵗ', '2');
    }
    if (name === 'cosh') {
      return fractionFormula(colored('draw-first', 'cosh t ='), 'eᵗ + e⁻ᵗ', '2');
    }
    return fractionFormula('tanh t =', 'sinh t', 'cosh t');
  }

  // z = 3+2i with 40 pixels per unit around (70, 92); "lowest" ends the Im axis.
  function planeShapes(marks, lowest) {
    const classOf = (name) => marks[name] || 'draw-muted';
    return [
      line(20, 92, 260, 92, 'draw-axis'),
      line(70, lowest, 70, 6, 'draw-axis'),
      label(266, 98, 'Re', 'draw-muted', 'start'),
      label(78, 22, 'Im', 'draw-muted', 'start'),
      line(70, 92, 190, 92, classOf('re')),
      line(190, 92, 190, 12, classOf('im')),
      line(70, 92, 190, 12, classOf('abs')),
      path('M 102 92 A 32 32 0 0 0 96.6 74.3', classOf('arg')),
      dot(190, 12, classOf('abs')),
      label(130, 112, 'a', classOf('re')),
      label(202, 58, 'b', classOf('im')),
      label(122, 46, 'r', classOf('abs')),
      label(112, 86, 'φ', classOf('arg')),
      label(200, 18, 'z = a+bi', 'draw-muted', 'start'),
    ];
  }

  // What each complex key marks in the picture, and its formula.
  const PLANE = {
    i: { marks: {}, formula: 'i² = −1' },
    polar: { marks: { abs: 'draw-first', arg: 'draw-second' }, formula: 'z = r∠φ' },
    abs: { marks: { abs: 'draw-first' }, formula: '|z| = r' },
    arg: { marks: { arg: 'draw-first' }, formula: 'arg z = φ' },
    re: { marks: { re: 'draw-first' }, formula: 'Re z = a' },
    im: { marks: { im: 'draw-first' }, formula: 'Im z = b' },
    conj: { marks: {}, formula: 'a+bi → a−bi' },
  };

  function complexPlane(key) {
    const { marks, formula } = PLANE[key];
    // Only conj needs the half below the real axis.
    let height = 118;
    let shapes = planeShapes(marks, 114);
    if (key === 'i') {
      shapes.push(dot(70, 52, 'draw-first'), label(58, 59, 'i', 'draw-first', 'end'));
    }
    if (key === 'conj') {
      height = 182;
      shapes = planeShapes(marks, 178);
      shapes.push(line(70, 92, 190, 172, 'draw-first'), dot(190, 172, 'draw-first'),
        label(200, 178, 'a−bi', 'draw-first', 'start'));
    }
    return [picture(height, shapes), createElement('formula', formula)];
  }

  /**
   * The drawing of a key.
   * @param {string} key the id of a key, e.g. "sin"
   * @param {{opposite: string, adjacent: string, hypotenuse: string}} words
   * @returns {Element[]} the picture and its formula, or nothing
   */
  function drawingFor(key, words) {
    if (RATIO_KEY.test(key)) {
      return ratio(key, words);
    }
    if (/^(ar)?(sin|cos|tan)h$/.test(key)) {
      return hyperbolic(key);
    }
    if (PLANE[key]) {
      return complexPlane(key);
    }
    return [];
  }

  ui.drawingFor = drawingFor;
  /** True for a key whose drawing shows it as a fraction of two sides. */
  ui.showsRatio = (key) => RATIO_KEY.test(key);
})();
