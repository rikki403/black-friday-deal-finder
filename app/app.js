// app.js — wires the finder together: state, controls, rendering, URL params.
// URL params (used for the screenshot views): ?q= &cat= &store= &min= &sort= &lows=1 &scroll=compare
import { CHECKED, COMPARES, DEALS } from "./deals.js";
import { applyFilters, categoriesOf, state, storesOf } from "./filters.js";
import { renderCompare } from "./compare.js";
import { renderGrid, renderHeroStats, renderLowStrip } from "./render.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid"), pills = $("pills"), resultLine = $("resultLine");
const qInput = $("q"), storeSel = $("store"), discountSel = $("discount");
const sortSel = $("sort"), lowsBtn = $("lowsOnly");

function readParams() {
  const p = new URLSearchParams(location.search);
  if (p.get("q")) { state.q = p.get("q"); qInput.value = state.q; }
  if (p.get("cat")) state.category = p.get("cat");
  if (p.get("store")) { state.store = p.get("store"); storeSel.value = state.store; }
  if (p.get("min")) { state.minPct = Number(p.get("min")) || 0; discountSel.value = String(state.minPct); }
  if (p.get("sort")) { state.sort = p.get("sort"); sortSel.value = state.sort; }
  if (p.get("lows") === "1") state.lowsOnly = true;
  if (p.get("scroll") === "compare") {
    setTimeout(() => document.getElementById("compareSection").scrollIntoView(), 60);
  }
  // Deep-link views for screenshots: ?view=compare shows only the compare
  // section (grid hidden); ?y=<px> scrolls the page to that offset.
  if (p.get("view") === "compare") document.body.classList.add("compare-only");
  if (p.get("y")) {
    const y = Number(p.get("y")) || 0;
    setTimeout(() => window.scrollTo(0, y), 60);
  }
}

function pillButton(label, count, category) {
  const b = document.createElement("button");
  b.className = "pill";
  b.type = "button";
  b.dataset.category = category;
  b.innerHTML = `${label} <span class="n">${count}</span>`;
  b.addEventListener("click", () => { state.category = category; refresh(); });
  return b;
}

function buildControls() {
  const cats = categoriesOf(DEALS);
  pills.appendChild(pillButton("All categories", DEALS.length, "All"));
  for (const [name, n] of cats) pills.appendChild(pillButton(name, n, name));

  const stores = storesOf(DEALS);
  storeSel.innerHTML = `<option value="All">All stores (${stores.length})</option>` +
    stores.map(([name, n]) => `<option value="${name}">${name} (${n})</option>`).join("");
  storeSel.value = state.store;
}

function refresh() {
  const shown = applyFilters(DEALS, state);
  renderGrid(grid, shown);
  const lows = DEALS.filter((d) => d[6]).length;
  resultLine.innerHTML = `Showing <b>${shown.length}</b> of <b>${DEALS.length}</b> deals` +
    (state.lowsOnly ? ` · new lows only (${lows} total)` : "") +
    ` · all prices checked ${CHECKED}`;
  for (const b of pills.querySelectorAll(".pill")) {
    b.classList.toggle("on", b.dataset.category === state.category);
  }
  lowsBtn.classList.toggle("on", state.lowsOnly);
  lowsBtn.setAttribute("aria-pressed", String(state.lowsOnly));
}

qInput.addEventListener("input", () => { state.q = qInput.value; refresh(); });
storeSel.addEventListener("change", () => { state.store = storeSel.value; refresh(); });
discountSel.addEventListener("change", () => { state.minPct = Number(discountSel.value); refresh(); });
sortSel.addEventListener("change", () => { state.sort = sortSel.value; refresh(); });
lowsBtn.addEventListener("click", () => { state.lowsOnly = !state.lowsOnly; refresh(); });

buildControls();
readParams();
renderHeroStats($("heroStats"), DEALS);
renderLowStrip($("lowStrip"), DEALS);
renderCompare($("compareGrid"), $("cmpMore"), COMPARES);
refresh();
