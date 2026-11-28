// filters.js — one job: decide which deals are shown, and in what order.
// State is a plain object; applyFilters is pure (same input, same output).

import { discountPct, savingDollars, verdictFor } from "./deals.js";

export const VERDICT_RANK = { REAL: 0, GOOD: 1, OK: 2, MODEST: 3 };

export function defaultState() {
  return { query: "", category: "All", store: "All", minOff: 0, lowsOnly: false, sort: "saving" };
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "All" && d[4] !== state.category) return false;
    if (state.store !== "All" && d[1] !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (state.lowsOnly && d[7] !== 1) return false;
    if (q && !(d[0].toLowerCase().includes(q) || d[1].toLowerCase().includes(q) || d[4].toLowerCase().includes(q))) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || savingDollars(b) - savingDollars(a),
    saving: (a, b) => savingDollars(b) - savingDollars(a) || discountPct(b) - discountPct(a),
    price: (a, b) => a[2] - b[2] || discountPct(b) - discountPct(a),
    verdict: (a, b) => VERDICT_RANK[verdictFor(a).key] - VERDICT_RANK[verdictFor(b).key] || discountPct(b) - discountPct(a),
    lows: (a, b) => b[7] - a[7] || discountPct(b) - discountPct(a),
  };
  return out.sort(by[state.sort] || by.discount);
}
