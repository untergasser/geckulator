/*
 * Geckulator - tool: writes the versions into the app
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: run after every change of a file of the app, so that installed apps load
 * the new version:  node tools/update-version.js
 * It first copies the version number of package.json into js/ui/screen.js.
 * Not here: a new file must first be added to FILES in service-worker.js.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { WORKER, readWorker, computeVersion } = require('./version.js');
const { version: appVersion } = require('../package.json');

const SCREEN = path.join(__dirname, '..', 'js', 'ui', 'screen.js');

// Writes the value into the line "const NAME = '...';" of the file.
function writeConstant(file, name, value) {
  const code = fs.readFileSync(file, 'utf8');
  const line = new RegExp(`const ${name} = '[^']*';`);
  if (!line.test(code)) {
    throw new Error(`${file}: const ${name} is missing`);
  }
  fs.writeFileSync(file, code.replace(line, `const ${name} = '${value}';`));
}

// The number first: VERSION depends on the content of the files.
writeConstant(SCREEN, 'APP_VERSION', appVersion);
const version = computeVersion(readWorker().files);
writeConstant(WORKER, 'VERSION', version);
console.log(`Geckulator ${appVersion}, service-worker.js: VERSION = '${version}'`);
