// DealHunt scoring logic: pure functions over the deal rows, no DOM.
// Every number the site shows comes from sale/reg, so a card can never
// claim a discount the prices do not add up to.
export function discountPct(d) {
  return Math.round((1 - d.sale / d.reg) * 100);
}

export function savingUsd(d) {
  return Math.round((d.reg - d.sale) * 100) / 100;
}

// Honest verdict, decided by discount depth alone and labelled on the
// card, so a shallow sale can never dress up as a bargain.
export function verdictOf(d) {
  const p = discountPct(d);
  if (p >= 40) return { key: 'real', label: 'REAL DEAL', hint: '40%+ off the store\u2019s own regular price' };
  if (p >= 25) return { key: 'good', label: 'GOOD DEAL', hint: '25\u201339% off' };
  if (p >= 15) return { key: 'ok', label: 'OK DEAL', hint: '15\u201324% off \u2014 decent, not a steal' };
  return { key: 'modest', label: 'MODEST', hint: 'Under 15% off \u2014 barely a sale' };
}

// Where the "View deal" button goes: the deal's exact product page when
// we have one, else the store's own search for the exact product name.
export function storeLink(d) {
  if (d.u) return d.u;
  const q = encodeURIComponent(d.n);
  switch (d.s) {
    case 'Amazon': return 'https://www.amazon.com/s?k=' + q;
    case 'Best Buy': return 'https://www.bestbuy.com/site/searchpage.jsp?st=' + q;
    case 'Walmart': return 'https://www.walmart.com/search?q=' + q;
    case 'Target': return 'https://www.target.com/s?searchTerm=' + q;
    case 'PlayStation Store': return 'https://store.playstation.com/en-us/search/' + q;
    case 'Costco': return 'https://www.costco.com/CatalogSearch?dept=All&keyword=' + q;
    default: return '#';
  }
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

// state: { q, cat, store, min, sort }
export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !(d.n + ' ' + d.s + ' ' + d.c).toLowerCase().includes(q)) return false;
    if (state.cat && state.cat !== 'All' && d.c !== state.cat) return false;
    if (state.store && state.store !== 'All' && d.s !== state.store) return false;
    if (state.min && discountPct(d) < state.min) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || savingUsd(b) - savingUsd(a),
    saving: (a, b) => savingUsd(b) - savingUsd(a) || discountPct(b) - discountPct(a),
    priceAsc: (a, b) => a.sale - b.sale,
    priceDesc: (a, b) => b.sale - a.sale,
  }[state.sort || 'discount'];
  return out.slice().sort(by);
}

export function countBy(deals, field) {
  const m = new Map();
  for (const d of deals) m.set(d[field], (m.get(d[field]) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function siteStats(deals) {
  const real = deals.filter((d) => discountPct(d) >= 40).length;
  const totalSaving = deals.reduce((t, d) => t + (d.reg - d.sale), 0);
  const newLows = deals.filter((d) => d.nl).length;
  const stores = new Set(deals.map((d) => d.s)).size;
  return { total: deals.length, real, newLows, stores, totalSaving };
}
