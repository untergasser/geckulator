/*
 * Geckulator - tool: the version of the service worker
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: reads the file list of service-worker.js and computes the VERSION from
 * the content of these files.
 * Not here: writes nothing (see update-version.js).
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const WORKER = path.join(ROOT, 'service-worker.js');

/** @returns {{files: string[], version: string}} as written in service-worker.js */
function readWorker() {
  const code = fs.readFileSync(WORKER, 'utf8');
  // Runs the worker outside of the browser: "self" only has to accept its listeners.
  const sandbox = { self: { addEventListener() {} } };
  const values = vm.runInNewContext(`${code}\n;({ FILES, VERSION })`, sandbox);
  return { files: [...values.FILES], version: values.VERSION };
}

/**
 * @param {string[]} files paths relative to the project folder
 * @returns {string} a short hash of the names and contents of the files
 */
function computeVersion(files) {
  const hash = crypto.createHash('sha256');
  for (const file of files.filter((name) => name !== './').sort()) {
    hash.update(file);
    hash.update(fs.readFileSync(path.join(ROOT, file)));
  }
  return hash.digest('hex').slice(0, 12);
}

module.exports = { WORKER, readWorker, computeVersion };
