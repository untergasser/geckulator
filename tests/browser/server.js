/*
 * Geckulator - test helper: a small web server
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: serves the project in the subfolder /geckulator/, like GitHub Pages, and
 * can pretend that a new version was published.
 * Not here: no tests.
 */
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const PREFIX = '/geckulator/';
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

// A "new version": another VERSION in the worker and a marker in the page.
function asNewVersion(name, content, newVersion) {
  if (name === 'service-worker.js') {
    return content.replace(/const VERSION = '[^']*';/, `const VERSION = '${newVersion}';`);
  }
  if (name === 'index.html') {
    return content.replace('<head>', `<head><meta name="test-version" content="${newVersion}">`);
  }
  return content;
}

/**
 * Starts the server.
 * @param {string} root the project folder
 * @param {object} [options]
 * @param {boolean} [options.copyAbove] true: a second copy of the app lies above the folder, at "/"
 * @param {string} [options.vary] the header "Vary" of every answer
 * @returns {Promise<{url: string, urlAbove: string, publish: function(string),
 *   close: function()}>} publish pretends that a version with this name was put online
 */
function startServer(root, { copyAbove = false, vary } = {}) {
  let newVersion = null;

  // Serves one file below PREFIX, or below "/" for the copy above it.
  function answer(request, response) {
    const { pathname } = new URL(request.url, 'http://localhost');
    let folder = PREFIX;
    if (!pathname.startsWith(PREFIX)) {
      if (!copyAbove) {
        response.writeHead(404).end();
        return;
      }
      folder = '/';
    }
    const name = decodeURIComponent(pathname.slice(folder.length)) || 'index.html';
    const file = path.join(root, name);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    let content = fs.readFileSync(file);
    if (newVersion !== null && (name === 'service-worker.js' || name === 'index.html')) {
      content = asNewVersion(name, content.toString(), newVersion);
    }
    const headers = {
      'Content-Type': CONTENT_TYPES[path.extname(file)] || 'application/octet-stream',
      // Like GitHub Pages: the browser may keep files for 10 minutes.
      'Cache-Control': 'max-age=600',
    };
    if (vary !== undefined) {
      headers.Vary = vary;
    }
    response.writeHead(200, headers);
    response.end(content);
  }

  const server = http.createServer(answer);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const origin = `http://localhost:${server.address().port}`;
      resolve({
        url: `${origin}${PREFIX}`,
        urlAbove: `${origin}/`,
        publish(version) {
          newVersion = version;
        },
        close() {
          server.closeAllConnections();
          return new Promise((done) => server.close(done));
        },
      });
    });
  });
}

module.exports = { startServer };
