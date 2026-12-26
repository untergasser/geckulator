/*
 * Geckulator - ui: installing the app
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: knows how the app can be installed here. Chrome and Edge report when they can
 * do it (beforeinstallprompt); other browsers get a short help. Opened as a local
 * file, installing is not possible, and the help names the web address.
 * Not here: the texts and buttons (guide.js), no service worker (updates.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  // True if the installed app runs in its own window.
  function isStandalone() {
    // "navigator.standalone" is used by iPhone and iPad.
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

  // iPhone and iPad install only with "Share".
  function isApple() {
    const { userAgent, platform, maxTouchPoints } = window.navigator;
    // Newer iPads say that they are a Mac, but they have a touch screen.
    return /iPad|iPhone|iPod/.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1);
  }

  // Added by script: on file:// the browser reports an error for a manifest.
  function addManifest() {
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'manifest.webmanifest';
    document.head.append(link);
  }

  /**
   * Watches whether the app can be installed.
   * @param {object} options
   * @param {function()} options.onChange called when this changes
   * @returns {{kind: function(): string, install: function()}} kind is "installed",
   *   "file", "prompt" (install() asks the browser), "apple" or "other"
   */
  function createInstaller({ onChange }) {
    const isFile = window.location.protocol === 'file:';
    let promptEvent = null;
    let installed = isStandalone();

    // Asks the browser to install the app.
    function install() {
      if (promptEvent !== null) {
        // The browser allows each event only once.
        promptEvent.prompt();
        promptEvent = null;
        onChange();
      }
    }

    function kind() {
      if (installed) {
        return 'installed';
      }
      if (isFile) {
        return 'file';
      }
      if (promptEvent !== null) {
        return 'prompt';
      }
      if (isApple()) {
        return 'apple';
      }
      return 'other';
    }

    if (!isFile) {
      addManifest();
    }
    // Chrome and Edge: the event often comes only after about 30 seconds of use.
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      promptEvent = event;
      onChange();
    });
    window.addEventListener('appinstalled', () => {
      installed = true;
      onChange();
    });

    return { kind, install };
  }

  ui.createInstaller = createInstaller;
})();
