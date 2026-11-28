/* DealHunt app wiring: stats, strip, picks, filters, compare. */
(function () {
  "use strict";

  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function init() {
    var totalSave = DEALS.reduce(function (sum, d) { return sum + d.save; }, 0);
    var lows = DEALS.filter(function (d) { return d.nl; }).length;
    var stores = {};
    DEALS.forEach(function (d) { stores[d.s] = true; });
    document.getElementById("stat-deals").textContent = DEALS.length;
    document.getElementById("stat-stores").textContent = Object.keys(stores).length;
    document.getElementById("stat-lows").textContent = lows;
    document.getElementById("stat-save").textContent = fmt(totalSave);

    DealHuntRender.renderStrip();
    DealHuntRender.renderPicks();
    DealHuntFilters.renderPills();
    DealHuntFilters.renderStoreOptions();
    DealHuntCompare.renderCompare();
    DealHuntFilters.refresh();

    var st = DealHuntFilters.state;

    document.getElementById("search").addEventListener("input", function (e) {
      st.query = e.target.value;
      DealHuntFilters.refresh();
    });
    document.getElementById("store-filter").addEventListener("change", function (e) {
      st.store = e.target.value;
      DealHuntFilters.refresh();
    });
    document.getElementById("discount-filter").addEventListener("change", function (e) {
      st.minPct = parseInt(e.target.value, 10) || 0;
      DealHuntFilters.refresh();
    });
    document.getElementById("sort").addEventListener("change", function (e) {
      st.sort = e.target.value;
      DealHuntFilters.refresh();
    });
    document.getElementById("lows-only").addEventListener("change", function (e) {
      st.lowsOnly = e.target.checked;
      DealHuntFilters.refresh();
    });
    document.getElementById("category-pills").addEventListener("click", function (e) {
      var btn = e.target.closest(".pill");
      if (!btn) return;
      st.category = btn.getAttribute("data-cat");
      var pills = document.querySelectorAll("#category-pills .pill");
      pills.forEach(function (p) { p.classList.toggle("active", p === btn); });
      DealHuntFilters.refresh();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
