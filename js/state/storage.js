/*
 * Geckulator - state: keeping data in localStorage
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: loads and saves Ans, variables, memory, history, settings and the constants
 * used last. If the storage is blocked or its content is broken, the defaults are used.
 * Not here: no calculation, no page.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;

  const STORAGE_KEY = 'geckulator';
  const MAX_HISTORY = 50;
  const LONGEST_UNIT = 12;
  // The constants used last fill two rows of the choice, beside the ✕ key.
  const MAX_RECENT_CONSTANTS = 11;

  // Allowed values of each setting. The first one is the default.
  const SETTINGS = {
    angleMode: ['DEG', 'RAD'],
    numberFormat: ['normal', 'sci', 'eng'],
    complexFormat: ['rect', 'polar'],
    // "auto" follows the language of the browser.
    language: ['auto', 'de', 'en', 'es', 'fr', 'zh'],
  };

  function zero() {
    return { re: 0, im: 0 };
  }

  function isValue(value) {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    return Number.isFinite(value.re) && Number.isFinite(value.im);
  }

  function copyValue(value) {
    return { re: value.re, im: value.im };
  }

  function isUnit(unit) {
    return typeof unit === 'string' && unit.length > 0 && unit.length <= LONGEST_UNIT;
  }

  function isHistoryEntry(entry) {
    if (typeof entry !== 'object' || entry === null || !Array.isArray(entry.units)) {
      return false;
    }
    if (entry.units.length > state.MAX_UNITS || !entry.units.every(isUnit)) {
      return false;
    }
    return isValue(entry.value);
  }

  function copyEntry(entry) {
    return { units: [...entry.units], value: copyValue(entry.value) };
  }

  function cleanSettings(raw) {
    const settings = {};
    for (const [name, allowed] of Object.entries(SETTINGS)) {
      settings[name] = allowed[0];
      if (raw && allowed.includes(raw[name])) {
        settings[name] = raw[name];
      }
    }
    return settings;
  }

  function cleanVariables(raw, variableNames) {
    const variables = {};
    for (const name of variableNames) {
      if (raw && isValue(raw[name])) {
        variables[name] = copyValue(raw[name]);
      }
    }
    return variables;
  }

  // Known ids only, each once.
  function cleanRecent(raw, constantIds) {
    let recent = [];
    if (Array.isArray(raw)) {
      recent = raw.filter((id, index) => constantIds.includes(id) && raw.indexOf(id) === index);
    }
    return recent.slice(0, MAX_RECENT_CONSTANTS);
  }

  // Takes what is valid from the stored data and fills the rest with defaults.
  function cleanData(raw, variableNames, constantIds) {
    const data = {
      ans: zero(),
      memory: zero(),
      variables: cleanVariables(raw.variables, variableNames),
      history: [],
      settings: cleanSettings(raw.settings),
      recentConstants: cleanRecent(raw.recentConstants, constantIds),
    };
    if (isValue(raw.ans)) {
      data.ans = copyValue(raw.ans);
    }
    if (isValue(raw.memory)) {
      data.memory = copyValue(raw.memory);
    }
    if (Array.isArray(raw.history)) {
      const entries = raw.history.filter(isHistoryEntry);
      data.history = entries.slice(0, MAX_HISTORY).map(copyEntry);
    }
    return data;
  }

  /**
   * The storage of the browser, or null if it is blocked.
   * @returns {object|null} localStorage
   */
  function browserStorage() {
    try {
      return globalThis.localStorage || null;
    } catch (error) {
      // Some browsers throw if cookies and site data are blocked.
      return null;
    }
  }

  /**
   * Loads the stored data.
   * @param {object|null} storage e.g. localStorage
   * @param {string[]} variableNames names of the variables
   * @param {string[]} [constantIds] ids of the constants
   * @returns {object} { ans, memory, variables, history, settings, recentConstants }
   */
  function loadData(storage, variableNames, constantIds = []) {
    let raw = {};
    try {
      raw = JSON.parse(storage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      // No storage, or broken content: start with the defaults.
      raw = {};
    }
    return cleanData(raw, variableNames, constantIds);
  }

  /**
   * Saves the data. Without a usable storage nothing happens.
   * @param {object|null} storage e.g. localStorage
   * @param {object} data { ans, memory, variables, history, settings, recentConstants }
   */
  function saveData(storage, data) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Full or blocked storage: the calculator goes on without saving.
    }
  }

  state.STORAGE_KEY = STORAGE_KEY;
  state.MAX_HISTORY = MAX_HISTORY;
  state.MAX_RECENT_CONSTANTS = MAX_RECENT_CONSTANTS;
  state.SETTINGS = SETTINGS;
  state.browserStorage = browserStorage;
  state.loadData = loadData;
  state.saveData = saveData;
})();
