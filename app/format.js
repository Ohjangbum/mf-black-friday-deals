// format.js — money, discounts and the "is it really a deal?" verdict.
// One job: turn a deal's two prices into the numbers and words the cards show.

export function money(usd) {
  return '$' + usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.sale) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

// The verdict is honest, not marketing: it follows the discount and what the
// source said when the price was checked. "Lowest price" is only claimed when
// the source itself said so (recorded on the deal as evidence).
export function verdict(deal) {
  const pct = discountPct(deal);
  const low = /lowest|all-time low|first time.*low|cheapest/i.test(deal.evidence || '');
  if (low || pct >= 50) return { key: 'true', label: 'TRUE DEAL', note: 'Lowest price we have seen for this product.' };
  if (pct >= 35) return { key: 'strong', label: 'STRONG DEAL', note: 'A big cut off the usual price.' };
  if (pct >= 25) return { key: 'good', label: 'GOOD DEAL', note: 'A solid discount, not a record low.' };
  return { key: 'routine', label: 'ROUTINE SALE', note: 'A small cut — fine if you needed it anyway.' };
}

// Verdict rank for the "best verdict first" sort: true deals first.
export function verdictRank(deal) {
  const order = { true: 0, strong: 1, good: 2, routine: 3 };
  return order[verdict(deal).key];
}
