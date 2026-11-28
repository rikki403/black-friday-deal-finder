/* DealHunt filters: search, category, store, discount, sort, new-lows toggle. */
(function () {
  "use strict";

  var state = {
    query: "",
    category: "All",
    store: "All",
    minPct: 0,
    lowsOnly: false,
    sort: "save"
  };

  function countsByCategory() {
    var counts = {};
    DEALS.forEach(function (d) { counts[d.c] = (counts[d.c] || 0) + 1; });
    return counts;
  }

  function countsByStore() {
    var counts = {};
    DEALS.forEach(function (d) { counts[d.s] = (counts[d.s] || 0) + 1; });
    return counts;
  }

  function applyFilters() {
    var q = state.query.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.category !== "All" && d.c !== state.category) return false;
      if (state.store !== "All" && d.s !== state.store) return false;
      if (d.pct < state.minPct) return false;
      if (state.lowsOnly && !d.nl) return false;
      if (q && (d.n + " " + d.s + " " + d.c).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (state.sort === "save") list.sort(function (a, b) { return b.save - a.save; });
    else if (state.sort === "pct") list.sort(function (a, b) { return b.pct - a.pct || b.save - a.save; });
    else if (state.sort === "price") list.sort(function (a, b) { return a.p - b.p; });
    return list;
  }

  function renderPills() {
    var counts = countsByCategory();
    var cats = Object.keys(counts).sort();
    var html = '<button type="button" class="pill active" data-cat="All">All categories <span class="count">(' + DEALS.length + ')</span></button>';
    cats.forEach(function (c) {
      html += '<button type="button" class="pill" data-cat="' + c.replace(/"/g, "&quot;") + '">' + c + ' <span class="count">(' + counts[c] + ')</span></button>';
    });
    document.getElementById("category-pills").innerHTML = html;
  }

  function renderStoreOptions() {
    var counts = countsByStore();
    var stores = Object.keys(counts).sort();
    var html = '<option value="All">All stores (' + DEALS.length + ')</option>';
    stores.forEach(function (s) {
      html += '<option value="' + s.replace(/"/g, "&quot;") + '">' + s + ' (' + counts[s] + ')</option>';
    });
    document.getElementById("store-filter").innerHTML = html;
  }

  function refresh() {
    var list = applyFilters();
    DealHuntRender.renderGrid(list);
    document.getElementById("result-count").textContent =
      "Showing " + list.length + " of " + DEALS.length + " deals" +
      (state.category !== "All" ? " in " + state.category : "") +
      (state.lowsOnly ? " · new lows only" : "");
  }

  window.DealHuntFilters = {
    state: state, renderPills: renderPills, renderStoreOptions: renderStoreOptions, refresh: refresh
  };
})();
