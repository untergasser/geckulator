/*
 * Geckulator - test helper: loads the browser scripts into Node.js
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: runs the same files as index.html does, in the global context of Node.
 * (In a separate vm context math.js fails on foreign objects.)
 * Not here: no tests.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

/** All scripts of index.html in their order, without math.js. */
function scriptsOfIndex() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)];
  return scripts.map((match) => match[1]).filter((file) => !file.startsWith('lib/'));
}

function loadScript(file) {
  const filename = path.join(ROOT, file);
  vm.runInThisContext(fs.readFileSync(filename, 'utf8'), { filename });
}

/**
 * Loads math.js and the scripts of the given folders.
 * @param {...string} folders e.g. "js/core/" or "js/state/"
 * @returns {object} the namespace Geckulator
 */
function load(...folders) {
  if (!globalThis.math) {
    loadScript('lib/math.js');
  }
  for (const file of scriptsOfIndex()) {
    if (folders.some((folder) => file.startsWith(folder))) {
      loadScript(file);
    }
  }
  return globalThis.Geckulator;
}

module.exports = { ROOT, load, scriptsOfIndex };
