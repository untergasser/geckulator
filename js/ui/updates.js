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
  // The timer asks more often whether a check is due: with one number for both, a tick that
  // comes a millisecond early would leave the check out for a whole day.
  const ASK_EVERY_MILLISECONDS = 60 * 60 * 1000;

  // Offers a waiting version of this registration and every one that it finds later.
  function offerNewVersions(registration, offer) {
    // A worker only waits while an older one of the same registration is active.
    if (registration.waiting) {
      offer(registration.waiting);
    }
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker.addEventListener('statechange', () => {
        // "installed" beside an active worker means: a new version is waiting. The first
        // worker of a registration has none beside it.
        if (worker.state === 'installed' && registration.active) {
          offer(worker);
        }
      });
    });
  }

  // Offers new versions. An app that stays open looks for one when it comes back to the
  // front or by the timer, but at most once a day.
  function watchRegistration(first, offer) {
    let registration = first;
    offerNewVersions(registration, offer);
    // The browser has looked itself when the app was opened.
    let lastCheck = Date.now();
    function checkIfDue() {
      if (Date.now() - lastCheck < CHECK_EVERY_MILLISECONDS) {
        return;
      }
      lastCheck = Date.now();
      // A failed check (e.g. offline) is no problem, the next one will try again.
      if (registration.installing || registration.waiting || registration.active) {
        registration.update().catch(() => {});
        return;
      }
      // The first installation failed and the browser has forgotten the registration: it is
      // made again, and from now on the new one is watched.
      navigator.serviceWorker
        .register('service-worker.js')
        .then((fresh) => {
          registration = fresh;
          offerNewVersions(fresh, offer);
        })
        .catch(() => {});
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkIfDue();
      }
    });
    setInterval(checkIfDue, ASK_EVERY_MILLISECONDS);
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
    // The worker of this app. A worker of another app on the same server, whose scope lies
    // above this folder, may control the page until the own one takes over: it does not count.
    const ownScript = new URL('service-worker.js', window.location.href).href;
    function isOwn(worker) {
      return worker !== null && worker.scriptURL === ownScript;
    }
    // False at the first visit: the first own worker that takes over is no new version.
    let hadController = isOwn(navigator.serviceWorker.controller);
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
      hadController = isOwn(navigator.serviceWorker.controller);
    });
    navigator.serviceWorker
      .register('service-worker.js')
      .then((registration) => watchRegistration(registration, offer))
      // Blocked, e.g. by the browser settings: the calculator works online.
      .catch(() => {});
  }

  ui.setupUpdates = setupUpdates;
})();
