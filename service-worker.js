/*
 * Geckulator - service worker: offline use
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: stores all files of the app on first load and serves them from there, so
 * the app works offline. A new VERSION is loaded completely in the background and
 * takes over when the user agrees ("Reload").
 * Not here: no page logic (js/ui/updates.js shows the offer to reload).
 */
'use strict';

// Must change whenever one of the files changes: node tools/update-version.js
const VERSION = 'a30bc4c6cb8d';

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
  'js/core/functions.js',
  'js/core/check.js',
  'js/core/evaluate.js',
  'js/core/format.js',
  'js/core/calculate.js',
  'js/state/input.js',
  'js/state/storage.js',
  'js/state/store.js',
  'js/ui/texts.js',
  'js/ui/keys.js',
  'js/ui/keypad.js',
  'js/ui/constants.js',
  'js/ui/display.js',
  'js/ui/examples.js',
  'js/ui/drawings.js',
  'js/ui/help.js',
  'js/ui/panels.js',
  'js/ui/keyboard.js',
  'js/ui/install.js',
  'js/ui/updates.js',
  'js/ui/screen.js',
  'js/app.js',
  'icons/gecko.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

// Other apps on the same server may use caches too, so ours have a prefix.
const CACHE_PREFIX = 'geckulator-';
const CACHE_NAME = CACHE_PREFIX + VERSION;

async function storeAllFiles() {
  const cache = await caches.open(CACHE_NAME);
  // "reload" skips the HTTP cache of the browser, so every file is really new.
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
}

async function deleteOldCaches() {
  for (const name of await caches.keys()) {
    if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) {
      await caches.delete(name);
    }
  }
}

async function fromCacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const stored = await cache.match(request, { ignoreSearch: true });
  if (stored) {
    return stored;
  }
  return fetch(request);
}

self.addEventListener('install', (event) => {
  event.waitUntil(storeAllFiles());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET') {
    event.respondWith(fromCacheFirst(event.request));
  }
});

// Sent by the button "Reload".
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
