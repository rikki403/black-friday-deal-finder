// DealHunt wiring: reads the finder state (search, category, store,
// minimum discount, sort) from the page controls and the URL, renders on
// every change, and keeps the result count honest.
import { ALL_DEALS, CHECKED } from './deals.js';
import { applyFilters, countBy, siteStats } from './filters.js';
import { renderGrid, renderHeroStats, renderFeatured, renderCompare } from './render.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const state = {
  q: params.get('q') || '',
  cat: params.get('cat') || 'All',
  store: params.get('store') || 'All',
  min: Number(params.get('min') || 0),
  sort: params.get('sort') || 'discount',
};

const grid = $('grid');
const empty = $('empty');
const count = $('count');
const search = $('q');
const sortSel = $('sort');
const minSel = $('min');
const catRow = $('cats');
const storeRow = $('stores');

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat !== 'All') p.set('cat', state.cat);
  if (state.store !== 'All') p.set('store', state.store);
  if (state.min) p.set('min', String(state.min));
  if (state.sort !== 'discount') p.set('sort', state.sort);
  const qs = p.toString();
  history.replaceState(null, '', qs ? '?' + qs : location.pathname);
}

function pill(label, n, active, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pill' + (active ? ' on' : '');
  b.textContent = n ? label + ' (' + n + ')' : label;
  b.setAttribute('aria-pressed', active ? 'true' : 'false');
  b.addEventListener('click', onClick);
  return b;
}

function buildPills() {
  catRow.replaceChildren();
  catRow.appendChild(pill('All categories', ALL_DEALS.length, state.cat === 'All', () => { state.cat = 'All'; refresh(); }));
  for (const [c, n] of countBy(ALL_DEALS, 'c')) {
    catRow.appendChild(pill(c, n, state.cat === c, () => { state.cat = c; refresh(); }));
  }
  storeRow.replaceChildren();
  storeRow.appendChild(pill('All stores', ALL_DEALS.length, state.store === 'All', () => { state.store = 'All'; refresh(); }));
  for (const [s, n] of countBy(ALL_DEALS, 's')) {
    storeRow.appendChild(pill(s, n, state.store === s, () => { state.store = s; refresh(); }));
  }
}

function refresh() {
  const list = applyFilters(ALL_DEALS, state);
  renderGrid(list, grid, empty);
  count.textContent = 'Showing ' + list.length + ' of ' + ALL_DEALS.length + ' deals' +
    (state.q ? ' for \u201c' + state.q + '\u201d' : '') +
    (state.cat !== 'All' ? ' in ' + state.cat : '') +
    (state.store !== 'All' ? ' at ' + state.store : '') +
    (state.min ? ', ' + state.min + '%+ off' : '');
  buildPills();
  syncUrl();
}

search.value = state.q;
sortSel.value = state.sort;
minSel.value = String(state.min);
search.addEventListener('input', () => { state.q = search.value; refresh(); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; refresh(); });
minSel.addEventListener('change', () => { state.min = Number(minSel.value); refresh(); });
$('clear').addEventListener('click', () => {
  Object.assign(state, { q: '', cat: 'All', store: 'All', min: 0, sort: 'discount' });
  search.value = ''; sortSel.value = 'discount'; minSel.value = '0';
  refresh();
});

renderHeroStats(siteStats(ALL_DEALS), $('stats'));
renderFeatured(ALL_DEALS, $('featured'));
renderCompare($('compare'));
$('checked-note').textContent = 'All ' + ALL_DEALS.length + ' prices checked ' + CHECKED +
  ' against the store listing or a deals roundup naming the store. Prices change fast — verify at the store before you buy.';
refresh();
if (params.get('view') === 'compare' || location.hash === '#compare') {
  document.body.classList.add('view-compare');
}
