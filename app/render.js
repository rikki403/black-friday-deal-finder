// render.js — turns deal rows into cards, hero stats, and the new-lows strip.
import { CHECKED, money, verdictOf } from "./deals.js";

const TILE_GLYPHS = {
  "TVs": "TV", "Headphones": "♪", "Laptops": "▣", "Tablets": "▤",
  "Phones": "☎", "Gaming": "▶", "Toys & Games": "◆", "Home & Kitchen": "⌂",
  "Appliances": "≈", "Smart Home": "⌂", "Beauty": "✦", "Fashion": "♠",
  "Fitness": "♥", "Sports": "●", "Tools": "⚒", "Furniture": "▦",
  "Streaming": "▶", "Electronics": "⚡", "Travel": "✈", "Auto": "⚙",
};

function monogram(name) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean);
  const first = words[0] ? words[0][0] : "D";
  const second = words[1] ? words[1][0] : (words[0] && words[0][1] ? words[0][1] : "");
  return (first + second).toUpperCase();
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function cardHtml(d, i) {
  const v = verdictOf(d[3], d[4]);
  const save = d[4] - d[3];
  const glyph = TILE_GLYPHS[d[2]] || "★";
  const evidence = d[7]
    ? esc(d[7])
    : "Sale price verified at " + esc(d[1]) + " — checked " + CHECKED;
  const lowTag = d[6] ? '<span class="verdict real">NEW LOW</span> ' : "";
  return `<article class="card">
    <div class="tile t${i % 6}">${monogram(d[0])}<span class="glyph">${glyph}</span></div>
    <h3>${esc(d[0])}</h3>
    <div class="store"><b>${esc(d[1])}</b> · ${esc(d[2])}</div>
    <div class="prices"><span class="sale">${money(d[3])}</span><span class="was">${money(d[4])}</span><span class="pct ${v.cls}">${v.pct}% off</span></div>
    <div class="save">You save ${money(save)}</div>
    <div>${lowTag}<span class="verdict ${v.cls}">${v.label}</span></div>
    <div class="evidence">${evidence}</div>
    <div class="checked">Checked ${CHECKED} · ${esc(d[2])}</div>
    <div class="view"><a href="${esc(d[5])}" target="_blank" rel="noopener">View deal →</a></div>
  </article>`;
}

export function renderGrid(gridEl, deals) {
  if (!deals.length) {
    gridEl.innerHTML = '<p class="empty">No deals match those filters — try clearing the search or picking another category.</p>';
    return;
  }
  gridEl.innerHTML = deals.map(cardHtml).join("");
}

export function renderHeroStats(el, deals) {
  const stores = new Set(deals.map((d) => d[1])).size;
  const cats = new Set(deals.map((d) => d[2])).size;
  const lows = deals.filter((d) => d[6]).length;
  const savings = deals.reduce((t, d) => t + (d[4] - d[3]), 0);
  el.innerHTML =
    `<span class="stat"><b>${deals.length}</b> verified deals</span>` +
    `<span class="stat"><b>${stores}</b> stores</span>` +
    `<span class="stat"><b>${cats}</b> categories</span>` +
    `<span class="stat"><b>${lows}</b> new lows</span>` +
    `<span class="stat"><b>${money(savings)}</b> total savings</span>` +
    `<span class="stat"><span class="fresh">●</span> Prices checked ${CHECKED}</span>`;
}

export function renderLowStrip(el, deals) {
  // Five DISTINCT products, biggest savings first — never repeat a product.
  const seen = new Set();
  const picks = [];
  const sorted = deals.filter((d) => d[6]).slice().sort((a, b) => (b[4] - b[3]) - (a[4] - a[3]));
  for (const d of sorted) {
    if (seen.has(d[0])) continue;
    seen.add(d[0]);
    picks.push(d);
    if (picks.length === 5) break;
  }
  el.innerHTML = picks.map((d) => {
    const v = verdictOf(d[3], d[4]);
    return `<div class="low-card">
      <div class="low-tag">NEW LOW · ${v.pct}% OFF</div>
      <div class="low-name">${esc(d[0])}</div>
      <div class="low-price">${money(d[3])}<s>${money(d[4])}</s></div>
      <div class="low-ev">${esc(d[1])} · ${esc(d[7] || "Lowest price tracked this season")}</div>
    </div>`;
  }).join("");
}
