/*
 * Geckulator - ui: offline use and new versions
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: registers the service worker (service-worker.js) and offers to reload
 * when a new version is ready. The browser looks for a new version whenever the app is
 * opened; an app that stays open looks at most once a day. On file:// and inside the Android
 * app there is no service worker.
 * Not here: caching itself (service-worker.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // An app that stays open looks for a new version at most once in this time. The privacy
  // policy (legal/privacy.html) names it.
  const CHECK_EVERY_MILLISECONDS = 24 * 60 * 60 * 1000;

  // A failed check (e.g. offline) is no problem, the next one will try again. If the first
  // installation failed, the browser has forgotten the registration, so it is made again.
  function checkForUpdate(registration) {
    if (registration.installing || registration.waiting || registration.active) {
      registration.update().catch(() => {});
    } else {
      navigator.serviceWorker.register('service-worker.js').catch(() => {});
    }
  }

  // Offers a waiting version. An app that stays open looks for a new one when it comes back
  // to the front or by the timer, but at most once a day.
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
    // The browser has looked itself when the app was opened.
    let lastCheck = Date.now();
    function checkIfDue() {
      if (Date.now() - lastCheck >= CHECK_EVERY_MILLISECONDS) {
        lastCheck = Date.now();
        checkForUpdate(registration);
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkIfDue();
      }
    });
    setInterval(checkIfDue, CHECK_EVERY_MILLISECONDS);
  }

  // False if the browser has none or, in a sandboxed frame, does not even allow the question.
  function hasServiceWorker() {
    try {
      return Boolean(navigator.serviceWorker);
    } catch {
      return false;
    }
  }

  /**
   * Registers the service worker. screen.js writes the texts of the banner.
   * @param {object} elements { banner, button, closeButton }
   */
  function setupUpdates({ banner, button, closeButton }) {
    // The Android app carries all files itself and gets new versions as a whole.
    if (window.location.protocol === 'file:' || ui.isAndroidApp() || !hasServiceWorker()) {
      return;
    }
    // The banner covers the input: it can wait until the next start.
    closeButton.addEventListener('click', () => {
      banner.hidden = true;
    });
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
