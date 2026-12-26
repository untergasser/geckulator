/*
 * Geckulator - ui: the button "Install"
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: offers to install the app. Chrome and Edge report when this is possible
 * (beforeinstallprompt); other browsers get a short help. Opened as a local file,
 * installing is not possible, and the help names the web address.
 * Not here: no service worker (updates.js).
 */
(function () {
  'use strict';

  const ui = globalThis.Geckulator.ui;

  function isStandalone() {
    // "navigator.standalone" is used by iPhone and iPad.
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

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

  function showHelp(button, panel, openPanel) {
    button.hidden = false;
    button.addEventListener('click', () => openPanel(panel));
  }

  // Chrome and Edge: the event often comes only after about 30 seconds of use.
  function waitForPrompt(button) {
    let promptEvent = null;
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      promptEvent = event;
      button.hidden = false;
    });
    button.addEventListener('click', () => {
      if (promptEvent !== null) {
        // The browser allows each event only once.
        promptEvent.prompt();
        promptEvent = null;
        button.hidden = true;
      }
    });
    window.addEventListener('appinstalled', () => {
      button.hidden = true;
    });
  }

  /**
   * Sets up the button "Install". screen.js writes its text.
   * @param {object} options
   * @param {Element} options.button the button, hidden at first
   * @param {function(string)} options.openPanel opens a panel with a help
   */
  function setupInstall({ button, openPanel }) {
    ui.keepFocus(button);
    const isFile = window.location.protocol === 'file:';
    if (!isFile) {
      addManifest();
    }
    if (isStandalone()) {
      return;
    }
    if (isFile) {
      showHelp(button, 'installFile', openPanel);
    } else if ('onbeforeinstallprompt' in window) {
      waitForPrompt(button);
    } else if (isApple()) {
      showHelp(button, 'installApple', openPanel);
    } else {
      showHelp(button, 'installOther', openPanel);
    }
  }

  ui.setupInstall = setupInstall;
})();
