// main.js — DealHawk boot, routing and filtering.
// One job: wire the controls to the deal data and render the list or one deal.
// Routes: #/ is the list, #/deal/<id> is a single deal. Search and filters
// live in the list view; changing them re-renders without a page load.

import { DEALS, LAST_CHECKED } from './data.js';
import { renderList, renderDetail } from './views.js';
import { discountPct, verdictRank } from './format.js';

const view = document.getElementById('view');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const sortSelect = document.getElementById('sort');
const chipsBox = document.getElementById('chips');
const resultCount = document.getElementById('result-count');
const statsBox = document.getElementById('stats');

const CATEGORIES = [...new Set(DEALS.map((d) => d.category))].sort();
const STORES = [...new Set(DEALS.map((d) => d.store))].sort();

function fillSelect(select, values, allLabel) {
  select.innerHTML = `<option value="">${allLabel}</option>` + values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

fillSelect(categorySelect, CATEGORIES, 'All categories');
fillSelect(storeSelect, STORES, 'All stores');

chipsBox.innerHTML = `<button class="chip" data-cat="" aria-pressed="true">All</button>` +
  CATEGORIES.map((c) => `<button class="chip" data-cat="${c}" aria-pressed="false">${c}</button>`).join('');

function renderStats() {
  const biggest = DEALS.reduce((best, d) => (discountPct(d) > discountPct(best) ? d : best), DEALS[0]);
  statsBox.innerHTML = `
    <div class="stat"><b>${DEALS.length}</b><span>verified deals</span></div>
    <div class="stat"><b>${STORES.length}</b><span>stores covered</span></div>
    <div class="stat"><b>${CATEGORIES.length}</b><span>categories</span></div>
    <div class="stat"><b>−${discountPct(biggest)}%</b><span>biggest discount</span></div>
    <div class="stat"><b>${LAST_CHECKED}</b><span>prices last checked</span></div>`;
}

function currentFilters() {
  return {
    q: searchInput.value.trim().toLowerCase(),
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number(discountSelect.value),
    sort: sortSelect.value,
  };
}

function applyFilters() {
  const f = currentFilters();
  let list = DEALS.filter((d) => {
    if (f.q && !(d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(f.q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (discountPct(d) < f.minDiscount) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale,
    verdict: (a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a),
    'price-low': (a, b) => a.sale - b.sale,
    'price-high': (a, b) => b.sale - a.sale,
    name: (a, b) => a.product.localeCompare(b.product),
  };
  list = [...list].sort(by[f.sort] || by.discount);
  return list;
}

function renderRoute() {
  const hash = location.hash || '#/';
  const match = hash.match(/^#\/deal\/(.+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    if (deal) {
      const key = deal.product.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const alsoAt = DEALS.filter((d) => d.product.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === key);
      view.innerHTML = renderDetail(deal, alsoAt);
      window.scrollTo(0, 0);
      return;
    }
  }
  const list = applyFilters();
  resultCount.textContent = `Showing ${list.length} of ${DEALS.length} deals — sorted by ${sortSelect.options[sortSelect.selectedIndex].text.toLowerCase()}.`;
  view.innerHTML = renderList(list);
}

for (const el of [searchInput, categorySelect, storeSelect, discountSelect, sortSelect]) {
  el.addEventListener('input', renderRoute);
  el.addEventListener('change', renderRoute);
}

chipsBox.addEventListener('click', (event) => {
  const button = event.target.closest('.chip');
  if (!button) return;
  categorySelect.value = button.dataset.cat;
  for (const chip of chipsBox.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', String(chip === button));
  }
  renderRoute();
});

window.addEventListener('hashchange', renderRoute);

renderStats();
renderRoute();
