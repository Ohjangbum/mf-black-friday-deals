// shots.mjs — DealHawk screenshots + interaction test (repo tooling, not handed in).
// Serves nothing itself: run while `node serve.ts` is serving app/ on
// http://localhost:8080. Checks that search, every filter and the sort actually
// change what the list shows, that a deal page renders with a working store
// link, and that no page logs an error — then saves the 4 screenshots for
// screenshots/. Fails loudly on any page error or failed check.
// Usage: node shots.mjs

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEALS } from './app/data.js';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/.npm/_npx/fd3bca3c548369c0/node_modules/playwright-core');

const repo = fileURLToPath(new URL('.', import.meta.url));
const shotsDir = join(repo, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const BASE = 'http://localhost:8080';
const TOTAL = DEALS.length;
const topDeal = [...DEALS].sort((a, b) => {
  const pa = a.usual > a.sale ? (a.usual - a.sale) / a.usual : 0;
  const pb = b.usual > b.sale ? (b.usual - b.sale) / b.usual : 0;
  return pb - pa;
})[0];

const errors = [];
const failures = [];
function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) failures.push(name);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  page.on('pageerror', (err) => errors.push('list: ' + err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('list: console: ' + msg.text());
  });
  await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const countText = await page.textContent('#result-count');
  check('list shows all deals', countText.includes(`Showing ${TOTAL} of ${TOTAL} deals`), countText);
  const cardCount = await page.locator('.card').count();
  check('cards rendered', cardCount > 10, `${cardCount} cards`);
  const statText = await page.textContent('#stats');
  check('stats strip shows deal count', statText.includes(String(TOTAL)), statText.trim().slice(0, 80));

  // Search narrows the list.
  await page.fill('#search', 'dyson');
  await page.waitForTimeout(300);
  const searchCount = await page.locator('.card').count();
  const searchTitles = await page.locator('.card h3').allTextContents();
  check('search "dyson" narrows list', searchCount > 0 && searchCount < TOTAL && searchTitles.every((t) => t.toLowerCase().includes('dyson')), `${searchCount} cards`);
  await page.fill('#search', '');
  await page.waitForTimeout(300);

  // Category filter: only Kitchen cards remain.
  await page.selectOption('#category', 'Kitchen');
  await page.waitForTimeout(300);
  const kitchenCats = await page.locator('.card .category').allTextContents();
  check('category filter Kitchen', kitchenCats.length > 0 && kitchenCats.every((c) => c === 'Kitchen'), `${kitchenCats.length} cards`);
  await page.selectOption('#category', '');
  await page.waitForTimeout(300);

  // Store filter: only that store's cards remain.
  const storeValue = DEALS.find((d) => d.store !== 'Amazon')?.store || 'Amazon';
  await page.selectOption('#store', storeValue);
  await page.waitForTimeout(300);
  const storeNames = await page.locator('.card .store').allTextContents();
  check(`store filter ${storeValue}`, storeNames.length > 0 && storeNames.every((s) => s.toUpperCase() === storeValue.toUpperCase()), `${storeNames.length} cards`);
  await page.selectOption('#store', '');
  await page.waitForTimeout(300);

  // Discount filter: every visible card is 50% off or more.
  await page.selectOption('#discount', '50');
  await page.waitForTimeout(300);
  const pcts = await page.locator('.card .pct').allTextContents();
  const pctNums = pcts.map((t) => Number(t.replace(/[^0-9]/g, '')));
  check('discount filter 50%+', pctNums.length > 0 && pctNums.every((n) => n >= 50), `${pctNums.length} cards, min ${Math.min(...pctNums)}%`);
  await page.selectOption('#discount', '0');
  await page.waitForTimeout(300);

  // Sort by lowest price: first card is the cheapest.
  await page.selectOption('#sort', 'price-low');
  await page.waitForTimeout(300);
  const saleTexts = await page.locator('.card .sale').allTextContents();
  const sales = saleTexts.map((t) => Number(t.replace(/[^0-9.]/g, '')));
  check('sort price-low', sales.length > 1 && sales[0] <= sales[1], `first $${sales[0]}, second $${sales[1]}`);
  await page.selectOption('#sort', 'discount');
  await page.waitForTimeout(300);

  // Cover: the full list, biggest discount first.
  await page.screenshot({ path: join(shotsDir, '1-deals.jpg'), type: 'jpeg', quality: 80 });
  console.log('saved 1-deals.jpg');

  // Filtered view: 50%+ deals, for the fourth screenshot.
  await page.selectOption('#discount', '50');
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(shotsDir, '4-filtered.jpg'), type: 'jpeg', quality: 80 });
  console.log('saved 4-filtered.jpg');
  await page.close();

  // Deal detail page (taller viewport so the price breakdown and the store
  // link button are visible, not below the fold).
  const detail = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  detail.on('pageerror', (err) => errors.push('detail: ' + err.message));
  detail.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('detail: console: ' + msg.text());
  });
  await detail.goto(`${BASE}/#/deal/${topDeal.id}`, { waitUntil: 'networkidle' });
  await detail.waitForTimeout(500);
  const detailTitle = await detail.textContent('.detail h2');
  check('detail page renders top deal', detailTitle && detailTitle.includes(topDeal.product.split(' ').slice(0, 3).join(' ')), detailTitle);
  const ctaHref = await detail.getAttribute('.detail .cta', 'href');
  check('detail store link is a real store URL', typeof ctaHref === 'string' && /^https:\/\/(www\.|shop\.)?(amazon|bestbuy|walmart|homedepot|lowes|macys|samsonite)\.com/.test(ctaHref), ctaHref);
  await detail.screenshot({ path: join(shotsDir, '2-deal.jpg'), type: 'jpeg', quality: 80 });
  console.log('saved 2-deal.jpg');
  await detail.close();

  // Phone list view.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  phone.on('pageerror', (err) => errors.push('phone: ' + err.message));
  phone.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('phone: console: ' + msg.text());
  });
  await phone.goto(BASE + '/#/', { waitUntil: 'networkidle' });
  await phone.waitForTimeout(500);
  const phoneCards = await phone.locator('.card').count();
  check('phone list renders cards', phoneCards > 0, `${phoneCards} cards`);
  // Scroll so the first cards show: on a phone the masthead + controls fill
  // the first screen, so an unscrolled shot would show no deals at all.
  await phone.evaluate(() => {
    document.querySelector('.card')?.scrollIntoView({ block: 'start' });
    window.scrollBy(0, -140);
  });
  await phone.waitForTimeout(300);
  await phone.screenshot({ path: join(shotsDir, '3-deals-phone.jpg'), type: 'jpeg', quality: 80 });
  console.log('saved 3-deals-phone.jpg');
  await phone.close();
} finally {
  await browser.close();
}

if (errors.length > 0) {
  console.error('PAGE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
if (failures.length > 0) {
  console.error('FAILED CHECKS:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('all screenshots ok, no page errors, all checks passed');
