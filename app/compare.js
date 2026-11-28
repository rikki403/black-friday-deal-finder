/* DealHunt cross-store compare section. */
(function () {
  "use strict";

  function rowHTML(side, other, isBest) {
    var cls = isBest ? "compare-row winner" : "compare-row";
    return '<div class="' + cls + '"><span class="cstore">' + DealHuntRender.esc(side.s) +
      '</span><span class="cprice">' + DealHuntRender.money(side.p) + '</span></div>';
  }

  function renderCompare() {
    var html = COMPARE.map(function (c) {
      var aBest = c.a.p < c.b.p, bBest = c.b.p < c.a.p;
      var note = c.note || "";
      return '<div class="compare-card"><h3>' + DealHuntRender.esc(c.n) + '</h3>' +
        rowHTML(c.a, c.b, aBest) + rowHTML(c.b, c.a, bBest) +
        (note ? '<p class="compare-note">' + DealHuntRender.esc(note) + '</p>' : '') + '</div>';
    }).join("");
    document.getElementById("compare-list").innerHTML = html;
  }

  window.DealHuntCompare = { renderCompare: renderCompare };
})();
