/*
 * Geckulator - browser tests in a real Chromium (Chrome)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: starting over file:// and http, every key, calculations with the keys and
 * the computer keyboard, what the input line only draws, fractions and mixed numbers, degrees
 * with minutes and seconds, the angle modes, formulas with their explanations and HEX,
 * resetting, screen sizes in light and dark, offline use, new versions, the legal pages,
 * installing and a broken storage.
 * Run with:   npm install   and then   node tests/browser/run.js
 * Settings:   SCREENSHOTS=folder (default test-results/),
 *             BROWSER_CHANNEL=chromium for the browser of Playwright
 * Not here: core and state are tested without a browser (node --test).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { startServer } = require('./server.js');

const ROOT = path.join(__dirname, '..', '..');
const FILE_URL = pathToFileURL(path.join(ROOT, 'index.html')).href;
const SCREENSHOTS = process.env.SCREENSHOTS || path.join(ROOT, 'test-results');
const PHONE = { width: 360, height: 640 };
const CHANNEL = process.env.BROWSER_CHANNEL || 'chrome';
// The app takes the language of the browser; these tests expect German texts.
const LOCALE = 'de-DE';
const SIZES = {
  phone: PHONE,
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
};
// How far the mouse drags the middle field to show each of its other pages.
const SWIPES = { left: [80, 0], right: [-80, 0], memory: [0, 60], complex: [0, -60] };

let browser = null;
let server = null;

test.before(async () => {
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  browser = await chromium.launch({ channel: CHANNEL });
  server = await startServer(ROOT);
});

test.after(async () => {
  await browser.close();
  await server.close();
});

// --- Helpers ---

// Opens a page in a fresh profile and collects errors, warnings and requests.
async function open(url, { initScript, ...options } = {}) {
  const context = await browser.newContext({ viewport: PHONE, locale: LOCALE, ...options });
  if (initScript) {
    await context.addInitScript(initScript);
  }
  const page = await context.newPage();
  const problems = [];
  const requests = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text());
    }
  });
  page.on('pageerror', (error) => problems.push(error.message));
  context.on('request', (request) => requests.push(request.url()));
  await page.goto(url);
  return { context, page, problems, requests };
}

const text = (page, selector) => page.$eval(selector, (element) => element.textContent);
const input = (page) => text(page, '#input');
const result = (page) => text(page, '#result');
const angleMode = (page) => text(page, '[data-key="angle"]');
const numberFormat = (page) => text(page, '[data-key="format"]');
const isHidden = (page, selector) => page.$eval(selector, (element) => element.hidden);

// Where every key is: "top", "numbers" or a page of the middle field. A key on
// several pages counts for the first of them, the start page if it is there.
function placesOfKeys(page) {
  return page.evaluate(() => {
    const { top, pages, numbers } = globalThis.Geckulator.ui.keys;
    const places = {};
    for (const [place, keys] of [['top', top], ['numbers', numbers], ...Object.entries(pages)]) {
      for (const key of keys) {
        places[key.id] = places[key.id] || place;
      }
    }
    return places;
  });
}

// Drags the middle field with the mouse and waits until the page has slid in.
async function swipe(page, [dx, dy]) {
  const box = await page.locator('#keys-page').boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
  await page.locator('#keys-page').evaluate((field) =>
    Promise.all(field.getAnimations().map((animation) => animation.finished)),
  );
}

const pageName = (page) => page.getAttribute('#keys-page', 'data-page');

// Presses keys by their id; drags the middle field to their page first.
async function press(page, ...ids) {
  const places = await placesOfKeys(page);
  for (const id of ids) {
    const place = places[id];
    const shown = await pageName(page);
    const isOnPage = place === 'start' || SWIPES[place] !== undefined;
    if (isOnPage && shown !== place && shown !== 'start') {
      // Another page stayed after its key, e.g. after "°′″": drag it back first.
      const [dx, dy] = SWIPES[shown];
      await swipe(page, [-dx, -dy]);
    }
    if (SWIPES[place] && (await pageName(page)) !== place) {
      await swipe(page, SWIPES[place]);
    }
    await page.click(`[data-key="${id}"]`);
  }
}

// Opens the guide at a tab, e.g. "tabSettings".
async function openGuide(page, tab) {
  await press(page, 'guide');
  await page.click(`[data-help="${tab}"]`);
}

const digits = (number) => [...String(number)].map((digit) => `digit${digit}`);

// AC, the keys and "="; gives the result line.
async function calculate(page, ...ids) {
  await press(page, 'clear', ...ids, 'equals');
  return result(page);
}

// A key press that Playwright cannot type, e.g. "²" or a dead key.
function keydown(page, key, code = '') {
  return page.evaluate(
    ({ key, code }) => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true }));
    },
    { key, code },
  );
}

// The same with the computer keyboard.
async function typeAndEnter(page, expression) {
  await page.keyboard.press('Escape');
  await page.keyboard.type(expression);
  await page.keyboard.press('Enter');
  return result(page);
}

async function waitForServiceWorker(page) {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

// --- Start ---

test('starts over file:// without errors', async () => {
  const { context, page, problems, requests } = await open(FILE_URL);
  await press(page, 'digit7', 'multiply', 'digit8', 'equals');
  assert.equal(await result(page), '56');
  const workers = await page.evaluate(async () => {
    if (!navigator.serviceWorker) {
      return 0;
    }
    try {
      return (await navigator.serviceWorker.getRegistrations()).length;
    } catch (error) {
      return 0;
    }
  });
  assert.equal(workers, 0, 'no service worker on file://');
  await openGuide(page, 'tabInstall');
  assert.match(await text(page, '#guide .view-content'), /nicht installieren/);
  const link = await page.getAttribute('#guide .view-content a', 'href');
  assert.equal(link, 'https://www.geckulator.com/');
  await page.screenshot({ path: `${SCREENSHOTS}/install-file.png` });
  assert.deepEqual(problems, []);
  assert.deepEqual(requests.filter((url) => !url.startsWith('file:')), []);
  await context.close();
});

test('starts over http://localhost in a subfolder without errors', async () => {
  const { context, page, problems, requests } = await open(server.url);
  await waitForServiceWorker(page);
  assert.equal(await calculate(page, 'digit2', 'add', 'digit3'), '5');
  assert.deepEqual(problems, []);
  assert.deepEqual(requests.filter((url) => !url.startsWith(server.url)), []);
  await context.close();
});

test('Chrome finds nothing that prevents installing', async () => {
  // Private windows cannot install apps, so this test needs a real profile.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'geckulator-profile-'));
  const context = await chromium.launchPersistentContext(profile, {
    channel: CHANNEL,
    locale: LOCALE,
  });
  const page = await context.newPage();
  await page.goto(server.url);
  await waitForServiceWorker(page);
  // The checks of the developer tools of Chrome.
  const devTools = await context.newCDPSession(page);
  const manifest = await devTools.send('Page.getAppManifest');
  assert.equal(manifest.url, `${server.url}manifest.webmanifest`);
  assert.deepEqual(manifest.errors, []);
  const { installabilityErrors } = await devTools.send('Page.getInstallabilityErrors');
  await context.close();
  fs.rmSync(profile, { recursive: true, force: true });
  assert.deepEqual(installabilityErrors, []);
});

// --- Every key ---

// [keys, input line, result after "="]
const KEY_CHECKS = [
  ...Array.from({ length: 10 }, (unused, n) => [[`digit${n}`], `${n}`, `${n}`]),
  [['digit8', 'add', 'digit2'], '8+2', '10'],
  [['digit8', 'subtract', 'digit2'], '8−2', '6'],
  [['digit8', 'multiply', 'digit2'], '8×2', '16'],
  [['digit8', 'divide', 'digit2'], '8÷2', '4'],
  [['open', 'digit1', 'add', 'digit2', 'close', 'multiply', 'digit3'], '(1+2)×3', '9'],
  [['digit2', 'comma', 'digit5'], '2,5', '2,5'],
  [['digit2', 'exponent', 'digit3'], '2×10^3', '2000'],
  [['digit5', 'sign'], '−5', '-5'],
  // The power takes the value before it as x and asks for a; "Enter", the key of "=",
  // takes it.
  [['digit1', 'digit0', 'power', 'digit2', 'equals'], '2^10', '1024'],
  [['digit9', 'sqrt'], '√(9)', '3'],
  [['digit5', 'square'], '5²', '25'],
  [['digit5', 'digit0', 'percent'], '50%', '0,5'],
  [[...digits(30), 'sin'], 'sin(30)', '0,5'],
  [[...digits(60), 'cos'], 'cos(60)', '0,5'],
  [[...digits(45), 'tan'], 'tan(45)', '1'],
  [['e', 'ln'], 'ln(e)', '1'],
  [[...digits(1000), 'log'], 'log(1000)', '3'],
  [['digit9', 'delete'], '', ''],
  [['digit9', 'clear'], '', ''],
  [['digit0', 'comma', 'digit5', 'arcsin'], 'arcsin(0,5)', '30'],
  [['digit0', 'comma', 'digit5', 'arccos'], 'arccos(0,5)', '60'],
  [['digit1', 'arctan'], 'arctan(1)', '45'],
  [['digit1', 'exp'], 'e^(1)', '2,71828182846'],
  [['digit2', 'exp10'], '10^(2)', '100'],
  [['digit3', 'exp2'], '2^(3)', '8'],
  [['digit8', 'log2'], '₂log(8)', '3'],
  // The value typed for a stands in the place of the small "a": ₂log8.
  [['digit8', 'logBase', 'digit2', 'equals'], '2log8', '3'],
  [['digit4', 'reciprocal'], '4⁻¹', '0,25'],
  [['digit2', 'cube'], '2³', '8'],
  [['digit8', 'cbrt'], '₃√(8)', '2'],
  [['digit8', 'root', 'digit3', 'equals'], '3√8', '2'],
  [['digit5', 'factorial'], '5!', '120'],
  // The German words for the greatest common divisor and the least common multiple.
  [['digit1', 'digit2', 'gcd', 'digit1', 'digit8'], '12ggT18', '6'],
  [['digit4', 'lcm', 'digit6'], '4kgV6', '12'],
  [['digit2', 'comma', 'digit7', 'int'], 'Int(2,7)', '2'],
  [['digit7', 'remainder', 'digit3'], '7mod3', '1'],
  [['digit1', 'divide', 'digit3', 'round', 'digit2'], '1÷3rnd2', '0,33'],
  [['digit3', 'digit0', 'angleUnit', 'sin'], 'sin(30deg)', '0,5'],
  [['digit5', 'combinations', 'digit2'], '5nCr2', '10'],
  [['digit5', 'permutations', 'digit2'], '5nPr2', '20'],
  [['digit1', 'fraction', 'digit3'], '1⁄3', '1⁄3'],
  [['digit1', 'fraction', 'digit3', 'decimal'], '1⁄3', '0,333333333333'],
  [['digit2', 'sexagesimal', 'digit3', 'digit0', 'sexagesimal'], '2°30′', '2°30′0″'],
  [['i', 'multiply', 'i'], 'i×i', '-1'],
  [['digit5', 'polar', 'digit9', 'digit0'], '5∠90', '5i'],
  [['digit3', 'add', 'digit4', 'i', 'abs'], 'abs(3+4i)', '5'],
  [['i', 'arg'], 'arg(i)', '90'],
  [['i', 'conj'], 'konj(i)', '-i'],
  [['pi'], 'π', '3,14159265359'],
  [['e'], 'e', '2,71828182846'],
  [['digit3', 'add', 'digit4', 'i', 're'], 'Re(3+4i)', '3'],
  [['digit3', 'add', 'digit4', 'i', 'im'], 'Im(3+4i)', '4'],
  // The input line shows the value of Ans.
  [['digit6', 'equals', 'ans'], '6', '6'],
  [['variableA'], 'A', 'Leere Variable: A'],
  [['variableB'], 'B', 'Leere Variable: B'],
  [['variableC'], 'C', 'Leere Variable: C'],
  [['variableD'], 'D', 'Leere Variable: D'],
  [['variableX'], 'X', 'Leere Variable: X'],
  [['variableY'], 'Y', 'Leere Variable: Y'],
  [['digit1', 'sinh'], 'sinh(1)', '1,17520119364'],
  [['digit0', 'cosh'], 'cosh(0)', '1'],
  [['digit0', 'tanh'], 'tanh(0)', '0'],
  [['digit0', 'arsinh'], 'arsinh(0)', '0'],
  [['digit1', 'arcosh'], 'arcosh(1)', '0'],
  [['digit0', 'artanh'], 'artanh(0)', '0'],
];

// Keys without input, checked one by one below.
const SPECIAL_KEYS = [
  'history', 'guide', 'angle', 'format', 'memoryRecall', 'memoryStore', 'memoryAdd',
  'memorySubtract', 'memoryClear', 'complexFormat', 'store', 'clearVariables', 'equals',
  'constants', 'formulas', 'hexA', 'hexB', 'hexC', 'hexD', 'hexE', 'hexF',
  // In their own test below.
  'random', 'factors', 'engLeft', 'engRight',
];

test('every key has its effect', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const all = Object.keys(await placesOfKeys(page));
  const checked = new Set([...KEY_CHECKS.flatMap(([ids]) => ids), ...SPECIAL_KEYS]);
  assert.deepEqual(all.filter((id) => !checked.has(id)), [], 'every key is checked');

  for (const [ids, expectedInput, expectedResult] of KEY_CHECKS) {
    await press(page, 'clear', ...ids);
    assert.equal(await input(page), expectedInput, `input after ${ids.join(' ')}`);
    await press(page, 'equals');
    assert.equal(await result(page), expectedResult, `result after ${ids.join(' ')}`);
  }
  await context.close();
  assert.deepEqual(problems, []);
});

test('views, modes, memory and variables', async () => {
  const { context, page, problems } = await open(FILE_URL);

  await press(page, 'guide');
  assert.equal(await isHidden(page, '#guide'), false);
  assert.equal(await isHidden(page, '#keypad'), true);
  await page.click('#guide .view-close');
  assert.equal(await isHidden(page, '#keypad'), false);
  await press(page, 'history');
  assert.equal(await isHidden(page, '#history'), false);
  await page.keyboard.press('Escape');
  assert.equal(await isHidden(page, '#history'), true);
  await press(page, 'formulas');
  assert.equal(await isHidden(page, '#formulas'), false);
  await page.click('#formulas .view-close');
  assert.equal(await isHidden(page, '#keypad'), false);

  assert.equal(await angleMode(page), 'DEG');
  await press(page, 'angle');
  assert.equal(await angleMode(page), 'RAD');
  assert.equal(await calculate(page, 'pi', 'sin'), '0');
  await press(page, 'angle');
  assert.equal(await angleMode(page), 'GON');
  assert.equal(await calculate(page, ...digits(100), 'sin'), '1');
  await press(page, 'angle');
  assert.equal(await angleMode(page), 'DEG');

  assert.equal(await calculate(page, ...digits(1234)), '1234');
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'SCI');
  assert.equal(await result(page), '1,234×10^3');
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'ENG');
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'HEX');
  const hexKeys = ['hexA', 'hexB', 'hexC', 'hexD', 'hexE', 'hexF'];
  assert.equal(await calculate(page, ...hexKeys), '0xABCDEF');
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'NORM');

  await press(page, 'complexFormat');
  assert.equal(await text(page, '[data-key="complexFormat"]'), 'r∠φ');
  assert.equal(await calculate(page, 'i'), '1∠90');
  await press(page, 'complexFormat');
  assert.equal(await result(page), 'i');

  await press(page, 'clear', 'digit5', 'memoryStore');
  assert.equal(await text(page, '#indicator-memory'), 'M');
  await press(page, 'clear', 'digit3', 'memoryAdd');
  assert.equal(await calculate(page, 'memoryRecall'), '8');
  await press(page, 'clear', 'digit2', 'memorySubtract');
  assert.equal(await calculate(page, 'memoryRecall'), '6');
  await press(page, 'memoryClear');
  assert.equal(await text(page, '#indicator-memory'), '');
  assert.equal(await calculate(page, 'memoryRecall'), '0');

  await press(page, 'clear', 'constants');
  await page.click('.constants-list [data-constant="c"]');
  assert.equal(await input(page), 'c');
  await press(page, 'equals');
  assert.equal(await result(page), '299792458');

  await press(page, 'clear', 'digit7', 'multiply', 'digit6', 'store');
  assert.equal(await page.getAttribute('[data-key="store"]', 'aria-pressed'), 'true');
  await press(page, 'variableA');
  assert.equal(await result(page), '42');
  assert.equal(await pageName(page), 'start');
  assert.equal(await calculate(page, 'variableA', 'add', 'digit1'), '43');
  await swipe(page, SWIPES.memory);
  assert.match(await text(page, '[data-key="variableA"]'), /A42/);
  await page.screenshot({ path: `${SCREENSHOTS}/variables.png` });
  await press(page, 'clearVariables');
  assert.equal(await calculate(page, 'variableA'), 'Leere Variable: A');
  await context.close();
  assert.deepEqual(problems, []);
});

test('history: tap to reuse, delete one or all', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await calculate(page, 'digit1', 'add', 'digit1');
  await calculate(page, 'digit2', 'multiply', 'digit3');
  await press(page, 'history');
  assert.equal(await page.locator('.entry').count(), 2);
  await page.screenshot({ path: `${SCREENSHOTS}/history.png` });
  await page.locator('.entry-main').nth(1).click();
  assert.equal(await input(page), '1+1');
  await press(page, 'history');
  await page.locator('.entry-remove').first().click();
  assert.equal(await page.locator('.entry').count(), 1);
  await page.click('#history .view-button');
  assert.match(await text(page, '#history'), /Noch nichts berechnet/);
  await context.close();
  assert.deepEqual(problems, []);
});

test('the settings tab changes the modes', async () => {
  const { context, page } = await open(FILE_URL);
  await openGuide(page, 'tabSettings');
  await page.click('.choice[data-value="RAD"]');
  assert.equal(await page.getAttribute('.choice[data-value="RAD"]', 'aria-pressed'), 'true');
  assert.equal(await angleMode(page), 'RAD');
  await page.click('.choice[data-value="GON"]');
  assert.equal(await page.getAttribute('.choice[data-value="RAD"]', 'aria-pressed'), 'false');
  assert.equal(await angleMode(page), 'GON');
  await page.screenshot({ path: `${SCREENSHOTS}/settings.png` });
  await context.close();
});

test('the settings tab resets the settings or, after asking, everything', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('geckulator')));
  await page.evaluate(() => localStorage.setItem('other-app', 'kept'));
  await calculate(page, 'digit1', 'add', 'digit1');
  await press(page, 'store', 'variableA');
  await press(page, 'angle', 'format', 'complexFormat');
  await openGuide(page, 'tabSettings');
  await page.click('.choice[data-value="en"]');
  assert.equal(await text(page, '[data-focus="reset-defaults"]'), 'Reset to defaults');

  // The settings of the first start; the language of the browser is German.
  await page.click('[data-focus="reset-defaults"]');
  assert.equal(await angleMode(page), 'DEG');
  assert.equal(await numberFormat(page), 'NORM');
  assert.equal(await text(page, '[data-key="complexFormat"]'), 'a+bi');
  const german = await text(page, '[data-focus="reset-defaults"]');
  assert.equal(german, 'Auf Standard zurücksetzen');
  assert.equal((await stored()).history.length, 1);
  assert.equal((await stored()).variables.A.re, 2);

  // "Cancel" keeps everything, "Yes, delete everything" only the data of other apps.
  await page.click('.choice[data-value="RAD"]');
  await page.click('[data-focus="reset-all"]');
  assert.match(await text(page, '#guide .view-content'), /Wirklich alles löschen\?/);
  await page.screenshot({ path: `${SCREENSHOTS}/reset-question.png` });
  await page.click('[data-focus="reset-all"]');
  assert.doesNotMatch(await text(page, '#guide .view-content'), /Wirklich alles/);
  assert.equal((await stored()).variables.A.re, 2);
  await page.click('[data-focus="reset-all"]');
  await page.click('[data-focus="reset-yes"]');
  assert.equal(await stored(), null);
  assert.equal(await page.evaluate(() => localStorage.getItem('other-app')), 'kept');
  assert.equal(await angleMode(page), 'DEG');
  await page.click('#guide .view-close');
  await press(page, 'history');
  assert.match(await text(page, '#history'), /Noch nichts berechnet/);
  await page.click('#history .view-close');
  assert.equal(await calculate(page, 'variableA'), 'Leere Variable: A');
  await context.close();
  assert.deepEqual(problems, []);
});

// Presses the mouse on an element and keeps it down.
async function hold(page, selector, milliseconds = 600) {
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(milliseconds);
}

test('held long, the number block types, other keys explain, "?" opens its formula', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await hold(page, '[data-key="digit7"]');
  assert.equal(await input(page), '7', 'typed while the key is still held');
  assert.equal(await isHidden(page, '#help'), true, 'no explanation');
  await page.mouse.up();
  assert.equal(await input(page), '7', 'and only once');
  for (const id of ['add', 'digit8', 'equals']) {
    await hold(page, `[data-key="${id}"]`);
    await page.mouse.up();
  }
  assert.equal(await result(page), '15');
  // A key above the number block explains itself and does not act.
  await press(page, 'clear');
  await hold(page, '[data-key="sin"]');
  assert.equal(await isHidden(page, '#help'), false);
  assert.notEqual(await text(page, '#help .help-text'), '');
  await page.mouse.up();
  assert.equal(await isHidden(page, '#help'), true);
  assert.equal(await input(page), '');
  // The "?" behind a formula: holding it opens the explanation, like a tap.
  await press(page, 'formulas');
  await hold(page, '[data-focus="explain-pq"]');
  assert.equal(await text(page, '.explanation-title'), 'pq-Formel');
  assert.equal(await isHidden(page, '#help'), true);
  await page.mouse.up();
  assert.equal(await text(page, '.explanation-title'), 'pq-Formel', 'lifting does no more');
  await context.close();
  assert.deepEqual(problems, []);
});

test('raised and lowered signs of keys and of the input line are written larger', async () => {
  const { context, page, problems } = await open(FILE_URL);
  // The class and the text of each sign, and whether it is larger than the text around it.
  const marks = (selector) =>
    page.$$eval(`${selector} [class^="mark-"]`, (elements) =>
      elements.map((element) => {
        const size = (node) => parseFloat(getComputedStyle(node).fontSize);
        const larger = size(element) > size(element.parentElement);
        return [element.className, element.textContent, larger];
      }),
    );
  assert.deepEqual(await marks('[data-key="power"]'), [['mark-raised', 'ˣ', true]]);
  assert.deepEqual(await marks('[data-key="square"]'), [['mark-raised', '²', true]]);
  assert.deepEqual(await marks('[data-key="decimal"]'), [['mark-fraction', '½', true]]);
  assert.equal(await text(page, '[data-key="decimal"]'), '½⇄0,5');
  await swipe(page, SWIPES.left);
  assert.deepEqual(await marks('[data-key="root"]'), [['mark-lowered', 'ₐ', true]]);
  assert.deepEqual(await marks('[data-key="logBase"]'), [['mark-lowered', 'ₐ', true]]);
  await swipe(page, [-SWIPES.left[0], 0]);
  await swipe(page, SWIPES.right);
  assert.deepEqual(await marks('[data-key="cbrt"]'), [['mark-lowered', '₃', true]]);
  await swipe(page, [-SWIPES.right[0], 0]);
  await swipe(page, SWIPES.complex);
  assert.deepEqual(await marks('[data-key="log2"]'), [['mark-lowered', '₂', true]]);
  // While the logarithm asks for a, the small "a" marks its place above the input.
  await press(page, 'digit8', 'square', 'logBase');
  assert.equal(await text(page, '#formula'), 'ₐlog8²');
  const expected = [
    ['mark-lowered', 'ₐ', true],
    ['mark-raised', '²', true],
  ];
  assert.deepEqual(await marks('#formula'), expected);
  // The typed value takes its place.
  await press(page, 'digit2', 'equals');
  assert.equal(await input(page), '2log8²');
  assert.deepEqual(await marks('#input'), [['mark-raised', '²', true]]);
  await context.close();
  assert.deepEqual(problems, []);
});

test('random number, prime factors, the keys of ENG and the places behind the comma', async () => {
  const { context, page, problems } = await open(FILE_URL);
  // The preview shows the random number that "=" takes; "=" again rolls anew.
  await press(page, 'random');
  const preview = await result(page);
  assert.match(preview, /^0(,\d{1,3})?$/);
  await press(page, 'equals');
  assert.equal(await result(page), preview);
  const seen = new Set([preview]);
  for (let count = 0; count < 5; count += 1) {
    await press(page, 'equals');
    seen.add(await result(page));
  }
  assert.equal(seen.size > 1, true, 'new numbers');
  // The key of the prime factors shows the result as their product, and as a number again.
  await press(page, 'clear', ...digits(360), 'equals', 'factors');
  assert.equal(await result(page), '2³×3²×5');
  await press(page, 'factors');
  assert.equal(await result(page), '360');
  await press(page, 'clear', 'digit2', 'comma', 'digit5', 'equals', 'factors');
  assert.match(await result(page), /Primfaktoren nur für ganze Zahlen/);
  // The keys of ENG are locked in the other formats; in ENG they move the comma.
  await press(page, 'clear', ...digits(12345), 'equals');
  await swipe(page, SWIPES.left);
  assert.equal(await page.getAttribute('[data-key="engLeft"]', 'aria-disabled'), 'true');
  // A locked key is not clicked by itself: the click is forced, and nothing happens.
  await page.click('[data-key="engLeft"]', { force: true });
  assert.equal(await result(page), '12345');
  await press(page, 'format', 'format');
  assert.equal(await numberFormat(page), 'ENG');
  assert.equal(await result(page), '12,345×10^3');
  await press(page, 'engLeft');
  assert.equal(await result(page), '0,012345×10^6');
  assert.equal(await pageName(page), 'left', 'the page stays for the next press');
  await press(page, 'engRight', 'engRight');
  assert.equal(await result(page), '12345');
  await press(page, 'format', 'format');
  assert.equal(await numberFormat(page), 'NORM');
  // The setting "places behind the comma" rounds what is shown, not what is calculated.
  await openGuide(page, 'tabSettings');
  await page.click('[data-focus="decimals-2"]');
  await page.click('#guide .view-close');
  assert.equal(await numberFormat(page), 'NORM₂');
  const isCut = await page.locator('[data-key="format"]').evaluate(
    (key) => key.scrollWidth > key.clientWidth,
  );
  assert.equal(isCut, false, 'the longer label fits its key');
  await press(page, 'clear', 'digit1', 'divide', 'digit3', 'equals');
  assert.equal(await result(page), '0,33');
  await press(page, 'multiply', 'digit3', 'equals');
  assert.equal(await input(page), '0,33×3');
  assert.equal(await result(page), '1,00');
  await page.screenshot({ path: `${SCREENSHOTS}/places.png` });
  // After a reload the setting is still there.
  await page.reload();
  assert.equal(await numberFormat(page), 'NORM₂');
  await context.close();
  assert.deepEqual(problems, []);
});

// --- The table of values with the keys and the computer keyboard ---

test('table values with the keys', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const inDegrees = [
    [[...digits(30), 'sin'], '0,5'],
    [[...digits(90), 'cos'], '0'],
    [[...digits(180), 'sin'], '0'],
    [['digit0', 'comma', 'digit5', 'arcsin'], '30'],
    [[...digits(90), 'tan'], 'tan ist hier nicht definiert'],
  ];
  for (const [ids, expected] of inDegrees) {
    assert.equal(await calculate(page, ...ids), expected, ids.join(' '));
  }
  await press(page, 'angle');
  const inRadians = [
    [['digit0', 'comma', 'digit1', 'add', 'digit0', 'comma', 'digit2'], '0,3'],
    // A sign belongs to its number: (−2)². Behind another value the minus subtracts.
    [['subtract', 'digit2', 'square'], '4'],
    [['digit2', 'sign', 'square'], '4'],
    [['digit0', 'subtract', 'digit2', 'square'], '-4'],
    // 2^(3^2): the power 3^2 is typed first, in brackets it is the x of the next one.
    [['open', 'digit2', 'power', 'digit3', 'equals', 'close', 'power', 'digit2', 'equals'],
      '512'],
    [['digit6', 'divide', 'digit2', 'open', 'digit1', 'add', 'digit2', 'close'], '9'],
    [['digit1', 'divide', 'digit2', 'pi'], '1,57079632679'],
    [['digit2', 'digit0', 'digit0', 'add', 'digit1', 'digit0', 'percent'], '220'],
    [['digit4', 'sign', 'sqrt'], '2i'],
    [['digit8', 'sign', 'cbrt'], '-2'],
    [['open', 'digit1', 'divide', 'digit3', 'close', 'power', 'digit8', 'sign', 'equals'],
      '1+1,73205080757i'],
    [['i', 'sqrt'], '0,707106781187+0,707106781187i'],
    [['open', 'digit3', 'add', 'digit4', 'i', 'close', 'multiply', 'open', 'digit1', 'subtract',
      'digit2', 'i'], '11-2i'],
    [['i', 'pi', 'exp'], '-1'],
    [['i', 'power', 'i', 'equals'], '0,207879576351'],
    [['digit1', 'sign', 'ln'], '3,14159265359i'],
    [[...digits(100), 'log'], '2'],
    [['digit1', 'digit7', 'digit0', 'factorial'], '7,25741561531×10^306'],
    [['pi', 'sin'], '0'],
    [['digit2', 'arcsin'], '1,57079632679-1,31695789692i'],
    [['digit1', 'exponent', 'subtract', 'digit2', 'digit0'], '1×10^-20'],
    [['digit1', 'divide', 'digit0'], 'Division durch 0'],
    [['digit0', 'divide', 'digit0'], 'Division durch 0'],
    [['digit1', 'digit7', 'digit1', 'factorial'], 'Ergebnis ist zu groß'],
  ];
  for (const [ids, expected] of inRadians) {
    assert.equal(await calculate(page, ...ids), expected, ids.join(' '));
  }
  await context.close();
  assert.deepEqual(problems, []);
});

test('after "=", errors and the preview', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'digit6', 'multiply');
  assert.equal(await result(page), '', 'unfinished input is no error');
  await press(page, 'digit7');
  assert.equal(await result(page), '42');
  assert.equal(await page.getAttribute('#result', 'class'), 'result preview');
  await press(page, 'equals');
  assert.equal(await page.getAttribute('#result', 'class'), 'result final');
  await press(page, 'add', 'digit1', 'equals');
  assert.equal(await input(page), '42+1');
  assert.equal(await result(page), '43');
  await press(page, 'digit9');
  assert.equal(await input(page), '9');

  await press(page, 'clear', 'digit2', 'multiply', 'multiply', 'digit3', 'equals');
  assert.equal(await result(page), 'Eingabefehler');
  assert.equal(await input(page), '2××3', 'an error keeps the input');
  await page.screenshot({ path: `${SCREENSHOTS}/error.png` });
  await press(page, 'delete', 'delete', 'digit3', 'equals');
  assert.equal(await result(page), '6');
  await context.close();
});

test('the input line and the history show the value in place of Ans', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await press(page, 'digit2', 'add', 'digit3', 'equals', 'multiply');
  assert.equal(await input(page), '5×');
  await press(page, 'digit2', 'equals');
  assert.equal(await input(page), '5×2', 'the line that was calculated keeps its value');
  assert.equal(await result(page), '10');
  // "=" again calculates with the new Ans.
  await press(page, 'equals');
  assert.equal(await input(page), '10×2');
  assert.equal(await result(page), '20');
  // What is no plain number stands in brackets.
  await press(page, 'clear', 'digit0', 'subtract', 'digit5', 'equals', 'square');
  assert.equal(await input(page), '(-5)²');
  assert.equal(await result(page), '25');
  await press(page, 'clear', 'digit1', 'fraction', 'digit3', 'equals');
  await press(page, 'multiply', 'digit3', 'equals');
  assert.equal(await input(page), '(1⁄3)×3');
  assert.equal(await result(page), '1');
  // A number beside it must not read as one with it.
  await press(page, 'clear', 'digit7', 'equals', 'clear', 'digit2', 'ans');
  assert.equal(await input(page), '2(7)');
  assert.equal(await result(page), '14');
  // The value is written with 12 digits, but the calculation uses the exact one.
  await press(page, 'clear', 'digit2', 'sqrt', 'equals', 'square');
  assert.equal(await input(page), '1,41421356237²');
  assert.equal(await result(page), '2');
  // DEL removes the value as one sign.
  await press(page, 'delete', 'delete');
  assert.equal(await input(page), '');
  // The history shows what Ans was in each calculation, also after a reload.
  const expressions = () =>
    page.$$eval('#history .entry-expression', (elements) =>
      elements.map((element) => element.textContent),
    );
  const expected = ['√(2)', '7', '(1⁄3)×3', '1⁄3', '0−5', '10×2', '5×2', '2+3'];
  await press(page, 'history');
  assert.deepEqual(await expressions(), expected);
  await page.screenshot({ path: `${SCREENSHOTS}/ans-value.png` });
  await context.close();
  assert.deepEqual(problems, []);
});

test('table values with the computer keyboard', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const cases = [
    ['0,1+0,2', '0,3'],
    // A sign belongs to its number; behind another value the minus subtracts.
    ['-2^2', '4'],
    ['0-2^2', '-4'],
    ['2^3^2', '512'],
    ['6/2(1+2)', '9'],
    ['1/2p', '1,57079632679'],
    ['200+10%', '220'],
    ['(3+4i)*(1-2i)', '11-2i'],
    ['(1+i)/(1-i)', 'i'],
    ['|3+4i|', '5'],
    ['e^(ip)', '-1'],
    ['i^i', '0,207879576351'],
    ['1e-20', '1×10^-20'],
    ['170!', '7,25741561531×10^306'],
    ['1/0', 'Division durch 0'],
    ['0/0', 'Division durch 0'],
    ['171!', 'Ergebnis ist zu groß'],
    ['(-8)^(1/3)', '1+1,73205080757i'],
    ['2.5*4=', '10'],
  ];
  for (const [expression, expected] of cases) {
    assert.equal(await typeAndEnter(page, expression), expected, expression);
  }
  await context.close();
  assert.deepEqual(problems, []);
});

test('editing with the computer keyboard', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await page.keyboard.type('12+3');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('4');
  assert.equal(await input(page), '12+4');
  for (let step = 0; step < 3; step += 1) {
    await page.keyboard.press('ArrowLeft');
  }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('5');
  assert.equal(await input(page), '125+4');
  await page.keyboard.press('Home');
  await page.keyboard.type('9');
  await page.keyboard.press('Delete');
  assert.equal(await input(page), '925+4');
  await page.keyboard.press('End');
  await page.keyboard.type('1');
  assert.equal(await input(page), '925+41');
  await page.keyboard.press('Escape');
  assert.equal(await input(page), '');

  // Keys that Playwright cannot type, and "^" as a dead key.
  await page.keyboard.type('3');
  await keydown(page, 'Dead', 'Backquote');
  await keydown(page, '²', 'Digit2');
  assert.equal(await input(page), '3^2');
  await page.keyboard.press('Escape');
  await page.keyboard.type('9');
  await keydown(page, '²');
  await keydown(page, '√');
  assert.equal(await input(page), '√(9²)');
  await page.keyboard.press('Escape');

  // Pressed keys light up.
  await page.keyboard.type('7');
  const pressed = await page.$eval('[data-key="digit7"]', (key) =>
    key.classList.contains('pressed'),
  );
  assert.equal(pressed, true);

  // Enter on a button with the keyboard focus presses it; after a mouse click,
  // Enter means "=".
  await page.keyboard.press('Escape');
  await page.click('[data-key="digit4"]');
  await page.keyboard.press('Enter');
  assert.equal(await result(page), '4');
  assert.equal(await input(page), '4');
  await page.focus('[data-key="digit4"]');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  assert.equal(await input(page), '4', 'Enter on the focused key "4" starts anew with 4');
  await page.keyboard.press('Enter');
  assert.equal(await input(page), '44');
  await context.close();
  assert.deepEqual(problems, []);
});

test('a tap on the input line moves the cursor', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'digit1', 'digit2', 'digit3', 'digit4');
  const thirdUnit = await page.locator('.input .unit').nth(2).boundingBox();
  await page.mouse.click(thirdUnit.x + 1, thirdUnit.y + thirdUnit.height / 2);
  await press(page, 'digit9');
  assert.equal(await input(page), '12934');
  await page.click('#cursor-left');
  await press(page, 'digit8');
  assert.equal(await input(page), '128934');
  await page.click('#cursor-right');
  await press(page, 'digit7');
  assert.equal(await input(page), '1289734');
  await context.close();
});

// --- Fractions, formulas and HEX ---

// The formula line, the input line and the result line.
async function formulaShown(page) {
  return [await text(page, '#formula'), await input(page), await result(page)];
}

// Opens the list of formulas at the tab of an area, or "own".
async function openFormulaTab(page, tab) {
  await press(page, 'formulas');
  await page.click(`[data-focus="formulas-${tab}"]`);
}

// Starts a built-in formula from the list.
async function openFormula(page, id) {
  const area = await page.evaluate((formula) =>
    globalThis.Geckulator.core.FORMULAS.find((entry) => entry.id === formula).area, id);
  await openFormulaTab(page, area);
  await page.click(`[data-focus="formula-${id}"]`);
}

// Types on the computer keyboard and confirms with Enter.
async function enter(page, expression) {
  await page.keyboard.type(expression);
  await page.keyboard.press('Enter');
}

test('first the value, then the key: functions, the questions for a and x, brackets', async () => {
  const { context, page, problems } = await open(FILE_URL);
  // A function key puts its function around the value before it; the preview shows the result.
  await press(page, 'digit5', 'sqrt');
  assert.equal(await input(page), '√(5)');
  assert.equal(await result(page), '2,2360679775');
  assert.equal(await page.getAttribute('#result', 'class'), 'result preview');
  // Without a value before it the key does nothing.
  await press(page, 'clear', 'sqrt', 'sin');
  assert.equal(await input(page), '');
  await press(page, 'digit2', 'add', 'sqrt');
  assert.equal(await input(page), '2+');
  // It takes over a bracket, and the sign belongs to the value.
  await press(page, 'clear', 'open', 'digit2', 'add', 'digit3', 'close', 'sqrt');
  assert.equal(await input(page), '√(2+3)');
  await press(page, 'clear', 'digit5', 'sign', 'sqrt');
  assert.equal(await input(page), '√(−5)');
  assert.equal(await result(page), '2,2360679775i');
  // After "=" the value is the result.
  await press(page, 'clear', 'digit2', 'digit5', 'equals', 'sqrt');
  assert.equal(await input(page), '√(25)');
  assert.equal(await result(page), '5');
  // A complex number gets brackets with its "i"; what follows takes all of it.
  await press(page, 'clear', 'digit3', 'add', 'digit4', 'i');
  assert.equal(await input(page), '(3+4i)');
  await press(page, 'abs');
  assert.equal(await input(page), 'abs(3+4i)');
  assert.equal(await result(page), '5');
  // The logarithm takes the value before it as x and asks for a, like a formula.
  await press(page, 'clear', 'digit8', 'logBase');
  assert.deepEqual(await formulaShown(page), ['ₐlog8', 'a = ', '']);
  // The small "a" of the sign is the place of the value that is asked for.
  assert.equal(await page.locator('#formula .asking').textContent(), 'ₐlog');
  assert.equal(await text(page, '[data-key="equals"]'), 'Enter', 'as in a formula');
  await press(page, 'equals');
  assert.deepEqual(await formulaShown(page), ['ₐlog8', 'a = ', ''], '"Enter" needs a value');
  await press(page, 'digit2');
  assert.deepEqual(await formulaShown(page), ['2log8', 'a = 2', '3']);
  assert.equal(await page.locator('#formula .asked').textContent(), '2');
  await page.screenshot({ path: `${SCREENSHOTS}/question.png` });
  // "Enter" takes the value: it stands lowered in the place of the small "a".
  await press(page, 'equals');
  assert.deepEqual(await formulaShown(page), ['', '2log8', '3']);
  assert.equal(await text(page, '[data-key="equals"]'), '=');
  assert.equal(await page.getAttribute('#result', 'class'), 'result preview');
  const index = await page.$eval('#input .unit.index', (element) => {
    const size = (node) => parseFloat(getComputedStyle(node).fontSize);
    return { text: element.textContent, smaller: size(element) < size(element.parentElement) };
  });
  assert.deepEqual(index, { text: '2', smaller: true });
  await press(page, 'equals');
  assert.equal(await page.getAttribute('#result', 'class'), 'result final');
  await page.screenshot({ path: `${SCREENSHOTS}/index.png` });
  // The root asks in the same way; typing goes on behind x.
  await press(page, 'clear', 'digit8', 'root', 'digit3', 'equals', 'add', 'digit1');
  assert.equal(await input(page), '3√8+1');
  assert.equal(await result(page), '3');
  // The power takes the value before it as x too and asks for a, the base.
  await press(page, 'clear', 'digit1', 'digit0', 'power');
  assert.deepEqual(await formulaShown(page), ['a^10', 'a = ', '']);
  assert.equal(await page.locator('#formula .asked').textContent(), 'a');
  await press(page, 'digit2');
  assert.deepEqual(await formulaShown(page), ['2^10', 'a = 2', '1024']);
  await press(page, 'equals');
  assert.deepEqual(await formulaShown(page), ['', '2^10', '1024']);
  // On the computer keyboard "^" is written as it is typed.
  await page.keyboard.press('Escape');
  await page.keyboard.type('2^3');
  assert.deepEqual(await formulaShown(page), ['', '2^3', '8']);
  // A sign belongs to its number, with the keys and on the keyboard.
  await press(page, 'clear', 'digit2', 'sign', 'square');
  assert.equal(await input(page), '(−2)²');
  assert.equal(await result(page), '4');
  await page.keyboard.press('Escape');
  await page.keyboard.type('-2^2');
  assert.equal(await input(page), '(−2)^2');
  assert.equal(await result(page), '4');
  await page.keyboard.press('Escape');
  // "±" behind the square changes the sign of all of it. Brackets that are only drawn say
  // so: the units are −2², the line reads −(2²).
  await press(page, 'digit2', 'square', 'sign');
  assert.equal(await input(page), '−2²');
  assert.equal(await result(page), '-4');
  // The input line with what is only drawn before and after its units: brackets and the
  // times dot.
  const drawnInput = () => page.$$eval('#input .unit', (units) => {
    const texts = units.map((unit) => {
      const { before = '', after = '' } = unit.dataset;
      let dot = '';
      if (unit.classList.contains('times-dot')) {
        dot = '·';
      }
      return `${dot}${before}${unit.textContent}${after}`;
    });
    return texts.join('');
  });
  assert.equal(await drawnInput(), '−(2²)');
  const bracket = await page.$eval('#input [data-before]', (unit) =>
    getComputedStyle(unit, '::before').content,
  );
  assert.equal(bracket, '"("');
  // A number with a power of ten is one number: drawn brackets too.
  await press(page, 'clear', 'digit3', 'exponent', 'digit8', 'square');
  assert.equal(await input(page), '3×10^8²');
  assert.equal(await drawnInput(), '(3×10^8)²');
  assert.equal(await result(page), '9×10^16');
  await page.keyboard.press('Escape');
  // It gets them wherever a neighbour would be read into it, but not beside + − × ÷.
  const numbers = [
    ['3e8^2', '(3×10^8)^2'],
    ['2^3e1', '2^(3×10^1)'],
    ['2^-3e1', '2^−(3×10^1)'],
    ['3e1!', '(3×10^1)!'],
    ['3e8*2', '3×10^8×2'],
    ['2+3e8', '2+3×10^8'],
    // A factor without a times sign behind it gets a times dot; 2π needs none.
    ['3e8p', '3×10^8·π'],
    ['2p', '2π'],
    // So does a factor behind a sign such as ÷ or ^ in the same product: it goes from left
    // to right.
    ['6/2(1+2)', '6÷2·(1+2)'],
    ['1/2p', '1÷2·π'],
    ['2^3p', '2^3·π'],
    ['6/2+3(1+2)', '6÷2+3(1+2)'],
    ['2p/3', '2π÷3'],
    ['6/(2p)', '6÷(2π)'],
    // A power behind "^" is calculated first: drawn brackets around it.
    ['2^3^2', '2^(3^2)'],
    ['2^3^2^2', '2^(3^(2^2))'],
    ['2^3*4^2', '2^3×4^2'],
  ];
  for (const [typed, expected] of numbers) {
    await page.keyboard.type(typed);
    assert.equal(await drawnInput(), expected, typed);
    await page.keyboard.press('Escape');
  }
  await press(page, 'digit1', 'fraction', 'digit2', 'pi');
  assert.equal(await drawnInput(), '1⁄2·π', 'behind a fraction too');
  assert.equal(await result(page), '1,57079632679');
  await press(page, 'clear');
  // A power behind a logarithm or a root is calculated first as well: the square is
  // that of 8, not that of the logarithm.
  await press(page, 'digit8', 'logBase', 'digit2', 'equals', 'square');
  assert.equal(await input(page), '2log8²');
  assert.equal(await drawnInput(), '2log(8²)');
  assert.equal(await result(page), '6');
  await press(page, 'clear', 'digit8', 'root', 'digit3', 'equals', 'factorial');
  assert.equal(await drawnInput(), '3√(8!)');
  assert.equal(await result(page), '34,2904755293');
  await press(page, 'clear');
  // DEL takes an empty question back, AC ends it.
  await press(page, 'clear', 'digit8', 'root', 'delete');
  assert.deepEqual(await formulaShown(page), ['', '8', '8']);
  await press(page, 'root', 'digit3', 'clear');
  assert.deepEqual(await formulaShown(page), ['', '', '']);
  // The explanation of a function key names the order.
  await hold(page, '[data-key="sin"]');
  const texts = await page.locator('#help .help-text').allTextContents();
  assert.equal(texts[1], 'Erst den Wert tippen, dann die Taste. Ohne Wert davor tut sie nichts.');
  await page.mouse.up();
  await context.close();
  assert.deepEqual(problems, []);
});

// A line of units, separated by spaces, as it is drawn. ⟮ ⟯ stand for brackets and · for a times
// dot that are only drawn, ⌊ ⌋ enclose what is lowered as an index. A bracket around a whole root
// or logarithm stands before its index.
function drawnLine(page, line, ansText = null) {
  return page.evaluate(({ units, ans }) => {
    const element = document.createElement('div');
    globalThis.Geckulator.ui.drawUnits(element, units, ans);
    let drawn = '';
    let inIndex = false;
    for (const unit of element.children) {
      const isIndex = unit.classList.contains('index');
      const { before = '', after = '' } = unit.dataset;
      let opening = before.replaceAll('(', '⟮');
      if (isIndex && !inIndex) {
        if (unit.classList.contains('on-line')) {
          opening += '⌊';
        } else {
          opening = `⌊${opening}`;
        }
      } else if (!isIndex && inIndex) {
        drawn += '⌋';
      }
      inIndex = isIndex;
      if (unit.classList.contains('times-dot')) {
        drawn += '·';
      }
      drawn += opening + unit.textContent + after.replaceAll(')', '⟯');
    }
    return drawn;
  }, { units: line.split(' '), ans: ansText });
}

test('only drawn: brackets and dots beside bars, signs, marks and in an index', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const cases = [
    // The bars of an absolute value are like brackets.
    ['6 ÷ | π |', '6÷|π|'],
    ['6 ÷ 2 | π |', '6÷2·|π|'],
    ['− 2 ^ | 3 |', '−⟮2^|3|⟯'],
    ['| − 2 ² + 1 |', '|−⟮2²⟯+1|'],
    // Signs: a plus counts like a minus, and there may be two.
    ['2 ^ + 3 ²', '2^+⟮3²⟯'],
    ['2 ^ 3 ^ − − 2', '2^⟮3^−−2⟯'],
    // rand, a typed e and ₂log( are values and functions like any other.
    ['− rand ²', '−⟮rand²⟯'],
    ['6 ÷ 2 rand', '6÷2·rand'],
    ['6 ÷ 2 e', '6÷2·e'],
    ['3 log₂( 8 )', '3·₂log(8)'],
    // "%" stays outside, it is a share of the 200.
    ['2 0 0 + − 5 ² %', '200+−⟮5²⟯%'],
    ['6 ÷ 5 0 % π', '6÷50%π'],
    ['hF hC deg', '0xFCdeg'],
    // 4°30′ is one number.
    ['2 ^ 3 ^ 4 ° 3 0 ′', '2^⟮3^4°30′⟯'],
    ['2 ° 3 0 ′ ˣ√ 8', '⌊2°30′⌋√8'],
    // An index has the same brackets as any other place.
    ['( − 2 ² ) ˣ√ 8', '⌊(−⟮2²⟯)⌋√8'],
    ['( 2 E 1 ³ ) ₐlog 8', '⌊(⟮2×10^1⟯³)⌋log8'],
    // Only the 3 would be the root's index here, so nothing is lowered.
    ['②^( 3 ) ˣ√ 8', '2^(3)ₐ√8'],
  ];
  for (const [line, expected] of cases) {
    assert.equal(await drawnLine(page, line), expected, line);
  }
  // 17 and the units "°30′" are not the number 17°30′.
  assert.equal(await drawnLine(page, 'Ans ° 3 0 ′', '17'), '(17)°30′');
  assert.equal(await drawnLine(page, 'Ans °', '17'), '17°');
  await context.close();
  assert.deepEqual(problems, []);
});

test('only drawn: brackets where a line could be read in another way', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const cases = [
    // A number with a power of ten behind ÷, but not before it.
    ['6 ÷ 3 E 2', '6÷⟮3×10^2⟯'],
    ['6 ÷ − 3 E 2 π', '6÷−⟮3×10^2⟯·π'],
    ['6 E 2 ÷ 3', '6×10^2÷3'],
    // A mark behind the second value of a power, root or logarithm.
    ['2 ^ 3 %', '2^⟮3%⟯'],
    ['2 ₐlog 3 0 deg', '⌊2⌋log⟮30deg⟯'],
    ['2 ^ − 3 %', '2^⟮−3%⟯'],
    ['2 ^ − 3 ² %', '2^⟮−⟮3²⟯%⟯'],
    ['2 ^ 3 °', '2^3°'],
    // A power beside a fraction bar.
    ['2 ^ 1 ⁄ 2', '⟮2^1⟯⁄2'],
    ['2 ⁄ 3 ^ 2', '2⁄⟮3^2⟯'],
    ['3 ² ⁄ 2', '3²⁄2'],
    ['− 2 ^ 1 ⁄ 2', '−⟮2^1⟯⁄2'],
    ['1 ⁄ 2 ^ 3 ⁄ 4', '1⁄⟮2^3⟯⁄4'],
    ['6 ÷ 2 π ^ 2 ⁄ 3', '6÷2·⟮π^2⟯⁄3'],
    ['2 ₐlog 8 ⁄ 2', '⟮⌊2⌋log8⟯⁄2'],
    ['2 ⁄ 3 ˣ√ 8', '2⁄⟮⌊3⌋√8⟯'],
    // The keys 10ˣ, 2ˣ and eˣ write powers too.
    ['− ⏨^( 2 )', '−⟮10^(2)⟯'],
    ['⏨^( 2 ) ⁄ 2', '⟮10^(2)⟯⁄2'],
    // What rnd rounds, and the rounded value that goes on.
    ['1 + 2 , 6 rnd 0 × 3', '⟮⟮1+2,6⟯ rnd 0⟯×3'],
    ['1 ÷ 3 rnd 2', '⟮1÷3⟯ rnd 2'],
    ['− 2 , 6 7 5 rnd 2', '−2,675 rnd 2'],
    ['5 rnd 0 rnd − 1 + 2', '⟮⟮5 rnd 0⟯ rnd −1⟯+2'],
    ['( 1 + 2 , 6 rnd 0 ) × 3', '(⟮1+2,6⟯ rnd 0)×3'],
    // mod, ggT and kgV in a sum.
    ['1 0 + 2 × 7 mod 4', '10+⟮2×7 mod 4⟯'],
    ['7 mod 4 mod 2 − 1', '⟮7 mod 4 mod 2⟯−1'],
    ['2 × 7 mod 4', '2×7 mod 4'],
    ['1 E − 3 gcd 4', '⟮1×10^−3⟯ ggT 4'],
    ['7 , 5 rnd 0 mod 3 + 1', '⟮⟮7,5 rnd 0⟯ mod 3⟯+1'],
    // An unfinished line.
    ['2 ^', '2^'],
    ['1 + 2 rnd', '⟮1+2⟯ rnd '],
  ];
  for (const [line, expected] of cases) {
    const drawn = await drawnLine(page, line);
    assert.equal(drawn.replaceAll(' ', ''), expected.replaceAll(' ', ''), line);
  }
  await context.close();
  assert.deepEqual(problems, []);
});

test('both brackets of a drawn pair have the colour of the term around them', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const coloursOf = (line) => page.evaluate((units) => {
    const element = document.querySelector('#input');
    globalThis.Geckulator.ui.drawUnits(element, units);
    const drawn = [...element.querySelectorAll('.unit')];
    const colourOf = (unit, part) => getComputedStyle(unit, part).color;
    const opening = drawn.find((unit) => unit.dataset.before !== undefined);
    const closing = drawn.find((unit) => unit.dataset.after !== undefined);
    return {
      opening: colourOf(opening, '::before'),
      closing: colourOf(closing, '::after'),
      line: colourOf(element),
      // The real bracket at the start, in the colour of the first level.
      first: getComputedStyle(drawn[0].lastElementChild ?? drawn[0]).color,
    };
  }, line.split(' '));
  const plain = await coloursOf('− 2 ^ ( 3 + 1 )');
  assert.equal(plain.opening, plain.line, 'before a digit');
  assert.equal(plain.closing, plain.line, 'behind a bracket');
  const inside = await coloursOf('( − sin( 3 0 ) ² )');
  assert.notEqual(inside.first, inside.line);
  assert.equal(inside.opening, inside.first, 'before a function');
  assert.equal(inside.closing, inside.first, 'behind a mark');
  // Before a root the bracket stands on the line and has its size.
  const sizes = await page.evaluate(() => {
    const element = document.querySelector('#input');
    globalThis.Geckulator.ui.drawUnits(element, '3 ˣ√ 8 ⁄ 2'.split(' '));
    const [index] = element.querySelectorAll('.unit');
    const sizeOf = (...place) => Math.round(parseFloat(getComputedStyle(...place).fontSize));
    return { bracket: sizeOf(index, '::before'), index: sizeOf(index), line: sizeOf(element) };
  });
  assert.equal(sizes.bracket, sizes.line);
  assert.equal(sizes.index < sizes.line, true);
  await context.close();
  assert.deepEqual(problems, []);
});

test('screen readers hear the brackets and dots that are only drawn', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const label = () => page.getAttribute('#input', 'aria-label');
  await press(page, 'digit2', 'square', 'sign');
  assert.equal(await label(), 'Eingabe: − (2 ²)');
  await press(page, 'clear', 'digit6', 'divide', 'digit2', 'pi');
  assert.equal(await label(), 'Eingabe: 6 ÷ 2 × π');
  await press(page, 'clear', 'digit1', 'add', 'digit2');
  assert.equal(await label(), 'Eingabe: 1 + 2');
  await context.close();
  assert.deepEqual(problems, []);
});

test('an exponent in an index is raised, the dot before the index stays on the line', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await page.evaluate(() => {
    const units = '6 ÷ 2 π ˣ√ 8 + 2 E 3 ˣ√ 8 + − 2 ² deg'.split(' ');
    globalThis.Geckulator.ui.drawUnits(document.querySelector('#input'), units);
  });
  const found = await page.evaluate(() => {
    const line = document.querySelector('#input');
    const units = [...line.querySelectorAll('.unit')];
    const [dotted] = units.filter((unit) => unit.classList.contains('times-dot'));
    const raised = units.find((unit) => unit.matches('.index.raised'));
    const digit = units[units.indexOf(raised) - 2];
    const closing = units.find((unit) => unit.dataset.after !== undefined);
    const size = (element, part) => {
      const { fontSize } = getComputedStyle(element, part);
      return Math.round(parseFloat(fontSize));
    };
    return {
      line: size(line),
      dot: size(dotted, '::before'),
      closingBracket: size(closing, '::after'),
      raisedBy: digit.getBoundingClientRect().bottom - raised.getBoundingClientRect().bottom,
    };
  });
  assert.equal(found.dot, found.line, 'the dot has the size of the line');
  assert.equal(found.closingBracket, found.line, 'so has a drawn bracket behind "deg"');
  assert.equal(found.raisedBy > 3, true, `the exponent is only ${found.raisedBy} px higher`);
  await context.close();
  assert.deepEqual(problems, []);
});

test('fraction results, also as decimal numbers and with Ans', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const sum = ['digit1', 'fraction', 'digit2', 'add', 'digit1', 'fraction', 'digit3'];
  assert.equal(await calculate(page, ...sum), '5⁄6');
  await page.screenshot({ path: `${SCREENSHOTS}/fraction.png` });
  await press(page, 'decimal');
  assert.equal(await result(page), '0,833333333333');
  await press(page, 'decimal');
  assert.equal(await result(page), '5⁄6');
  await press(page, 'add', 'digit1', 'fraction', 'digit6', 'equals');
  assert.equal(await input(page), '(5⁄6)+1⁄6');
  assert.equal(await result(page), '1');
  await context.close();
  assert.deepEqual(problems, []);
});

test('mixed numbers: the key a/b twice, a gap in the input, ⇄ changes the form', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const mixed = ['digit2', 'fraction', 'digit1', 'fraction', 'digit3'];
  const sum = [...mixed, 'add', 'digit1', 'fraction', 'digit2'];
  assert.equal(await calculate(page, ...sum), '2\u00a05⁄6');
  // The first bar of the mixed number is written as a space.
  assert.equal(await input(page), '2\u00a01⁄3+1⁄2');
  assert.equal(await page.locator('#input .whole-gap').count(), 1);
  await page.screenshot({ path: `${SCREENSHOTS}/mixed.png` });
  await press(page, 'decimal');
  assert.equal(await result(page), '17⁄6');
  await press(page, 'decimal');
  assert.equal(await result(page), '2,83333333333');
  await press(page, 'decimal');
  assert.equal(await result(page), '2\u00a05⁄6');
  // Without a mixed number in the input the result is a plain fraction first.
  assert.equal(await calculate(page, 'digit7', 'fraction', 'digit3'), '7⁄3');
  await press(page, 'decimal');
  assert.equal(await result(page), '2\u00a01⁄3');
  assert.equal(await calculate(page, ...mixed, 'fraction', 'digit4'), 'Eingabefehler');
  await context.close();
  assert.deepEqual(problems, []);
});

test('degrees, minutes and seconds: the key °′″, its page, the result and ⇄', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await press(page, 'digit1', 'sexagesimal', 'digit4', 'digit5', 'sexagesimal');
  // The page of the key stays while the number is typed.
  assert.equal(await pageName(page), 'right');
  // Pressed twice, the key changes ° into ′.
  await press(page, 'add', 'digit5', 'digit0', 'sexagesimal', 'sexagesimal', 'equals');
  assert.equal(await input(page), '1°45′+50′');
  assert.equal(await result(page), '2°35′0″');
  await page.screenshot({ path: `${SCREENSHOTS}/sexagesimal.png` });
  await press(page, 'decimal');
  assert.equal(await pageName(page), 'start');
  assert.equal(await result(page), '2,58333333333');
  // After "=" the key shows the result in degrees, minutes and seconds.
  await press(page, 'clear', 'digit2', 'comma', 'digit5', 'equals', 'sexagesimal');
  assert.equal(await input(page), '2,5°');
  assert.equal(await result(page), '2°30′0″');
  // The computer keyboard: ° is the key, ' and " are minutes and seconds.
  await page.keyboard.press('Escape');
  await page.keyboard.type('2');
  await keydown(page, '°');
  await page.keyboard.type('30\'15"');
  await page.keyboard.press('Enter');
  assert.equal(await input(page), '2°30′15″');
  assert.equal(await result(page), '2°30′15″');
  await context.close();
  assert.deepEqual(problems, []);
});

test('the history names the angle mode of a calculation if another one is set', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await calculate(page, ...digits(30), 'sin');
  await calculate(page, 'digit1', 'add', 'digit1');
  await press(page, 'history');
  assert.equal(await page.locator('.entry-angle').count(), 0);
  await page.click('#history .view-close');
  await press(page, 'angle', 'history');
  // Only the calculation with an angle is marked.
  assert.deepEqual(await page.locator('.entry-angle').allTextContents(), ['DEG']);
  assert.equal(await page.locator('.entry-main').nth(1).textContent(), 'sin(30)DEG= 0,5');
  await page.screenshot({ path: `${SCREENSHOTS}/history-angle.png` });
  await context.close();
  assert.deepEqual(problems, []);
});

test('a formula asks value by value and shows the results', async () => {
  const { context, page, problems } = await open(FILE_URL);
  // A tab for each area; the one chosen last is shown again.
  await openFormulaTab(page, 'chemistry');
  await page.screenshot({ path: `${SCREENSHOTS}/formulas-chemistry.png` });
  await page.click('#formulas .view-close');
  await press(page, 'formulas');
  const chosen = await text(page, '#formulas .tab[aria-selected="true"]');
  assert.equal(chosen, 'Chemie');
  await page.click('#formulas .view-close');
  await openFormula(page, 'pq');
  assert.deepEqual(await formulaShown(page), ['x² + p·x + q = 0', 'p = ', '']);
  assert.equal(await text(page, '[data-key="equals"]'), 'Enter');
  await enter(page, '-3');
  assert.deepEqual(await formulaShown(page), ['x² + (-3)·x + q = 0', 'q = ', '']);
  await enter(page, '2');
  assert.deepEqual(await formulaShown(page), ['x² + (-3)·x + 2 = 0', 'x₁ = 2', 'x₂ = 1']);
  await page.screenshot({ path: `${SCREENSHOTS}/formula.png` });
  // ◂ goes back to the value of q, AC leaves the formula, and Ans is the first result.
  await page.click('#cursor-left');
  assert.deepEqual(await formulaShown(page), ['x² + (-3)·x + q = 0', 'q = 2', '2']);
  await press(page, 'clear');
  assert.deepEqual(await formulaShown(page), ['', '', '']);
  assert.equal(await text(page, '[data-key="equals"]'), '=');
  assert.equal(await calculate(page, 'ans'), '2');

  // An error keeps the value that was typed last.
  await openFormula(page, 'ruleOfThree');
  await enter(page, '0');
  await enter(page, '1');
  await enter(page, '1');
  assert.equal(await result(page), 'Division durch 0');
  assert.equal(await input(page), 'c = 1');
  await context.close();
  assert.deepEqual(problems, []);
});

test('the results of a formula stay visible if HEX or p·q cannot show Ans', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const results = ['A = 407150,407905', 'U = 2261,94671058'];
  await openFormula(page, 'circle');
  await page.keyboard.type('360');
  // The key p·q shows the prime factors of 360 until Enter.
  await press(page, 'factors', 'equals');
  assert.deepEqual((await formulaShown(page)).slice(1), results);
  await press(page, 'factors');
  assert.deepEqual((await formulaShown(page)).slice(1), results);
  // In HEX they stand there as decimal numbers.
  await press(page, 'format', 'format', 'format');
  assert.equal(await numberFormat(page), 'HEX');
  assert.deepEqual((await formulaShown(page)).slice(1), results);
  await context.close();
  assert.deepEqual(problems, []);
});

test('the line of a formula: size of its text, name and announcement of a value', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const size = () => page.$eval('#formula', (line) => getComputedStyle(line).fontSize);
  const newFormula = async () => {
    await openFormulaTab(page, 'own');
    await page.click('[data-focus="new-formula"]');
  };
  await newFormula();
  const fullSize = await size();
  await press(page, 'clear');
  // A long formula is written smaller; the next text has the full size again.
  await openFormula(page, 'heron');
  assert.notEqual(await size(), fullSize);
  // At the start of a long value its name "a = " is shown in full.
  await page.keyboard.type('1234567890'.repeat(4));
  await page.keyboard.press('Home');
  assert.equal(await page.$eval('#input', (line) => line.scrollLeft), 0);
  await press(page, 'clear', 'clear');
  await newFormula();
  assert.equal(await size(), fullSize);
  // Screen readers hear the first value that an own formula asks for.
  await enter(page, 'B+A');
  assert.equal(await text(page, '#announcer'), 'B = ');
  await context.close();
  assert.deepEqual(problems, []);
});

test('rand as a value of a formula and rand in the formula are two numbers', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await openFormulaTab(page, 'own');
  await page.click('[data-focus="new-formula"]');
  await page.keyboard.type('A-');
  await press(page, 'random', 'equals');
  const seen = new Set();
  for (let count = 0; count < 3; count += 1) {
    await press(page, 'random', 'equals');
    seen.add(await result(page));
    await press(page, 'equals');
  }
  // Two equal numbers are possible, but not three times in a row.
  assert.notDeepEqual([...seen], ['= 0']);
  await context.close();
  assert.deepEqual(problems, []);
});

test('"?" explains every formula, and ✕ goes back to the list', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const formulas = await page.evaluate(() => {
    const { core, ui } = globalThis.Geckulator;
    return core.FORMULAS.map(({ id, area }) => ({ id, area, name: ui.texts.formulas.names[id] }));
  });
  await press(page, 'formulas');
  for (const { id, area, name } of formulas) {
    await page.click(`[data-focus="formulas-${area}"]`);
    await page.click(`[data-focus="explain-${id}"]`);
    assert.equal(await text(page, '.explanation-title'), name);
    assert.match(await text(page, '#formulas .sheet'), /So wird gerechnet.*Beispiel/s, id);
    await page.click('#formulas .view-close');
  }
  // "?" does not start the formula.
  assert.equal(await text(page, '#formula'), '');

  // The list stays where it was scrolled to.
  await page.click('[data-focus="formulas-math"]');
  const scrollTop = () => page.$eval('#formulas .scrolls', (list) => list.scrollTop);
  await page.locator('[data-focus="explain-ruleOfThree"]').scrollIntoViewIfNeeded();
  const before = await scrollTop();
  assert.ok(before > 0, 'the list is scrolled');
  await page.click('[data-focus="explain-ruleOfThree"]');
  await page.screenshot({ path: `${SCREENSHOTS}/explanation.png` });
  await page.click('#formulas .view-close');
  assert.equal(await scrollTop(), before);

  // With the keyboard the focus goes from "?" to ✕ and back.
  const focused = () => page.evaluate(() => document.activeElement.className);
  await page.focus('[data-focus="explain-ruleOfThree"]');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  assert.match(await focused(), /view-close/);
  await page.keyboard.press('Enter');
  assert.match(await focused(), /entry-help/);

  // Closing the view forgets the explanation.
  await page.click('[data-focus="explain-pq"]');
  await page.keyboard.press('Escape');
  assert.equal(await isHidden(page, '#formulas'), true);
  await press(page, 'formulas');
  assert.equal(await page.locator('.explanation-title').count(), 0);
  await context.close();
  assert.deepEqual(problems, []);
});

test('in SCI, formulas and results have no "×10⁰"', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'SCI');
  assert.equal(await calculate(page, 'digit5'), '5');
  await openFormula(page, 'triangle');
  await enter(page, '3');
  assert.deepEqual(await formulaShown(page), ['A = 3·h ÷ 2', 'h = ', '']);
  await enter(page, '4');
  assert.deepEqual(await formulaShown(page), ['A = 3·4 ÷ 2', '', 'A = 6']);
  await context.close();
  assert.deepEqual(problems, []);
});

test('HEX: digit keys, marks, locked keys and errors', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await press(page, 'format', 'format', 'format');
  assert.equal(await numberFormat(page), 'HEX');
  assert.equal(await page.getAttribute('[data-key="comma"]', 'aria-disabled'), 'true');
  // In HEX the digit keys type hexadecimal digits.
  assert.equal(await calculate(page, 'hexF', 'hexF', 'add', 'digit1'), '0x100');
  assert.equal(await typeAndEnter(page, '7/2'), 'HEX nur für ganze Zahlen');
  await page.keyboard.press('Escape');
  await page.keyboard.type('1f');
  await press(page, 'format');
  assert.equal(await numberFormat(page), 'NORM');
  assert.equal(await input(page), '0x1F');
  assert.equal(await result(page), '31');
  // The page from below stays for the digits and is locked outside of HEX.
  await swipe(page, SWIPES.complex);
  assert.equal(await page.getAttribute('[data-key="hexA"]', 'aria-disabled'), 'true');
  await context.close();
  assert.deepEqual(problems, []);
});

test('a formula of the user: typed, kept after a reload, used last first', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await openFormulaTab(page, 'own');
  await page.click('[data-focus="new-formula"]');
  assert.equal(await text(page, '[data-key="equals"]'), 'OK');
  await enter(page, '2+3');
  assert.equal(await result(page), 'Formel braucht eine Variable: A–D, X, Y');
  await press(page, 'clear');
  await openFormulaTab(page, 'own');
  await page.click('[data-focus="new-formula"]');
  await enter(page, 'X^2+A');
  assert.deepEqual(await formulaShown(page), ['X^2+A', 'X = ', '']);
  await enter(page, '3');
  await enter(page, '1');
  assert.deepEqual(await formulaShown(page), ['3^2+1', '', '= 10']);
  await page.reload();
  const ownFormulas = () => page.locator('.formula-own').allTextContents();
  await openFormulaTab(page, 'own');
  assert.deepEqual(await ownFormulas(), ['X^2+A']);
  await page.click('[data-focus="new-formula"]');
  await enter(page, 'A+1');
  await openFormulaTab(page, 'own');
  assert.deepEqual(await ownFormulas(), ['A+1', 'X^2+A']);
  // The older one is used again and comes first.
  await page.click('[data-focus="own-1"]');
  await openFormulaTab(page, 'own');
  assert.deepEqual(await ownFormulas(), ['X^2+A', 'A+1']);
  await page.screenshot({ path: `${SCREENSHOTS}/own-formula.png` });
  await page.locator('#formulas .entry-remove').first().click();
  assert.deepEqual(await ownFormulas(), ['A+1']);
  await context.close();
  assert.deepEqual(problems, []);
});

// --- Sizes and colours ---

// Everything visible without scrolling, labels not cut off, keys big enough.
function measure(page) {
  return page.evaluate(() => {
    const root = document.scrollingElement;
    const keys = [...document.querySelectorAll('.app .key')];
    const problems = [];
    for (const key of keys) {
      const box = key.getBoundingClientRect();
      if (box.bottom > window.innerHeight || box.right > window.innerWidth || box.top < 0) {
        problems.push(`${key.dataset.key} is outside`);
      }
      if (box.width < 40 || box.height < 40) {
        problems.push(`${key.dataset.key} is only ${box.width} x ${box.height}`);
      }
      if (key.scrollWidth > key.clientWidth) {
        problems.push(`${key.dataset.key}: label cut off`);
      }
    }
    return {
      scrolls: root.scrollHeight > window.innerHeight || root.scrollWidth > window.innerWidth,
      keys: keys.length,
      problems,
    };
  });
}

for (const [name, size] of Object.entries(SIZES)) {
  for (const scheme of ['light', 'dark']) {
    test(`layout ${name} ${scheme}`, async () => {
      const { context, page, problems } = await open(FILE_URL, {
        viewport: size,
        colorScheme: scheme,
      });
      await press(page, 'open', 'digit3', 'add', 'digit4', 'i', 'close', 'divide', 'digit7');
      const measured = await measure(page);
      assert.equal(measured.scrolls, false, 'no scrolling');
      // 6 keys in the top row, 18 in the middle field and 20 below.
      assert.equal(measured.keys, 44);
      assert.deepEqual(measured.problems, []);
      await page.screenshot({ path: `${SCREENSHOTS}/${name}-${scheme}.png` });
      for (const [pageId, [dx, dy]] of Object.entries(SWIPES)) {
        await swipe(page, [dx, dy]);
        const onPage = await measure(page);
        assert.equal(onPage.scrolls, false, `no scrolling on ${pageId}`);
        assert.deepEqual(onPage.problems, [], pageId);
        await page.screenshot({ path: `${SCREENSHOTS}/${name}-${scheme}-${pageId}.png` });
        // Back to the start page.
        await swipe(page, [-dx, -dy]);
      }
      for (const view of ['constants', 'history', 'formulas', 'guide']) {
        await press(page, view);
        assert.equal((await measure(page)).scrolls, false, `no scrolling with ${view}`);
        await page.screenshot({ path: `${SCREENSHOTS}/${name}-${scheme}-${view}.png` });
        await page.click(`#${view} .view-close`);
      }
      await context.close();
      assert.deepEqual(problems, []);
    });
  }
}

test('every key is a button with a name for screen readers', async () => {
  const { context, page } = await open(FILE_URL);
  const countUnnamed = () => page.$$eval('.key', (keys) =>
    keys.filter((key) => key.tagName !== 'BUTTON' || !key.getAttribute('aria-label')).length,
  );
  assert.equal(await countUnnamed(), 0);
  for (const [dx, dy] of Object.values(SWIPES)) {
    await swipe(page, [dx, dy]);
    assert.equal(await countUnnamed(), 0);
    await swipe(page, [-dx, -dy]);
  }
  await context.close();
});

test('long results stay inside the display', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'angle', 'digit2', 'arcsin', 'equals');
  await press(page, 'clear', 'i', 'sqrt', 'equals');
  const overflow = await page.$eval('#result', (element) => ({
    wide: element.scrollWidth > element.clientWidth,
    high: element.scrollHeight > element.clientHeight,
  }));
  assert.deepEqual(overflow, { wide: false, high: false });
  await page.screenshot({ path: `${SCREENSHOTS}/long-result.png` });
  await context.close();
});

// --- Offline, updates, storage ---

test('works offline and keeps variables after a reload', async () => {
  const ownServer = await startServer(ROOT);
  const { context, page, problems } = await open(ownServer.url);
  await waitForServiceWorker(page);
  await press(page, 'digit1', 'digit2', 'store', 'variableB', 'angle');
  // The server is gone and the network is off.
  await ownServer.close();
  await context.setOffline(true);
  await page.reload();
  assert.equal(await angleMode(page), 'RAD');
  assert.equal(await calculate(page, 'variableB', 'multiply', 'digit2'), '24');
  await press(page, 'history');
  assert.equal(await page.locator('.entry').count(), 2);
  await context.close();
  assert.deepEqual(problems, []);
});

test('works offline although the server names a header of the request in "Vary"', async (t) => {
  const ownServer = await startServer(ROOT, { vary: 'Accept' });
  t.after(() => ownServer.close());
  const { context, page, problems } = await open(ownServer.url);
  await waitForServiceWorker(page);
  await ownServer.close();
  await context.setOffline(true);
  await page.reload();
  assert.equal(await calculate(page, 'digit1', 'add', 'digit2'), '3');
  await context.close();
  assert.deepEqual(problems, []);
});

test('the service worker of a copy above the folder is no new version', async (t) => {
  const ownServer = await startServer(ROOT, { copyAbove: true });
  t.after(() => ownServer.close());
  const { context, page, problems } = await open(ownServer.urlAbove);
  await waitForServiceWorker(page);
  // At the first visit of the folder, the worker above controls it until the own one is ready.
  await page.goto(ownServer.url);
  await page.waitForFunction(
    (script) => navigator.serviceWorker.controller.scriptURL === script,
    `${ownServer.url}service-worker.js`,
  );
  assert.equal(await isHidden(page, '#update'), true);
  await context.close();
  assert.deepEqual(problems, []);
});

test('offers a new version and loads it on request', async () => {
  const ownServer = await startServer(ROOT);
  const { context, page, problems } = await open(ownServer.url);
  await waitForServiceWorker(page);
  assert.equal(await isHidden(page, '#update'), true);
  ownServer.publish('next-release');
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.waitForSelector('#update:not([hidden])');
  assert.match(await text(page, '#update'), /Neue Version verfügbar/);
  assert.equal(await page.$('meta[name="test-version"]'), null, 'still the old page');
  await page.screenshot({ path: `${SCREENSHOTS}/update.png` });
  await Promise.all([page.waitForEvent('load'), page.click('#update-button')]);
  await waitForServiceWorker(page);
  assert.equal(await page.getAttribute('meta[name="test-version"]', 'content'), 'next-release');
  assert.deepEqual(await page.evaluate(() => caches.keys()), ['geckulator-next-release']);
  assert.equal(await isHidden(page, '#update'), true);
  await context.close();
  await ownServer.close();
  assert.deepEqual(problems, []);
});

test('an app that stays open looks for a new version at most once a day', async () => {
  const ownServer = await startServer(ROOT);
  const context = await browser.newContext({ viewport: PHONE, locale: LOCALE });
  // Counts how often the page itself asks for a new version.
  await context.addInitScript(() => {
    window.updateChecks = 0;
    const update = ServiceWorkerRegistration.prototype.update;
    ServiceWorkerRegistration.prototype.update = function countedUpdate() {
      window.updateChecks += 1;
      return update.call(this);
    };
  });
  const page = await context.newPage();
  // The clock of the page is set by hand.
  const start = new Date('2027-01-01T08:00:00');
  const later = (hours, minutes) =>
    new Date(start.getTime() + (hours * 60 + minutes) * 60 * 1000);
  await page.clock.install({ time: start });
  await page.goto(ownServer.url);
  await waitForServiceWorker(page);
  const checks = () => page.evaluate(() => window.updateChecks);
  const comeBack = () =>
    page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  // The app was in the background and its timers stood still.
  await page.clock.setSystemTime(later(23, 59));
  await comeBack();
  assert.equal(await checks(), 0, 'not before a day has passed');
  await page.clock.setSystemTime(later(24, 1));
  await comeBack();
  assert.equal(await checks(), 1, 'when it comes back after a day');
  await comeBack();
  assert.equal(await checks(), 1, 'and only once');
  // An app that stays in front looks by its timer.
  await page.clock.fastForward('24:00:00');
  assert.equal(await checks(), 2, 'again a day later');
  await context.close();
  await ownServer.close();
});

test('starts with defaults if the storage is broken', async () => {
  const { context, page, problems } = await open(FILE_URL, {
    initScript: () => localStorage.setItem('geckulator', '{broken'),
  });
  assert.equal(await angleMode(page), 'DEG');
  assert.equal(await calculate(page, 'digit2', 'add', 'digit2'), '4');
  await context.close();
  assert.deepEqual(problems, []);
});

test('works if the storage is blocked', async () => {
  const { context, page, problems } = await open(FILE_URL, {
    initScript: () => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    },
  });
  assert.equal(await calculate(page, 'digit2', 'add', 'digit3'), '5');
  await press(page, 'store', 'variableA');
  assert.equal(await calculate(page, 'variableA'), '5');
  await context.close();
  assert.deepEqual(problems, []);
});

// --- Legal notice and privacy policy ---

// The heading of each page and its file.
const LEGAL_PAGES = [
  ['Impressum', 'legal/impressum.html'],
  ['Datenschutz', 'legal/privacy.html'],
];

// Text, address and target of the links that a selector finds.
function linksOf(page, selector) {
  return page.$$eval(selector, (links) =>
    links.map((link) => [link.textContent, link.getAttribute('href'), link.target]),
  );
}

test('the links to the legal pages stand below the calculator and in the guide', async () => {
  const { context, page, problems } = await open(server.url);
  const expected = LEGAL_PAGES.map(([name, file]) => [name, file, '_blank']);
  assert.deepEqual(await linksOf(page, '.legal-links a'), expected);
  const places = await page.evaluate(() => ({
    calculatorBottom: document.querySelector('.app').getBoundingClientRect().bottom,
    linksTop: document.querySelector('.legal-links').getBoundingClientRect().top,
    linksBottom: document.querySelector('.legal-links').getBoundingClientRect().bottom,
    windowHeight: window.innerHeight,
  }));
  assert.equal(places.linksTop >= places.calculatorBottom, true, 'below the calculator');
  assert.equal(places.linksBottom <= places.windowHeight, true, 'seen without scrolling');
  await openGuide(page, 'tabInfo');
  assert.deepEqual(await linksOf(page, '#guide a[href^="legal/"]'), expected);
  await context.close();
  // In another language only the texts of the links change.
  const english = await open(server.url, { locale: 'en-US' });
  const texts = (await linksOf(english.page, '.legal-links a')).map(([name]) => name);
  assert.deepEqual(texts, ['Legal notice', 'Privacy']);
  await english.context.close();
  assert.deepEqual([...problems, ...english.problems], []);
});

test('the legal pages load offline too and lead back to the calculator', async () => {
  const ownServer = await startServer(ROOT);
  const { context, page, problems } = await open(ownServer.url);
  await waitForServiceWorker(page);
  // The server is gone and the network is off.
  await ownServer.close();
  await context.setOffline(true);
  for (const [name, file] of LEGAL_PAGES) {
    await page.goto(ownServer.url + file);
    assert.equal(await text(page, 'h1'), name);
    const links = (await linksOf(page, 'footer a')).map(([, address]) => address);
    assert.deepEqual(links, ['../index.html', 'impressum.html', 'privacy.html']);
  }
  await page.screenshot({ path: `${SCREENSHOTS}/privacy.png` });
  await page.click('footer a');
  await page.waitForSelector('[data-key="digit7"]');
  await context.close();
  assert.deepEqual(problems, []);
});

// --- Installing ---

test('Chrome: the install tab offers installing after beforeinstallprompt', async () => {
  const { context, page, problems } = await open(server.url);
  await openGuide(page, 'tabInstall');
  const button = page.locator('#guide .view-button');
  assert.equal(await button.count(), 0);
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    event.prompt = () => {
      window.promptWasCalled = true;
    };
    window.dispatchEvent(event);
  });
  await button.click();
  assert.equal(await page.evaluate(() => window.promptWasCalled), true);
  assert.equal(await button.count(), 0);
  await context.close();
  assert.deepEqual(problems, []);
});

// Removes the event of Chrome, as in Safari and Firefox.
function removeInstallPrompt() {
  delete window.onbeforeinstallprompt;
  delete Window.prototype.onbeforeinstallprompt;
}

const IPHONE_USER_AGENT = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) ' +
  'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

test('iPhone and other browsers get a short help', async () => {
  for (const [userAgent, expected, name] of [
    [IPHONE_USER_AGENT, /Zum Home-Bildschirm/, 'install-iphone'],
    [undefined, /Im Menü des Browsers/, 'install-other'],
  ]) {
    const options = { initScript: removeInstallPrompt };
    if (userAgent) {
      options.userAgent = userAgent;
    }
    const { context, page, problems } = await open(server.url, options);
    assert.equal(await page.evaluate(() => 'onbeforeinstallprompt' in window), false);
    await openGuide(page, 'tabInstall');
    assert.match(await text(page, '#guide .view-content'), expected);
    await page.screenshot({ path: `${SCREENSHOTS}/${name}.png` });
    await context.close();
    assert.deepEqual(problems, []);
  }
});

test('the installed app offers no installing', async () => {
  const standalone = () => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) => {
      if (query === '(display-mode: standalone)') {
        return { matches: true, addEventListener() {} };
      }
      return original(query);
    };
  };
  const { context, page } = await open(server.url, { initScript: standalone });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeinstallprompt')));
  await openGuide(page, 'tabInstall');
  assert.match(await text(page, '#guide .view-content'), /bereits als App installiert/);
  assert.equal(await page.locator('#guide .view-button').count(), 0);
  await context.close();
});
