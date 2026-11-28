// app.js — one job: wire the page together (filters, counts, strip, compare,
// and the #hash views the screenshots use). Rendering lives in render.js,
// filtering in filters.js, compare tables in compare.js.

import { CATEGORIES, CHECKED_NOTE, DEALS, discountPct, savingDollars, verdictFor } from "./deals.js";
import { applyFilters, defaultState } from "./filters.js";
import { dealCard, lowStripCard, money } from "./render.js";
import { compareTables } from "./compare.js";

const state = defaultState();
const grid = document.getElementById("grid");
const countEl = document.getElementById("result-count");
const pillsEl = document.getElementById("category-pills");
const storeEl = document.getElementById("store-select");
const searchEl = document.getElementById("search");
const minEl = document.getElementById("min-off");
const sortEl = document.getElementById("sort");
const lowsEl = document.getElementById("lows-only");

function countsBy(field) {
  const m = new Map();
  for (const d of DEALS) m.set(d[field === "cat" ? 4 : 1], (m.get(d[field === "cat" ? 4 : 1]) || 0) + 1);
  return m;
}

function renderStats() {
  const total = DEALS.reduce((s, d) => s + savingDollars(d), 0);
  const lows = DEALS.filter((d) => d[7] === 1).length;
  const stores = new Set(DEALS.map((d) => d[1])).size;
  const verdicts = { REAL: 0, GOOD: 0, OK: 0, MODEST: 0 };
  for (const d of DEALS) verdicts[verdictFor(d).key]++;
  document.getElementById("stat-deals").textContent = DEALS.length;
  document.getElementById("stat-stores").textContent = stores;
  document.getElementById("stat-savings").textContent = money(total);
  document.getElementById("stat-lows").textContent = lows;
  document.getElementById("stat-real").textContent = verdicts.REAL;
  document.getElementById("verdict-line").textContent =
    `Verdicts across all ${DEALS.length} deals: ${verdicts.REAL} REAL DEAL (40%+ off) · ${verdicts.GOOD} GOOD (25–39%) · ${verdicts.OK} OK (15–24%) · ${verdicts.MODEST} MODEST (under 15%) — including the modest ones, so you can see what is NOT a bargain.`;
}

function renderPills() {
  const counts = countsBy("cat");
  const all = [["All", DEALS.length], ...CATEGORIES.map((c) => [c, counts.get(c) || 0])];
  pillsEl.innerHTML = all.map(([c, n]) =>
    `<button type="button" class="pill${state.category === c ? " active" : ""}" data-cat="${c}">${c} <span>${n}</span></button>`
  ).join("");
  pillsEl.querySelectorAll(".pill").forEach((b) =>
    b.addEventListener("click", () => { state.category = b.dataset.cat; renderPills(); renderGrid(); }));
}

function renderStores() {
  const counts = countsBy("store");
  const names = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a));
  storeEl.innerHTML = `<option value="All">All stores (${DEALS.length})</option>` +
    names.map((s) => `<option value="${s}">${s} (${counts.get(s)})</option>`).join("");
}

function renderGrid() {
  const list = applyFilters(DEALS, state);
  countEl.textContent = `Showing ${list.length} of ${DEALS.length} deals`;
  grid.innerHTML = list.length
    ? list.map(dealCard).join("")
    : `<p class="empty">No deals match those filters. Clear the search or lower the minimum discount.</p>`;
}

function renderStrip() {
  const lows = DEALS.filter((d) => d[7] === 1).sort((a, b) => discountPct(b) - discountPct(a));
  document.getElementById("low-strip").innerHTML = lows.map(lowStripCard).join("");
  document.getElementById("low-count").textContent = lows.length;
}

function applyHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const params = new URLSearchParams(h);
  if (params.get("view") === "compare" || h === "compare") {
    document.body.classList.add("compare-only");
    return;
  }
  if (params.get("cat") && (params.get("cat") === "All" || CATEGORIES.includes(params.get("cat")))) {
    state.category = params.get("cat");
  }
  if (params.get("store")) state.store = params.get("store");
  if (params.get("min")) state.minOff = Number(params.get("min")) || 0;
  if (params.get("sort")) state.sort = params.get("sort");
  if (params.get("lows") === "1") state.lowsOnly = true;
  if (params.get("q")) state.query = params.get("q");
  searchEl.value = state.query;
  minEl.value = String(state.minOff);
  sortEl.value = state.sort;
  lowsEl.checked = state.lowsOnly;
  storeEl.value = state.store;
}

searchEl.addEventListener("input", () => { state.query = searchEl.value; renderGrid(); });
storeEl.addEventListener("change", () => { state.store = storeEl.value; renderGrid(); });
minEl.addEventListener("change", () => { state.minOff = Number(minEl.value); renderGrid(); });
sortEl.addEventListener("change", () => { state.sort = sortEl.value; renderGrid(); });
lowsEl.addEventListener("change", () => { state.lowsOnly = lowsEl.checked; renderGrid(); });
document.getElementById("clear-filters").addEventListener("click", () => {
  Object.assign(state, defaultState());
  searchEl.value = ""; minEl.value = "0"; sortEl.value = "discount"; lowsEl.checked = false; storeEl.value = "All";
  renderPills(); renderGrid();
});

document.getElementById("checked-note").textContent = CHECKED_NOTE;
document.getElementById("compare-body").innerHTML = compareTables();
renderStats();
renderStores();
applyHash();
renderPills();
renderStrip();
renderGrid();
