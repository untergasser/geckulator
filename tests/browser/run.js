/*
 * Geckulator - browser tests in a real Chromium (Chrome)
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: starting over file:// and http, every key, calculations with the keys and
 * the computer keyboard, screen sizes in light and dark, offline use, new
 * versions, installing and a broken storage.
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
const SHOTS = process.env.SCREENSHOTS || path.join(ROOT, 'test-results');
const PHONE = { width: 360, height: 640 };
const CHANNEL = process.env.BROWSER_CHANNEL || 'chrome';
// The app takes the language of the browser; these tests expect German texts.
const LOCALE = 'de-DE';
const SIZES = {
  phone: PHONE,
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
};

let browser = null;
let server = null;

test.before(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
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
const panelTitle = (page) => text(page, '#panel-title');
const angleMode = (page) => text(page, '[data-key="angle"]');
const isHidden = (page, selector) => page.$eval(selector, (element) => element.hidden);

// Which block of ui.keys every key belongs to.
function blocksOfKeys(page) {
  return page.evaluate(() => {
    const blocks = {};
    for (const [block, keys] of Object.entries(globalThis.Geckulator.ui.keys)) {
      for (const key of keys) {
        blocks[key.id] = block;
      }
    }
    return blocks;
  });
}

// Presses keys by their id; opens "Mehr" or "hyp" first if the key is there.
async function press(page, ...ids) {
  const blocks = await blocksOfKeys(page);
  for (const id of ids) {
    const block = blocks[id];
    if (block === 'more' || block === 'hyp') {
      await page.click(`[data-key="${block}"]`);
      await page.click(`#panel [data-key="${id}"]`);
    } else {
      await page.click(`[data-key="${id}"]`);
    }
  }
}

const digits = (number) => [...String(number)].map((digit) => `digit${digit}`);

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
  await page.click('#install');
  assert.match(await text(page, '#panel-body'), /nicht installieren/);
  const link = await page.getAttribute('#panel-body a', 'href');
  assert.equal(link, 'https://untergasser.github.io/geckulator/');
  await page.screenshot({ path: `${SHOTS}/install-file.png` });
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
  const cdp = await context.newCDPSession(page);
  const manifest = await cdp.send('Page.getAppManifest');
  assert.equal(manifest.url, `${server.url}manifest.webmanifest`);
  assert.deepEqual(manifest.errors, []);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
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
  [['digit2', 'power', 'digit1', 'digit0'], '2^10', '1024'],
  [['sqrt', 'digit9'], '√(9', '3'],
  [['digit5', 'square'], '5²', '25'],
  [['digit5', 'digit0', 'percent'], '50%', '0,5'],
  [['sin', ...digits(30)], 'sin(30', '0,5'],
  [['cos', ...digits(60)], 'cos(60', '0,5'],
  [['tan', ...digits(45)], 'tan(45', '1'],
  [['ln', 'e'], 'ln(e', '1'],
  [['log', ...digits(1000)], 'log(1000', '3'],
  [['digit9', 'delete'], '', ''],
  [['digit9', 'clear'], '', ''],
  [['arcsin', 'digit0', 'comma', 'digit5'], 'arcsin(0,5', '30'],
  [['arccos', 'digit0', 'comma', 'digit5'], 'arccos(0,5', '60'],
  [['arctan', 'digit1'], 'arctan(1', '45'],
  [['exp', 'digit1'], 'e^(1', '2,71828182846'],
  [['exp10', 'digit2'], '10^(2', '100'],
  [['digit4', 'reciprocal'], '4⁻¹', '0,25'],
  [['digit2', 'cube'], '2³', '8'],
  [['cbrt', 'digit8'], '³√(8', '2'],
  [['digit3', 'root', 'digit8'], '3ˣ√8', '2'],
  [['digit5', 'factorial'], '5!', '120'],
  [['digit5', 'combinations', 'digit2'], '5nCr2', '10'],
  [['digit5', 'permutations', 'digit2'], '5nPr2', '20'],
  [['i', 'multiply', 'i'], 'i×i', '-1'],
  [['digit5', 'polar', 'digit9', 'digit0'], '5∠90', '5i'],
  [['abs', 'digit3', 'add', 'digit4', 'i'], 'abs(3+4i', '5'],
  [['arg', 'i'], 'arg(i', '90'],
  [['conj', 'i'], 'konj(i', '-i'],
  [['pi'], 'π', '3,14159265359'],
  [['e'], 'e', '2,71828182846'],
  [['re', 'digit3', 'add', 'digit4', 'i'], 'Re(3+4i', '3'],
  [['im', 'digit3', 'add', 'digit4', 'i'], 'Im(3+4i', '4'],
  [['digit6', 'equals', 'ans'], 'Ans', '6'],
  [['variableA'], 'A', 'Leere Variable: A'],
  [['variableB'], 'B', 'Leere Variable: B'],
  [['variableC'], 'C', 'Leere Variable: C'],
  [['variableD'], 'D', 'Leere Variable: D'],
  [['variableX'], 'X', 'Leere Variable: X'],
  [['variableY'], 'Y', 'Leere Variable: Y'],
  [['sinh', 'digit1'], 'sinh(1', '1,17520119364'],
  [['cosh', 'digit0'], 'cosh(0', '1'],
  [['tanh', 'digit0'], 'tanh(0', '0'],
  [['arsinh', 'digit0'], 'arsinh(0', '0'],
  [['arcosh', 'digit1'], 'arcosh(1', '0'],
  [['artanh', 'digit0'], 'artanh(0', '0'],
];

// Keys without input, checked one by one below.
const SPECIAL_KEYS = [
  'menu', 'more', 'hyp', 'angle', 'format', 'memoryRecall', 'memoryStore', 'memoryAdd',
  'memorySubtract', 'memoryClear', 'complexFormat', 'store', 'recall', 'equals', 'constants',
];

test('every key has its effect', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const all = Object.keys(await blocksOfKeys(page));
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

test('menu, modes, memory and variables', async () => {
  const { context, page, problems } = await open(FILE_URL);

  await press(page, 'more');
  assert.equal(await panelTitle(page), 'Mehr');
  await page.keyboard.press('Escape');
  await press(page, 'hyp');
  assert.equal(await panelTitle(page), 'Hyperbelfunktionen');
  await page.click('#panel-close');
  for (const [index, title] of ['Verlauf', 'Variablen', 'Einstellungen'].entries()) {
    await press(page, 'menu');
    assert.equal(await panelTitle(page), 'Menü');
    await page.locator('.menu-item').nth(index).click();
    assert.equal(await panelTitle(page), title);
    await page.click('#panel-close');
  }

  assert.equal(await angleMode(page), 'DEG');
  await press(page, 'angle');
  assert.equal(await angleMode(page), 'RAD');
  assert.equal(await calculate(page, 'sin', 'pi'), '0');
  await press(page, 'angle');
  assert.equal(await angleMode(page), 'DEG');

  assert.equal(await calculate(page, ...digits(1234)), '1234');
  await press(page, 'format');
  assert.equal(await text(page, '#indicator-format'), 'SCI');
  assert.equal(await result(page), '1,234×10^3');
  await press(page, 'format');
  assert.equal(await text(page, '#indicator-format'), 'ENG');
  await press(page, 'format');
  assert.equal(await text(page, '#indicator-format'), '');

  await press(page, 'complexFormat');
  assert.equal(await text(page, '#indicator-complex'), 'r∠φ');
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
  assert.equal(await panelTitle(page), 'Speichern in');
  await page.click('#panel .choice >> text="A"');
  assert.equal(await result(page), '42');
  assert.equal(await calculate(page, 'variableA', 'add', 'digit1'), '43');
  await press(page, 'recall');
  assert.equal(await panelTitle(page), 'Variablen');
  assert.match(await text(page, '#panel-body'), /A42/);
  await page.screenshot({ path: `${SHOTS}/variables.png` });
  await page.locator('.entry-main').first().click();
  assert.equal(await input(page), 'A');
  await context.close();
  assert.deepEqual(problems, []);
});

test('history: tap to reuse, delete one or all', async () => {
  const { context, page, problems } = await open(FILE_URL);
  await calculate(page, 'digit1', 'add', 'digit1');
  await calculate(page, 'digit2', 'multiply', 'digit3');
  await press(page, 'menu');
  await page.locator('.menu-item').first().click();
  assert.equal(await page.locator('.entry').count(), 2);
  await page.screenshot({ path: `${SHOTS}/history.png` });
  await page.locator('.entry-main').nth(1).click();
  assert.equal(await input(page), '1+1');
  await press(page, 'menu');
  await page.locator('.menu-item').first().click();
  await page.locator('.entry-remove').first().click();
  assert.equal(await page.locator('.entry').count(), 1);
  await page.click('.panel-button');
  assert.match(await text(page, '#panel-body'), /Noch nichts berechnet/);
  await context.close();
  assert.deepEqual(problems, []);
});

test('settings panel changes the modes', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'menu');
  await page.locator('.menu-item').nth(2).click();
  await page.click('.choice[data-value="RAD"]');
  assert.equal(await page.getAttribute('.choice[data-value="RAD"]', 'aria-pressed'), 'true');
  assert.equal(await angleMode(page), 'RAD');
  await page.screenshot({ path: `${SHOTS}/settings.png` });
  await context.close();
});

// --- Calculations of the specification ---

test('table values with the keys', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const deg = [
    [['sin', ...digits(30)], '0,5'],
    [['cos', ...digits(90)], '0'],
    [['sin', ...digits(180)], '0'],
    [['arcsin', 'digit0', 'comma', 'digit5'], '30'],
    [['tan', ...digits(90)], 'tan ist hier nicht definiert'],
  ];
  for (const [ids, expected] of deg) {
    assert.equal(await calculate(page, ...ids), expected, ids.join(' '));
  }
  await press(page, 'angle');
  const rad = [
    [['digit0', 'comma', 'digit1', 'add', 'digit0', 'comma', 'digit2'], '0,3'],
    [['subtract', 'digit2', 'square'], '-4'],
    [['digit2', 'sign', 'square'], '-4'],
    [['digit2', 'power', 'digit3', 'power', 'digit2'], '512'],
    [['digit6', 'divide', 'digit2', 'open', 'digit1', 'add', 'digit2', 'close'], '9'],
    [['digit1', 'divide', 'digit2', 'pi'], '1,57079632679'],
    [['digit2', 'digit0', 'digit0', 'add', 'digit1', 'digit0', 'percent'], '220'],
    [['sqrt', 'subtract', 'digit4'], '2i'],
    [['cbrt', 'subtract', 'digit8'], '-2'],
    [['open', 'subtract', 'digit8', 'close', 'power', 'open', 'digit1', 'divide', 'digit3'],
      '1+1,73205080757i'],
    [['sqrt', 'i'], '0,707106781187+0,707106781187i'],
    [['open', 'digit3', 'add', 'digit4', 'i', 'close', 'multiply', 'open', 'digit1', 'subtract',
      'digit2', 'i'], '11-2i'],
    [['exp', 'i', 'pi'], '-1'],
    [['i', 'power', 'i'], '0,207879576351'],
    [['ln', 'subtract', 'digit1'], '3,14159265359i'],
    [['log', ...digits(100)], '2'],
    [['digit1', 'digit7', 'digit0', 'factorial'], '7,25741561531×10^306'],
    [['sin', 'pi'], '0'],
    [['arcsin', 'digit2'], '1,57079632679-1,31695789692i'],
    [['digit1', 'exponent', 'subtract', 'digit2', 'digit0'], '1×10^-20'],
    [['digit1', 'divide', 'digit0'], 'Division durch 0'],
    [['digit0', 'divide', 'digit0'], 'Division durch 0'],
    [['digit1', 'digit7', 'digit1', 'factorial'], 'Ergebnis ist zu groß'],
  ];
  for (const [ids, expected] of rad) {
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
  assert.equal(await input(page), 'Ans+1');
  assert.equal(await result(page), '43');
  await press(page, 'digit9');
  assert.equal(await input(page), '9');

  await press(page, 'clear', 'digit2', 'multiply', 'multiply', 'digit3', 'equals');
  assert.equal(await result(page), 'Eingabefehler');
  assert.equal(await input(page), '2××3', 'an error keeps the input');
  await page.screenshot({ path: `${SHOTS}/error.png` });
  await press(page, 'delete', 'delete', 'digit3', 'equals');
  assert.equal(await result(page), '6');
  await context.close();
});

test('table values with the computer keyboard', async () => {
  const { context, page, problems } = await open(FILE_URL);
  const cases = [
    ['0,1+0,2', '0,3'],
    ['-2^2', '-4'],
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
  await keydown(page, '√');
  await page.keyboard.type('9');
  await keydown(page, '²');
  assert.equal(await input(page), '√(9²');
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
  const third = await page.locator('.input .unit').nth(2).boundingBox();
  await page.mouse.click(third.x + 1, third.y + third.height / 2);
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
      if (box.width < 40 || (box.height < 40 && key.dataset.key !== 'menu')) {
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
      assert.equal(measured.keys, 45);
      assert.deepEqual(measured.problems, []);
      await page.screenshot({ path: `${SHOTS}/${name}-${scheme}.png` });
      await press(page, 'more');
      const cut = await page.$$eval('#panel .key', (keys) =>
        keys.filter((key) => key.scrollWidth > key.clientWidth).map((key) => key.textContent),
      );
      assert.deepEqual(cut, []);
      const panelScrolls = await page.$eval(
        '#panel-body',
        (body) => body.scrollHeight > body.clientHeight,
      );
      assert.equal(panelScrolls, false, 'the panel "Mehr" fits');
      await page.screenshot({ path: `${SHOTS}/${name}-${scheme}-more.png` });
      await context.close();
      assert.deepEqual(problems, []);
    });
  }
}

test('every key is a button with a name for screen readers', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'more');
  const unnamed = await page.$$eval('.key', (keys) =>
    keys.filter((key) => key.tagName !== 'BUTTON' || !key.getAttribute('aria-label')).length,
  );
  assert.equal(unnamed, 0);
  await context.close();
});

test('long results stay inside the display', async () => {
  const { context, page } = await open(FILE_URL);
  await press(page, 'angle', 'arcsin', 'digit2', 'equals');
  await press(page, 'clear', 'sqrt', 'i', 'equals');
  const overflow = await page.$eval('#result', (element) => ({
    wide: element.scrollWidth > element.clientWidth,
    high: element.scrollHeight > element.clientHeight,
  }));
  assert.deepEqual(overflow, { wide: false, high: false });
  await page.screenshot({ path: `${SHOTS}/long-result.png` });
  await context.close();
});

// --- Offline, updates, storage ---

test('works offline and keeps variables after a reload', async () => {
  const own = await startServer(ROOT);
  const { context, page, problems } = await open(own.url);
  await waitForServiceWorker(page);
  await press(page, 'digit1', 'digit2', 'store');
  await page.click('#panel .choice >> text="B"');
  await press(page, 'angle');
  // The server is gone and the network is off.
  await own.close();
  await context.setOffline(true);
  await page.reload();
  assert.equal(await angleMode(page), 'RAD');
  assert.equal(await calculate(page, 'variableB', 'multiply', 'digit2'), '24');
  await press(page, 'menu');
  await page.locator('.menu-item').first().click();
  assert.equal(await page.locator('.entry').count(), 2);
  await context.close();
  assert.deepEqual(problems, []);
});

test('offers a new version and loads it on request', async () => {
  const own = await startServer(ROOT);
  const { context, page, problems } = await open(own.url);
  await waitForServiceWorker(page);
  assert.equal(await isHidden(page, '#update'), true);
  own.publish('next-release');
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.waitForSelector('#update:not([hidden])');
  assert.match(await text(page, '#update'), /Neue Version verfügbar/);
  assert.equal(await page.$('meta[name="test-version"]'), null, 'still the old page');
  await page.screenshot({ path: `${SHOTS}/update.png` });
  await Promise.all([page.waitForEvent('load'), page.click('#update-button')]);
  await waitForServiceWorker(page);
  assert.equal(await page.getAttribute('meta[name="test-version"]', 'content'), 'next-release');
  assert.deepEqual(await page.evaluate(() => caches.keys()), ['geckulator-next-release']);
  assert.equal(await isHidden(page, '#update'), true);
  await context.close();
  await own.close();
  assert.deepEqual(problems, []);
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
  await press(page, 'store');
  await page.click('#panel .choice >> text="A"');
  assert.equal(await calculate(page, 'variableA'), '5');
  await context.close();
  assert.deepEqual(problems, []);
});

// --- Installing ---

test('Chrome: the button appears with beforeinstallprompt', async () => {
  const { context, page, problems } = await open(server.url);
  assert.equal(await isHidden(page, '#install'), true);
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    event.prompt = () => {
      window.promptWasCalled = true;
    };
    window.dispatchEvent(event);
  });
  assert.equal(await isHidden(page, '#install'), false);
  await page.click('#install');
  assert.equal(await page.evaluate(() => window.promptWasCalled), true);
  assert.equal(await isHidden(page, '#install'), true);
  await context.close();
  assert.deepEqual(problems, []);
});

// Removes the event of Chrome, as in Safari and Firefox.
function removeInstallPrompt() {
  delete window.onbeforeinstallprompt;
  delete Window.prototype.onbeforeinstallprompt;
}

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 ' +
  '(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

test('iPhone and other browsers get a short help', async () => {
  for (const [userAgent, expected, name] of [
    [IPHONE, /Zum Home-Bildschirm/, 'install-iphone'],
    [undefined, /Im Menü des Browsers/, 'install-other'],
  ]) {
    const options = { initScript: removeInstallPrompt };
    if (userAgent) {
      options.userAgent = userAgent;
    }
    const { context, page, problems } = await open(server.url, options);
    assert.equal(await page.evaluate(() => 'onbeforeinstallprompt' in window), false);
    assert.equal(await isHidden(page, '#install'), false);
    await page.click('#install');
    assert.match(await text(page, '#panel-body'), expected);
    await page.screenshot({ path: `${SHOTS}/${name}.png` });
    await context.close();
    assert.deepEqual(problems, []);
  }
});

test('the installed app has no button "Installieren"', async () => {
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
  assert.equal(await isHidden(page, '#install'), true);
  await context.close();
});
