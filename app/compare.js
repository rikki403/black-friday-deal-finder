// compare.js — one job: the cross-store price tables.
// Groups the same product across its stores and tags the cheapest listing.

import { DEALS, COMPARE_GROUPS, discountPct, storeLink } from "./deals.js";
import { money } from "./render.js";

export function compareTables() {
  return COMPARE_GROUPS.map(([key, label]) => {
    const rows = DEALS.filter((d) => d[9] === key).sort((a, b) => a[2] - b[2]);
    if (rows.length < 2) return "";
    const best = rows[0][2];
    const body = rows.map((d) => {
      const tag = d[2] === best ? `<span class="besttag">★ BEST PRICE</span>` : "";
      const low = d[7] === 1 ? `<span class="badge newlow small">★ NEW LOW</span>` : "";
      return `<tr>
        <td class="cstore">${d[1]}</td>
        <td class="csale">${money(d[2])} ${tag}</td>
        <td class="creg"><s>${money(d[3])}</s></td>
        <td class="cpct">−${discountPct(d)}%</td>
        <td class="cmeta">${low} Checked ${d[6]} Nov · ${d[5]}</td>
        <td><a class="mini-cta" href="${storeLink(d)}" target="_blank" rel="noopener">View →</a></td>
      </tr>`;
    }).join("");
    return `<div class="compare-block">
      <h3>${label} <span class="cmp-count">${rows.length} stores</span></h3>
      <table class="compare-table">
        <thead><tr><th>Store</th><th>Sale price</th><th>Regular</th><th>Off</th><th>Checked / source</th><th></th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
  }).join("");
}
