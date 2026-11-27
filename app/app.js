/* DealHunt — render, search, filter and sort. No network: all data is in deals.js. */
(function () {
  var DEALS = window.DEALS || [];
  var CHECKED = "27 Nov 2026";

  function pct(d) { return Math.round((1 - d.sale / d.reg) * 100); }
  function saving(d) { return d.reg - d.sale; }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: (n % 1 ? 2 : 0), maximumFractionDigits: 2 });
  }
  function verdict(p) {
    if (p >= 40) return { cls: "hot", label: "🔥 REAL DEAL" };
    if (p >= 25) return { cls: "good", label: "✓ GOOD DEAL" };
    if (p >= 15) return { cls: "ok", label: "~ OK" };
    return { cls: "modest", label: "⚠ MODEST" };
  }
  function storeLink(d) {
    if (d.u) return d.u;
    var q = encodeURIComponent(d.n);
    if (d.s === "Amazon") return "https://www.amazon.com/s?k=" + q;
    if (d.s === "Best Buy") return "https://www.bestbuy.com/site/searchpage.jsp?st=" + q;
    if (d.s === "Target") return "https://www.target.com/s?searchTerm=" + q;
    if (d.s === "Costco") return "https://www.costco.com/CatalogSearch?keyword=" + q;
    if (d.s === "PlayStation Store") return "https://store.playstation.com/en-us/search?q=" + q;
    return "https://www.amazon.com/s?k=" + q;
  }
  function tileClass(c) { return "c-" + c.toLowerCase().replace(/[^a-z]+/g, ""); }
  function mono(name) {
    var w = name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean);
    return ((w[0] || "?")[0] + ((w[1] || "")[0] || "")).toUpperCase();
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var state = { q: "", cat: "All", store: "All stores", minOff: 0, sort: "discount" };

  var CATS = ["All", "TVs", "Headphones", "Gaming", "Home & Kitchen", "Appliances", "Smart Home", "Electronics", "Toys & Games", "Fitness", "Tablets", "Beauty", "Phones", "Laptops"];
  var STORES = ["All stores", "Amazon", "Best Buy", "Target", "PlayStation Store", "Costco"];

  function countBy(key, val) { return DEALS.filter(function (d) { return d[key] === val; }).length; }

  function buildPills() {
    var cp = document.getElementById("catPills");
    cp.innerHTML = CATS.map(function (c) {
      var n = c === "All" ? DEALS.length : countBy("c", c);
      return '<button class="pill' + (state.cat === c ? " on" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + ' <span class="n">' + n + "</span></button>";
    }).join("");
    cp.querySelectorAll(".pill").forEach(function (b) {
      b.addEventListener("click", function () { state.cat = b.getAttribute("data-cat"); buildPills(); render(); });
    });
    var sp = document.getElementById("storeChips");
    sp.innerHTML = STORES.map(function (s) {
      var n = s === "All stores" ? DEALS.length : countBy("s", s);
      return '<button class="chip' + (state.store === s ? " on" : "") + '" data-store="' + esc(s) + '">' + esc(s) + " (" + n + ")</button>";
    }).join("");
    sp.querySelectorAll(".chip").forEach(function (b) {
      b.addEventListener("click", function () { state.store = b.getAttribute("data-store"); buildPills(); render(); });
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.cat !== "All" && d.c !== state.cat) return false;
      if (state.store !== "All stores" && d.s !== state.store) return false;
      if (pct(d) < state.minOff) return false;
      if (q && (d.n + " " + d.s + " " + d.c).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var rank = { hot: 0, good: 1, ok: 2, modest: 3 };
    if (state.sort === "discount") list.sort(function (a, b) { return pct(b) - pct(a) || saving(b) - saving(a); });
    if (state.sort === "saving") list.sort(function (a, b) { return saving(b) - saving(a); });
    if (state.sort === "price") list.sort(function (a, b) { return a.sale - b.sale; });
    if (state.sort === "verdict") list.sort(function (a, b) { return rank[verdict(pct(a)).cls] - rank[verdict(pct(b)).cls] || pct(b) - pct(a); });
    return list;
  }

  function cardHTML(d) {
    var p = pct(d), v = verdict(p);
    return '<article class="card">' +
      '<div class="tile ' + tileClass(d.c) + '"><span class="mono">' + esc(mono(d.n)) + '</span>' +
      '<span class="cat-tag">' + esc(d.c) + '</span><span class="pct ' + v.cls + '">-' + p + '%</span></div>' +
      '<div class="card-body">' +
      '<h3 class="card-name">' + esc(d.n) + '</h3>' +
      '<span class="verdict ' + v.cls + '">' + v.label + '</span>' +
      '<p class="store-line">' + esc(d.s) + ' · ' + esc(d.c) + '</p>' +
      '<div class="price-row"><span class="sale">' + money(d.sale) + '</span><span class="reg">' + money(d.reg) + '</span></div>' +
      '<span class="save">You save ' + money(Math.round(saving(d) * 100) / 100) + '</span>' +
      '<p class="checked">Checked ' + CHECKED + '</p>' +
      '<p class="src">Source: ' + esc(d.src) + '</p>' +
      '<a class="view-deal" href="' + esc(storeLink(d)) + '" target="_blank" rel="noopener">View deal at ' + esc(d.s) + ' →</a>' +
      '</div></article>';
  }

  function render() {
    var list = filtered();
    document.getElementById("grid").innerHTML = list.map(cardHTML).join("");
    document.getElementById("empty").hidden = list.length > 0;
    document.getElementById("count").textContent =
      DEALS.length + " deals · showing " + list.length +
      (state.cat !== "All" ? " · " + state.cat : "") +
      (state.store !== "All stores" ? " · " + state.store : "") +
      (state.minOff ? " · " + state.minOff + "%+ off" : "");
  }

  function hero() {
    var picks = ["Apple AirPods Pro 3", "Hisense 98\" QD5 Hi-QLED 4K TV", "JBL Tour One M3 headphones", "LG C6 OLED TV 55\""];
    var box = document.getElementById("heroDeals");
    box.innerHTML = picks.map(function (name) {
      var d = DEALS.find(function (x) { return x.n === name; });
      if (!d) return "";
      return '<a class="hero-deal" href="' + esc(storeLink(d)) + '" target="_blank" rel="noopener">' +
        '<span class="hd-badge">-' + pct(d) + '% · ' + verdict(pct(d)).label + '</span>' +
        '<span class="hd-name">' + esc(d.n) + '</span>' +
        '<span class="hd-price">' + money(d.sale) + ' <s>' + money(d.reg) + '</s></span>' +
        '<span class="hd-save">Save ' + money(Math.round(saving(d) * 100) / 100) + '</span>' +
        '<span class="hd-store">' + esc(d.s) + ' · Checked ' + CHECKED + ' →</span></a>';
    }).join("");
  }

  function stats() {
    var totalSave = DEALS.reduce(function (a, d) { return a + saving(d); }, 0);
    var deep = DEALS.filter(function (d) { return pct(d) >= 40; }).length;
    var maxPct = Math.max.apply(null, DEALS.map(pct));
    document.getElementById("topStats").innerHTML =
      "<span><b>" + DEALS.length + "</b> deals</span>" +
      "<span><b>" + deep + "</b> real deals (40%+)</span>" +
      "<span><b>$" + Math.round(totalSave).toLocaleString("en-US") + "</b> total savings</span>" +
      "<span>deepest <b>" + maxPct + "% off</b></span>";
    var top = DEALS.slice().sort(function (a, b) { return saving(b) - saving(a); }).slice(0, 6);
    document.getElementById("savingsList").innerHTML = top.map(function (d) {
      return "<li>" + esc(d.n) + " — <b>save " + money(Math.round(saving(d) * 100) / 100) + "</b> (" + esc(d.s) + ")</li>";
    }).join("");
  }

  // Shareable filtered views: ?q=AirPods&cat=TVs&store=Amazon&min=40&sort=saving
  var params = new URLSearchParams(location.search);
  if (params.get("q")) { state.q = params.get("q"); document.getElementById("search").value = state.q; }
  if (params.get("cat") && CATS.indexOf(params.get("cat")) !== -1) state.cat = params.get("cat");
  if (params.get("store") && STORES.indexOf(params.get("store")) !== -1) state.store = params.get("store");
  if (params.get("min")) { state.minOff = parseInt(params.get("min"), 10) || 0; document.getElementById("minOff").value = String(state.minOff); }
  if (params.get("sort") && ["discount", "saving", "price", "verdict"].indexOf(params.get("sort")) !== -1) {
    state.sort = params.get("sort"); document.getElementById("sort").value = state.sort;
  }

  document.getElementById("search").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  document.getElementById("sort").addEventListener("change", function (e) { state.sort = e.target.value; render(); });
  document.getElementById("minOff").addEventListener("change", function (e) { state.minOff = parseInt(e.target.value, 10); render(); });
  document.getElementById("hotOnly").addEventListener("click", function () {
    state.minOff = 40; state.sort = "discount";
    document.getElementById("minOff").value = "40";
    document.getElementById("sort").value = "discount";
    render();
    document.getElementById("grid").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  buildPills();
  hero();
  stats();
  render();
})();
