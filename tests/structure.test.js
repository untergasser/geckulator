/*
 * Geckulator - tests of the program structure
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: checks that core, state and ui stay separate, that all scripts share one
 * namespace, and that the service worker knows the current files.
 * Run with: node --test
 * Not here: what the parts calculate or show (the other tests).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, load, scriptsOfIndex } = require('./load.js');
const { readWorker, computeVersion } = require('../tools/version.js');

// All files of a folder and its subfolders.
function filesIn(folder) {
  const found = [];
  for (const entry of fs.readdirSync(path.join(ROOT, folder), { withFileTypes: true })) {
    const name = `${folder}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...filesIn(name));
    } else {
      found.push(name);
    }
  }
  return found;
}

// The code without comments, so that words in explanations do not count.
function codeOf(file) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
}

// Fails for every file that contains something forbidden.
function assertNone(folder, forbidden) {
  for (const file of filesIn(folder)) {
    const found = forbidden.exec(codeOf(file));
    assert.equal(found, null, `${file} must not contain "${found && found[0]}"`);
  }
}

test('core knows no page, no storage, no state and no ui', () => {
  assertNone('js/core', /\b(document|window|localStorage|sessionStorage|navigator)\b/);
  assertNone('js/core', /Geckulator\.(state|ui)\b|\b(state|ui)\./);
});

test('state does not calculate and does not touch the page', () => {
  assertNone('js/state', /\b(document|window|navigator)\b/);
  assertNone('js/state', /\bmath\b|Geckulator\.(core|ui)\b|\b(core|ui)\./);
});

test('ui does not calculate', () => {
  assertNone('js/ui', /\bmath\s*(\.(?!js\b)|\[|\()/);
  assertNone('js/ui', /Geckulator\.(core|state)\b|\b(core|state)\./);
});

test('app.js only connects the parts', () => {
  assert.doesNotMatch(codeOf('js/app.js'), /\b(document|window|localStorage|math)\b/);
});

test('the scripts are plain scripts with one common namespace', () => {
  const scripts = filesIn('js').sort();
  assert.deepEqual(scriptsOfIndex().sort(), scripts, 'index.html lists every script');
  for (const file of scripts) {
    assert.doesNotMatch(codeOf(file), /^\s*(import|export)\s/m, `${file} is no ES module`);
  }
  const before = new Set(Object.getOwnPropertyNames(globalThis));
  load('js/core/', 'js/state/', 'js/ui/');
  const added = Object.getOwnPropertyNames(globalThis).filter((name) => !before.has(name));
  assert.deepEqual(added.sort(), ['Geckulator', 'math']);
});

test('the bar of the browser has the background colour of the page', () => {
  const style = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  const coloursIn = (text, pattern) => [...text.matchAll(pattern)].map(([, colour]) => colour);
  const backgrounds = coloursIn(style, /--background: (#[0-9a-f]{6});/g);
  assert.equal(backgrounds.length, 2, 'light and dark');
  for (const name of ['index.html', 'legal/impressum.html', 'legal/privacy.html']) {
    const page = fs.readFileSync(path.join(ROOT, name), 'utf8');
    const ofBar = coloursIn(page, /name="theme-color"[^>]*content="(#[0-9a-f]{6})"/g);
    assert.deepEqual(ofBar, backgrounds, name);
  }
});

test('the service worker knows all files of the app and their version', () => {
  const { files, version } = readWorker();
  const needed = [
    'index.html',
    'style.css',
    'manifest.webmanifest',
    'lib/math.js',
    ...filesIn('js'),
    ...filesIn('icons'),
    ...filesIn('legal'),
  ];
  assert.deepEqual(files.filter((file) => file !== './').sort(), needed.sort());
  assert.equal(
    version,
    computeVersion(files),
    'The files have changed. Run: node tools/update-version.js',
  );
});
