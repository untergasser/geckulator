/*
 * Geckulator - service worker: offline use
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: stores all files of the app on first load and serves them from there, so
 * the app works offline. A new VERSION is loaded completely in the background and
 * takes over when the user agrees ("Reload") or when all windows of the app were closed.
 * Not here: no page logic (js/ui/updates.js shows the offer to reload).
 */
'use strict';

// Must change whenever one of the files changes: node tools/update-version.js
const VERSION = 'a6f6849c027e';

// All paths are relative, so the app can live in a subfolder.
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'lib/math.js',
  'js/core/values.js',
  'js/core/constants.js',
  'js/core/read.js',
  'js/core/translate.js',
  'js/core/complex.js',
  'js/core/fractions.js',
  'js/core/primes.js',
  'js/core/functions.js',
  'js/core/check.js',
  'js/core/evaluate.js',
  'js/core/format.js',
  'js/core/calculate.js',
  'js/core/formulas.js',
  'js/state/input.js',
  'js/state/storage.js',
  'js/state/formula.js',
  'js/state/store.js',
  'js/ui/texts.js',
  'js/ui/license.js',
  'js/ui/keys.js',
  'js/ui/keypad.js',
  'js/ui/views.js',
  'js/ui/pages.js',
  'js/ui/constants.js',
  'js/ui/history.js',
  'js/ui/formulas.js',
  'js/ui/guide.js',
  'js/ui/display.js',
  'js/ui/examples.js',
  'js/ui/drawings.js',
  'js/ui/help.js',
  'js/ui/keyboard.js',
  'js/ui/install.js',
  'js/ui/updates.js',
  'js/ui/screen.js',
  'js/app.js',
  'icons/gecko.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'legal/impressum.html',
  'legal/privacy.html',
];

// Other apps on the same server may use caches too, so ours have a prefix.
const CACHE_PREFIX = 'geckulator-';
const CACHE_NAME = CACHE_PREFIX + VERSION;

// Saves all files of this version.
async function storeAllFiles() {
  const cache = await caches.open(CACHE_NAME);
  // "reload" skips the HTTP cache of the browser, so every file is really new.
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
  // Another version that took over meanwhile has removed this cache: try again later.
  if (!(await caches.has(CACHE_NAME))) {
    throw new Error('The files were removed while loading');
  }
}

// Removes the files of older versions.
async function deleteOldCaches() {
  for (const name of await caches.keys()) {
    if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) {
      await caches.delete(name);
    }
  }
}

// True for the files of the app, with or without "?..." behind.
function isOwnFile(request) {
  const address = new URL(request.url);
  address.search = '';
  address.hash = '';
  return FILES.some((file) => new URL(file, self.registration.scope).href === address.href);
}

// The stored file; only unknown requests go to the network. An own file that is missing,
// because another app of this server has emptied the storage, is stored again.
async function fromCacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  // "ignoreVary": a file is the same for every request, whatever headers the server names.
  const stored = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  if (stored) {
    return withoutRedirect(stored);
  }
  const response = await fetch(request);
  if (response.ok && isOwnFile(request)) {
    await cache.put(request, response.clone());
  }
  return response;
}

// The browser refuses a redirected response as the answer to a page request: the same
// content in a response of its own.
async function withoutRedirect(response) {
  if (!response.redirected) {
    return response;
  }
  return new Response(await response.blob(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(storeAllFiles());
});

self.addEventListener('activate', (event) => {
  // claim: a page that is already open uses this worker at once, not only after a reload.
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET') {
    // If the storage of the browser is broken, the app still works online.
    event.respondWith(fromCacheFirst(event.request).catch(() => fetch(event.request)));
  }
});

// Sent by the button "Reload".
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
