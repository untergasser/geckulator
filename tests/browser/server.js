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
 * @returns {Promise<{url: string, publish: function(string), close: function()}>} publish
 *   pretends that a version with this name was put online
 */
function startServer(root) {
  let newVersion = null;

  // Serves one file below PREFIX.
  function answer(request, response) {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (!pathname.startsWith(PREFIX)) {
      response.writeHead(404).end();
      return;
    }
    const name = decodeURIComponent(pathname.slice(PREFIX.length)) || 'index.html';
    const file = path.join(root, name);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    let content = fs.readFileSync(file);
    if (newVersion !== null && (name === 'service-worker.js' || name === 'index.html')) {
      content = asNewVersion(name, content.toString(), newVersion);
    }
    response.writeHead(200, {
      'Content-Type': CONTENT_TYPES[path.extname(file)] || 'application/octet-stream',
      // Like GitHub Pages: the browser may keep files for 10 minutes.
      'Cache-Control': 'max-age=600',
    });
    response.end(content);
  }

  const server = http.createServer(answer);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({
        url: `http://localhost:${server.address().port}${PREFIX}`,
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
