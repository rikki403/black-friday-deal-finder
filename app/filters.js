// filters.js — search, category/store/discount filtering, sorting.
// Pure functions over the deal rows so the UI wiring in app.js stays thin.
import { verdictOf } from "./deals.js";

// One shared state object; app.js owns it and re-renders on change.
export const state = {
  q: "",
  category: "All",
  store: "All",
  minPct: 0,
  sort: "saving",
  lowsOnly: false,
};

export function categoriesOf(deals) {
  const counts = new Map();
  for (const d of deals) counts.set(d[2], (counts.get(d[2]) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function storesOf(deals) {
  const counts = new Map();
  for (const d of deals) counts.set(d[1], (counts.get(d[1]) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function applyFilters(deals, s) {
  const needle = s.q.trim().toLowerCase();
  const out = [];
  for (const d of deals) {
    if (s.category !== "All" && d[2] !== s.category) continue;
    if (s.store !== "All" && d[1] !== s.store) continue;
    if (s.lowsOnly && !d[6]) continue;
    const pct = verdictOf(d[3], d[4]).pct;
    if (pct < s.minPct) continue;
    if (needle) {
      const hay = (d[0] + " " + d[1] + " " + d[2]).toLowerCase();
      if (!hay.includes(needle)) continue;
    }
    out.push(d);
  }
  return sortDeals(out, s.sort);
}

export function sortDeals(list, sort) {
  const arr = list.slice();
  if (sort === "saving") arr.sort((a, b) => (b[4] - b[3]) - (a[4] - a[3]));
  else if (sort === "pct") arr.sort((a, b) => verdictOf(b[3], b[4]).pct - verdictOf(a[3], a[4]).pct);
  else if (sort === "price") arr.sort((a, b) => a[3] - b[3]);
  else if (sort === "name") arr.sort((a, b) => a[0].localeCompare(b[0]));
  return arr;
}
