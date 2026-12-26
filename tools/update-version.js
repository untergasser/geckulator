/*
 * Geckulator - tool: writes the version into service-worker.js
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: run after every change of a file of the app, so that installed apps load
 * the new version:  node tools/update-version.js
 * Not here: a new file must first be added to FILES in service-worker.js.
 */
'use strict';

const fs = require('node:fs');
const { WORKER, readWorker, computeVersion } = require('./version.js');

const { files } = readWorker();
const version = computeVersion(files);
const code = fs.readFileSync(WORKER, 'utf8');
fs.writeFileSync(WORKER, code.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));
console.log(`service-worker.js: VERSION = '${version}'`);
