/*
 * Geckulator - tool: renders the logo as PNG files
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: writes icons/icon-192.png and icons/icon-512.png from icons/gecko.svg,
 * with Chrome (Playwright). Run after changes of the logo:
 *   node tools/render-icons.js
 * Not here: not part of the app.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ICONS = path.join(__dirname, '..', 'icons');

// Draws the SVG at this size and saves it as PNG.
async function render(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  const image = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  await page.setContent(`<body style="margin:0"><img src="${image}" width="${size}"></body>`);
  await page.locator('img').screenshot({ path: path.join(ICONS, `icon-${size}.png`) });
}

async function main() {
  const svg = fs.readFileSync(path.join(ICONS, 'gecko.svg'), 'utf8');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const page = await browser.newPage();
  for (const size of [192, 512]) {
    await render(page, svg, size);
  }
  await browser.close();
}

main();
