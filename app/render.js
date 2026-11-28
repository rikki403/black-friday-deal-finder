// render.js — turns one deal row into a card, and builds the NEW LOW strip.
// One job: HTML for deals. Prices, % off and verdicts are computed in deals.js
// so the numbers on a card can never disagree with each other.

import { discountPct, savingDollars, storeLink, verdictFor } from "./deals.js";

const TILE_COLORS = {
  "TVs": "#1d4ed8", "Headphones": "#7c3aed", "Laptops": "#0f766e",
  "Gaming": "#b91c1c", "Phones": "#0369a1", "Tablets": "#4d7c0f",
  "Smart Home": "#a16207", "Appliances": "#0e7490", "Kitchen": "#be185d",
  "Toys & Games": "#c2410c", "Fitness": "#15803d", "Beauty": "#db2777",
  "Electronics": "#475569", "Home": "#854d0e", "Tools": "#57534e",
};

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function initials(name) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").split(" ").filter((w) => /^[A-Za-z]/.test(w));
  return (words[0] || "?").slice(0, 1) + (words[1] ? words[1].slice(0, 1) : (words[0] || "?").slice(1, 2));
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const save = savingDollars(deal);
  const color = TILE_COLORS[deal[4]] || "#475569";
  const low = deal[7] === 1
    ? `<span class="badge newlow" title="Lowest price ever tracked for this product">★ NEW LOW</span>`
    : "";
  return `<article class="card">
    <div class="tile" style="background:${color}" aria-hidden="true">${initials(deal[0])}</div>
    <div class="card-body">
      <div class="card-top"><span class="store">${deal[1]}</span><span class="cat">${deal[4]}</span></div>
      <h3>${deal[0]}</h3>
      <div class="prices"><span class="sale">${money(deal[2])}</span><span class="reg">${money(deal[3])}</span><span class="pct">−${pct}%</span></div>
      <div class="save">You save ${money(save)}</div>
      <div class="badges"><span class="badge ${v.cls}">${v.label}</span>${low}</div>
      <p class="meta">Checked ${deal[6]} Nov 2026 · Source: ${deal[5]}</p>
      <a class="cta" href="${storeLink(deal)}" target="_blank" rel="noopener">View deal at ${deal[1]} →</a>
    </div>
  </article>`;
}

export function lowStripCard(deal) {
  const pct = discountPct(deal);
  return `<a class="lowcard" href="${storeLink(deal)}" target="_blank" rel="noopener">
    <span class="lowtag">★ NEW LOW</span>
    <span class="lowname">${deal[0]}</span>
    <span class="lowprice">${money(deal[2])} <s>${money(deal[3])}</s> <b>−${pct}%</b></span>
    <span class="lowstore">${deal[1]} · checked ${deal[6]} Nov</span>
  </a>`;
}
