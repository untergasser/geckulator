/*
 * Geckulator - state: keeping data in localStorage
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: loads, saves and deletes Ans, variables, memory, history, settings, the formulas
 * of the user and the constants used last. If the storage is blocked or its content is
 * broken, the defaults are used.
 * Not here: no calculation, no page.
 */
(function () {
  'use strict';

  const state = globalThis.Geckulator.state;

  const STORAGE_KEY = 'geckulator';
  const MAX_HISTORY = 50;
  // A unit longer than e.g. "const:Rearth" is broken data.
  const LONGEST_UNIT = 12;
  // The constants used last fill two rows of the choice, beside the ✕ key.
  const MAX_RECENT_CONSTANTS = 11;
  const MAX_OWN_FORMULAS = 30;

  // An exact fraction as core/fractions.js writes it, e.g. "-1/3" or "12", with at most the
  // 100 digits of MAX_DIGITS there.
  const EXACT_PATTERN = /^-?\d{1,100}(\/[1-9]\d{0,99})?$/;

  // Allowed values of each setting. The first one is the default.
  const SETTINGS = {
    angleMode: ['DEG', 'RAD', 'GON'],
    numberFormat: ['normal', 'sci', 'eng', 'hex'],
    complexFormat: ['rect', 'polar'],
    // Places behind the comma that the display rounds to; "auto" shows all digits.
    decimals: ['auto', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    // "auto" follows the language of the browser.
    language: ['auto', 'de', 'en', 'es', 'fr', 'zh'],
  };

  // Exact like a typed 0, so that adding a fraction keeps the fraction.
  function zero() {
    return { re: 0, im: 0, exact: '0' };
  }

  // The stored data can be anything, e.g. edited by hand: every field is checked.
  function isValue(value) {
    if (typeof value !== 'object' || value === null) {
      return false;
    }
    return Number.isFinite(value.re) && Number.isFinite(value.im);
  }

  // True if the two whole numbers have no common divisor but 1.
  function isReduced(numerator, denominator) {
    let larger = numerator;
    let smaller = denominator;
    while (smaller !== 0n) {
      const rest = larger % smaller;
      larger = smaller;
      smaller = rest;
    }
    return larger === 1n || larger === -1n;
  }

  // True if "exact" is a fraction as the core writes it: in lowest terms, a whole number without
  // a bar.
  function isFraction(exact) {
    if (typeof exact !== 'string' || !EXACT_PATTERN.test(exact)) {
      return false;
    }
    const [numerator, denominator] = exact.split('/');
    if (denominator === undefined) {
      return true;
    }
    return denominator !== '1' && isReduced(BigInt(numerator), BigInt(denominator));
  }

  // True if the fraction of a value is the same number as its decimal value, apart from the
  // rounding. Only real numbers have a fraction.
  function matchesFraction(value) {
    const [numerator, denominator = '1'] = value.exact.split('/');
    const decimal = Number(numerator) / Number(denominator);
    const rounding = 4 * Number.EPSILON * Math.abs(decimal);
    return value.im === 0 && Math.abs(decimal - value.re) <= rounding;
  }

  /**
   * @param {object} value { re, im }, with "exact" and the marks of its form ("fraction",
   *   "mixed", "sexagesimal") if it has them
   * @returns {object} a copy without anything else and without an invalid fraction
   */
  function copyValue(value) {
    const copy = { re: value.re, im: value.im };
    if (isFraction(value.exact) && matchesFraction(value)) {
      copy.exact = value.exact;
      if (value.fraction === true) {
        copy.fraction = true;
        // Only a fraction can be a mixed number.
        if (value.mixed === true) {
          copy.mixed = true;
        }
      }
    }
    if (value.sexagesimal === true) {
      copy.sexagesimal = true;
    }
    return copy;
  }

  function isUnit(unit) {
    return typeof unit === 'string' && unit.length > 0 && unit.length <= LONGEST_UNIT;
  }

  // An object with the units of an input line, as a history entry or a formula has it.
  function hasUnits(entry) {
    if (typeof entry !== 'object' || entry === null || !Array.isArray(entry.units)) {
      return false;
    }
    return entry.units.length <= state.MAX_UNITS && entry.units.every(isUnit);
  }

  function isHistoryEntry(entry) {
    return hasUnits(entry) && isValue(entry.value);
  }

  /**
   * @param {object} entry of the history: { units, value }, the angle mode it was
   *   calculated with (entries of older versions have none), and what Ans was if the units
   *   use it
   * @returns {object} a copy without anything else
   */
  function copyEntry(entry) {
    const copy = { units: [...entry.units], value: copyValue(entry.value) };
    if (SETTINGS.angleMode.includes(entry.angleMode)) {
      copy.angleMode = entry.angleMode;
    }
    if (isValue(entry.ans)) {
      copy.ans = copyValue(entry.ans);
    }
    return copy;
  }

  // Unknown or missing settings get their default.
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

  // Only the known names, and only valid values.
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
    const recent = [];
    if (!Array.isArray(raw)) {
      return recent;
    }
    for (const id of raw) {
      if (recent.length === MAX_RECENT_CONSTANTS) {
        break;
      }
      if (constantIds.includes(id) && !recent.includes(id)) {
        recent.push(id);
      }
    }
    return recent;
  }

  // The formulas of the user: only their units, and not too many.
  function cleanFormulas(raw) {
    if (!Array.isArray(raw)) {
      return [];
    }
    const formulas = raw.filter((entry) => hasUnits(entry) && entry.units.length > 0);
    return formulas.slice(0, MAX_OWN_FORMULAS).map((entry) => ({ units: [...entry.units] }));
  }

  /**
   * @returns {object} the settings at the first start
   */
  function defaultSettings() {
    return cleanSettings(null);
  }

  // Version 1.0.0 stored the 0 of an unused Ans or memory without its fraction. It is the
  // exact 0 of the start, so that adding a fraction keeps the fraction.
  function withExactZero(value) {
    if (value.re === 0 && value.im === 0 && value.exact === undefined) {
      return zero();
    }
    return value;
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
      formulas: cleanFormulas(raw.formulas),
    };
    if (isValue(raw.ans)) {
      data.ans = withExactZero(copyValue(raw.ans));
    }
    if (isValue(raw.memory)) {
      data.memory = withExactZero(copyValue(raw.memory));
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
   * @returns {object} { ans, memory, variables, history, settings, recentConstants,
   *   formulas }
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
   * @param {object} data as loadData gives it
   */
  function saveData(storage, data) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Full or blocked storage: the calculator goes on without saving.
    }
  }

  /**
   * Deletes everything that was saved. Only the entry of Geckulator: other apps on the
   * same web address keep theirs.
   * @param {object|null} storage e.g. localStorage
   */
  function clearData(storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch (error) {
      // No usable storage: nothing is saved anyway.
    }
  }

  state.STORAGE_KEY = STORAGE_KEY;
  state.MAX_HISTORY = MAX_HISTORY;
  state.MAX_RECENT_CONSTANTS = MAX_RECENT_CONSTANTS;
  state.MAX_OWN_FORMULAS = MAX_OWN_FORMULAS;
  state.SETTINGS = SETTINGS;
  state.zero = zero;
  state.copyValue = copyValue;
  state.copyEntry = copyEntry;
  state.browserStorage = browserStorage;
  state.loadData = loadData;
  state.saveData = saveData;
  state.clearData = clearData;
  state.defaultSettings = defaultSettings;
})();
