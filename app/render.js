// DealHunt rendering: turns filtered deals into cards and the
// cross-store table. No network, no images — a coloured verdict band and
// big type carry the card, so nothing can render broken.
import { discountPct, savingUsd, verdictOf, storeLink, money, moneyShort } from './filters.js';
import { CHECKED, COMPARE } from './deals.js';

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function dealCard(d) {
  const p = discountPct(d);
  const v = verdictOf(d);
  const save = savingUsd(d);
  return el(
    '<article class="card v-' + v.key + '">' +
      '<div class="card-top"><span class="verdict">' + v.label + '</span>' +
      '<span class="pct">-' + p + '%</span></div>' +
      (d.nl ? '<div class="newlow">NEW LOW &mdash; lowest price ever seen</div>' : '') +
      '<h3 class="name">' + esc(d.n) + '</h3>' +
      '<p class="meta"><span class="store">' + esc(d.s) + '</span> &middot; ' + esc(d.c) + '</p>' +
      '<p class="price"><span class="sale">' + money(d.sale) + '</span> <s class="was">' + money(d.reg) + '</s></p>' +
      '<p class="save">You save ' + money(save) + ' &middot; ' + esc(v.hint) + '</p>' +
      '<p class="checked">Checked ' + CHECKED + ' &middot; via ' + esc(d.src) + '</p>' +
      '<a class="cta" href="' + storeLink(d) + '" target="_blank" rel="noopener">View deal at ' + esc(d.s) + ' &rarr;</a>' +
    '</article>'
  );
}

export function renderGrid(list, grid, empty) {
  grid.replaceChildren();
  if (!list.length) { empty.hidden = false; return; }
  empty.hidden = true;
  const frag = document.createDocumentFragment();
  for (const d of list) frag.appendChild(dealCard(d));
  grid.appendChild(frag);
}

export function renderHeroStats(stats, host) {
  host.replaceChildren();
  const items = [
    [String(stats.total), 'verified deals'],
    [String(stats.real), 'REAL DEALs (40%+ off)'],
    [String(stats.newLows), 'all-time lows'],
    [moneyShort(stats.totalSaving), 'total savings'],
    [String(stats.stores), 'stores compared'],
  ];
  for (const [num, label] of items) {
    host.appendChild(el('<div class="stat"><b>' + num + '</b><span>' + label + '</span></div>'));
  }
}

export function renderFeatured(deals, host) {
  const picks = deals.filter((d) => d.nl).concat(
    deals.filter((d) => discountPct(d) >= 67 && !d.nl).slice(0, 1),
  ).slice(0, 3);
  host.replaceChildren();
  for (const d of picks) {
    host.appendChild(el(
      '<a class="feat" href="' + storeLink(d) + '" target="_blank" rel="noopener">' +
        '<span class="feat-pct">-' + discountPct(d) + '%</span>' +
        '<span class="feat-mid"><span class="feat-name">' + esc(d.n) + '</span>' +
        '<span class="feat-price">' + money(d.sale) + ' <s>' + money(d.reg) + '</s> &middot; ' + esc(d.s) + '</span></span>' +
        (d.nl ? '<span class="feat-low">NEW LOW</span>' : '<span class="feat-low good">REAL DEAL</span>') +
      '</a>'
    ));
  }
}

export function renderCompare(host) {
  host.replaceChildren();
  for (const item of COMPARE) {
    const best = Math.min(...item.rows.map((r) => r[1]));
    const rows = item.rows.map(([store, sale, reg]) => {
      const p = Math.round((1 - sale / reg) * 100);
      const isBest = sale === best;
      return '<tr class="' + (isBest ? 'best' : '') + '"><td>' + esc(store) + (isBest ? ' <span class="besttag">BEST PRICE</span>' : '') +
        '</td><td class="num">' + money(sale) + '</td><td class="num"><s>' + money(reg) + '</s></td>' +
        '<td class="num">-' + p + '%</td></tr>';
    }).join('');
    host.appendChild(el(
      '<div class="cmp"><h3>' + esc(item.n) + '</h3><p class="cmp-note">' + esc(item.note) + '</p>' +
      '<table><thead><tr><th>Store</th><th>Sale price</th><th>Regular</th><th>Off</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
    ));
  }
}
