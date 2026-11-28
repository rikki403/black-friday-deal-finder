/* DealHunt rendering: cards, category tiles, new-lows strip, top picks. */
(function () {
  "use strict";

  var GRADIENTS = {
    "TVs": "linear-gradient(135deg,#1d3a8a,#3b6fd4)",
    "Laptops": "linear-gradient(135deg,#2b3442,#5a6b84)",
    "Headphones": "linear-gradient(135deg,#5b2a86,#8b3fbf)",
    "Gaming": "linear-gradient(135deg,#8f1220,#d61f2c)",
    "Toys & Games": "linear-gradient(135deg,#c25e00,#f28c1e)",
    "Home & Kitchen": "linear-gradient(135deg,#0f766e,#22a08f)",
    "Appliances": "linear-gradient(135deg,#0369a1,#38bdf8)",
    "Tools": "linear-gradient(135deg,#92400e,#d97706)",
    "Electronics": "linear-gradient(135deg,#3730a3,#6366f1)",
    "Beauty": "linear-gradient(135deg,#9d174d,#ec4899)",
    "Fitness": "linear-gradient(135deg,#3f6212,#84cc16)",
    "Sports": "linear-gradient(135deg,#065f46,#10b981)",
    "Streaming": "linear-gradient(135deg,#7f1d1d,#7c3aed)",
    "Smart Home": "linear-gradient(135deg,#0c4a6e,#38bdf8)",
    "Tablets": "linear-gradient(135deg,#1e40af,#60a5fa)",
    "Fashion": "linear-gradient(135deg,#a21caf,#f472b6)",
    "Phones": "linear-gradient(135deg,#1d4ed8,#38bdf8)",
    "Furniture": "linear-gradient(135deg,#78350f,#d97706)",
    "Travel": "linear-gradient(135deg,#0e7490,#2dd4bf)",
    "Auto": "linear-gradient(135deg,#334155,#94a3b8)"
  };

  /* Simple white-stroke silhouette per category, drawn in a 64x64 box. */
  var ICONS = {
    "TVs": '<rect x="6" y="12" width="52" height="34" rx="3"/><path d="M26 46h12M32 46v6M16 52h32"/>',
    "Laptops": '<rect x="10" y="12" width="44" height="28" rx="3"/><path d="M4 46h56l-4 6H8z"/>',
    "Headphones": '<path d="M12 40a20 20 0 0 1 40 0"/><rect x="8" y="38" width="10" height="16" rx="4"/><rect x="46" y="38" width="10" height="16" rx="4"/>',
    "Gaming": '<path d="M18 22h28a10 10 0 0 1 9 14l-3 8a6 6 0 0 1-10 2l-4-5H26l-4 5a6 6 0 0 1-10-2l-3-8a10 10 0 0 1 9-14z"/><path d="M22 30v8M18 34h8"/><circle cx="42" cy="31" r="1.6"/><circle cx="47" cy="36" r="1.6"/>',
    "Toys & Games": '<rect x="8" y="8" width="20" height="20" rx="4"/><rect x="36" y="36" width="20" height="20" rx="4"/><rect x="36" y="8" width="20" height="20" rx="4"/><circle cx="18" cy="18" r="2"/><circle cx="46" cy="18" r="2"/><circle cx="42" cy="46" r="2"/><circle cx="50" cy="46" r="2"/>',
    "Home & Kitchen": '<path d="M14 26h36v14a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z"/><path d="M14 32h-6M50 32h6M24 26V18h16v8M32 40v4"/>',
    "Appliances": '<rect x="12" y="8" width="40" height="48" rx="4"/><circle cx="32" cy="34" r="10"/><path d="M20 16h24"/>',
    "Tools": '<path d="M40 8a12 12 0 0 0-11 17L14 40l4 4 15-15a12 12 0 0 0 17-11l-8 8-6-2-2-6z"/>',
    "Electronics": '<rect x="18" y="18" width="28" height="28" rx="3"/><rect x="26" y="26" width="12" height="12" rx="2"/><path d="M24 18V10M32 18V10M40 18V10M24 54V46M32 54V46M40 54V46M18 24H10M18 32H10M18 40H10M54 24h-8M54 32h-8M54 40h-8"/>',
    "Beauty": '<rect x="26" y="22" width="12" height="30" rx="3"/><path d="M28 22v-6a4 4 0 0 1 8 0v6M30 12h4"/>',
    "Fitness": '<path d="M14 28v8M22 22v20M42 22v20M50 28v8M22 32h20"/>',
    "Sports": '<circle cx="32" cy="32" r="22"/><path d="M32 22l8 6-3 9h-10l-3-9zM32 10v12M14 26l10 4M50 26l-10 4M20 50l6-8M44 50l-6-8"/>',
    "Streaming": '<rect x="6" y="12" width="52" height="38" rx="4"/><path d="M27 24l14 7-14 7z"/>',
    "Smart Home": '<path d="M10 32L32 14l22 18"/><path d="M16 30v22h32V30M26 52V40h12v12"/>',
    "Tablets": '<rect x="12" y="8" width="40" height="48" rx="5"/><path d="M28 50h8"/>',
    "Fashion": '<path d="M22 12L10 20l6 8 4-2v26h24V26l4 2 6-8-12-8a6 6 0 0 1-12 0z"/>',
    "Phones": '<rect x="20" y="8" width="24" height="48" rx="4"/><path d="M28 50h8"/>',
    "Furniture": '<path d="M16 12v24a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V12"/><path d="M16 28h32M18 40v12M46 40v12"/>',
    "Travel": '<rect x="12" y="18" width="40" height="34" rx="5"/><path d="M24 18v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6M12 32h40"/>',
    "Auto": '<path d="M10 40l4-12a6 6 0 0 1 6-4h16l10 8 6 4v10H10z"/><circle cx="20" cy="46" r="5"/><circle cx="44" cy="46" r="5"/><path d="M25 46h14M8 46h7M49 46h7"/>'
  };

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pctClass(pct) {
    if (pct >= 40) return "pct-hot";
    if (pct >= 25) return "pct-good";
    if (pct >= 15) return "pct-ok";
    return "pct-low";
  }
  function verdictClass(v) {
    if (v === "REAL DEAL") return "badge-real";
    if (v === "GOOD DEAL") return "badge-good";
    if (v === "OK DEAL") return "badge-ok";
    return "badge-modest";
  }

  function tileHTML(d) {
    var g = GRADIENTS[d.c] || "linear-gradient(135deg,#333,#666)";
    var icon = ICONS[d.c] || ICONS["Electronics"];
    var mono = esc(d.c.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase());
    return '<div class="tile" style="background:' + g + '">' +
      '<span class="mono">' + mono + '</span>' +
      '<svg viewBox="0 0 64 64" aria-hidden="true">' + icon + '</svg>' +
      '<span class="cat-tag">' + esc(d.c) + '</span></div>';
  }

  function cardHTML(d) {
    var badges = '<span class="badge ' + verdictClass(d.v) + '">' + esc(d.v) + '</span>';
    if (d.nl) badges += '<span class="badge badge-new">New low</span>';
    return '<article class="card">' + tileHTML(d) +
      '<div class="card-body">' +
      '<h3 class="card-name">' + esc(d.n) + '</h3>' +
      '<p class="card-store">' + esc(d.s) + ' · ' + esc(d.c) + '</p>' +
      '<div class="price-row"><span class="price-sale">' + money(d.p) + '</span>' +
      '<span class="price-reg">' + money(d.r) + '</span>' +
      '<span class="pct-badge ' + pctClass(d.pct) + '">' + d.pct + '% off</span></div>' +
      '<p class="save-line">You save ' + money(d.save) + '</p>' +
      '<div class="badges">' + badges + '</div>' +
      '<p class="evidence">' + esc(d.ev) + '</p>' +
      '<p class="checked">Checked 28 Nov 2026 · Source: ' + esc(d.src) + '</p>' +
      '<a class="deal-link" href="' + esc(d.u) + '" target="_blank" rel="noopener">View deal →</a>' +
      '</div></article>';
  }

  /* New-lows strip: first new-low deal from each of 5 different categories. */
  function renderStrip() {
    var order = ["Phones", "Streaming", "Smart Home", "Tablets", "Furniture", "Gaming", "Headphones", "Appliances", "Travel", "Auto", "Electronics", "Laptops", "TVs"];
    var picked = [], seen = {};
    for (var i = 0; i < order.length && picked.length < 5; i++) {
      for (var j = 0; j < DEALS.length; j++) {
        if (DEALS[j].c === order[i] && DEALS[j].nl && !seen[DEALS[j].c]) {
          picked.push(DEALS[j]); seen[DEALS[j].c] = true; break;
        }
      }
    }
    document.getElementById("new-lows-strip").innerHTML = picked.map(cardHTML).join("");
  }

  /* Top picks: biggest saving in each category, first 5 categories by saving. */
  function renderPicks() {
    var byCat = {};
    DEALS.forEach(function (d) {
      if (!byCat[d.c] || d.save > byCat[d.c].save) byCat[d.c] = d;
    });
    var picks = Object.keys(byCat).map(function (k) { return byCat[k]; })
      .sort(function (a, b) { return b.save - a.save; }).slice(0, 5);
    document.getElementById("top-picks").innerHTML = picks.map(cardHTML).join("");
  }

  function renderGrid(list) {
    document.getElementById("deal-grid").innerHTML = list.map(cardHTML).join("");
    document.getElementById("empty-state").hidden = list.length > 0;
  }

  window.DealHuntRender = {
    esc: esc, money: money, cardHTML: cardHTML,
    renderStrip: renderStrip, renderPicks: renderPicks, renderGrid: renderGrid
  };
})();
