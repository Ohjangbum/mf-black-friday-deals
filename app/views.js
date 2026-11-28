// views.js — renders the deal list and the single-deal page from deal data.
// One job: turn deals into HTML. No data lives here; it comes from data.js.

import { money, discountPct, savedAmount, verdict } from './format.js';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  return `<a class="card" href="#/deal/${deal.id}">
    <div class="card-top">
      <span class="store">${escapeHtml(deal.store)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <h3>${escapeHtml(deal.product)}</h3>
    <p class="category">${escapeHtml(deal.category)}</p>
    <div class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">Save ${money(savedAmount(deal))}</span>
    </div>
    <span class="verdict ${v.key}">${v.label}</span>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <p class="checked">Checked ${escapeHtml(deal.checked)} · via ${escapeHtml(deal.sourceName)}</p>
    <span class="store-link">View deal at ${escapeHtml(deal.store)} →<span>Opens the store’s product page</span></span>
  </a>`;
}

export function renderList(deals) {
  if (deals.length === 0) {
    return `<div class="empty"><strong>No deals match.</strong><br>Try a different search word, or clear a filter.</div>`;
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function renderDetail(deal, alsoAt) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  const others = (alsoAt || []).filter((d) => d.id !== deal.id);
  const othersHtml = others.length === 0 ? '' : `<div class="also">
      <h3>Same product at another store</h3>
      ${others.map((d) => `<p><a href="#/deal/${d.id}">${escapeHtml(d.product)}</a> — ${escapeHtml(d.store)}: <strong>${money(d.sale)}</strong> (was ${money(d.usual)}, −${discountPct(d)}%)</p>`).join('')}
    </div>`;
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <h2>${escapeHtml(deal.product)}</h2>
    <p class="category">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <div class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${pct}%</span>
      <span class="save">Save ${money(savedAmount(deal))}</span>
    </div>
    <p><span class="verdict ${v.key}">${v.label}</span></p>
    <p>${escapeHtml(v.note)} ${escapeHtml(deal.evidence)}</p>
    <dl>
      <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
      <dt>Sale price</dt><dd>${money(deal.sale)}</dd>
      <dt>Usual price</dt><dd>${money(deal.usual)}</dd>
      <dt>Discount</dt><dd>−${pct}% (save ${money(savedAmount(deal))})</dd>
      <dt>Price checked</dt><dd>${escapeHtml(deal.checked)}</dd>
      <dt>Price read at</dt><dd><a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(deal.sourceName)}</a></dd>
      <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    </dl>
    <a class="cta" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View deal at ${escapeHtml(deal.store)} →</a>
    ${othersHtml}
  </article>`;
}
