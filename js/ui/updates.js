/*
 * Geckulator - ui: offline use and new versions
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: registers the service worker (service-worker.js) and offers to reload
 * when a new version is ready. On file:// there is no service worker.
 * Not here: caching itself (service-worker.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // How often a running app looks for a new version.
  const CHECK_EVERY_MILLISECONDS = 60 * 60 * 1000;

  // A failed check (e.g. offline) is no problem, the next one will try again.
  function checkForUpdate(registration) {
    registration.update().catch(() => {});
  }

  // Offers a waiting version; looks for new ones when the app comes back and every hour.
  function watchRegistration(registration, offer) {
    if (registration.waiting && navigator.serviceWorker.controller) {
      offer(registration.waiting);
    }
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker.addEventListener('statechange', () => {
        // "installed" with a running controller means: a new version is waiting.
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          offer(worker);
        }
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkForUpdate(registration);
      }
    });
    setInterval(() => checkForUpdate(registration), CHECK_EVERY_MILLISECONDS);
  }

  /**
   * Registers the service worker. screen.js writes the texts of the banner.
   * @param {object} elements { banner, button }
   */
  function setupUpdates({ banner, button }) {
    if (window.location.protocol === 'file:' || !('serviceWorker' in navigator)) {
      return;
    }
    // False at the first visit: the first worker that takes over is no new version.
    const hadController = navigator.serviceWorker.controller !== null;
    let waitingWorker = null;
    let reloadWanted = false;

    // Shows the banner for a waiting version.
    function offer(worker) {
      waitingWorker = worker;
      banner.hidden = false;
    }

    button.addEventListener('click', () => {
      reloadWanted = true;
      if (waitingWorker && waitingWorker.state === 'installed') {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadWanted) {
        window.location.reload();
      } else if (hadController) {
        // Another window switched to the new version.
        banner.hidden = false;
      }
    });
    navigator.serviceWorker
      .register('service-worker.js')
      .then((registration) => watchRegistration(registration, offer))
      // Blocked, e.g. by the browser settings: the calculator works online.
      .catch(() => {});
  }

  ui.setupUpdates = setupUpdates;
})();
