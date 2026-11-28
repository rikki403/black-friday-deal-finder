// compare.js — the cross-store compare section: same product, cheapest first.
import { money } from "./deals.js";

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderCompare(el, moreEl, compares) {
  el.innerHTML = compares.map((c) => {
    const rows = c[2].slice().sort((a, b) => a[1] - b[1]);
    const best = rows[0][1];
    const body = rows.map(([store, price], i) => {
      const tag = i === 0 ? '<span class="best">BEST PRICE</span>' : "";
      return `<div class="cmp-row"><span>${esc(store)}${tag}</span><span><b>${money(price)}</b> <span class="reg">was ${money(c[1])}</span></span></div>`;
    }).join("");
    return `<div class="cmp"><h3>${esc(c[0])}</h3>${body}</div>`;
  }).join("");
  if (moreEl) {
    const total = compares.reduce((t, c) => t + c[2].length, 0);
    moreEl.textContent = compares.length + " products compared across " + total + " store prices — cheapest price highlighted in gold.";
  }
}
