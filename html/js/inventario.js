/* Inventario: stock por SKU y reabastecimiento de picking. */
(function () {
  'use strict';
  var D = NX.data, esc = NX.esc;
  var view = { query: '', onlyLow: false, created: {} };

  /* Llena hasta el doble del mínimo, sin pasar de lo que hay en reserva. */
  function suggested(r) { return Math.min(r.reserve, r.min * 2 - r.pick); }

  function render() {
    document.getElementById('scope').innerHTML = NX.scopeNote('el resumen es de todo el almacén; la tabla sí se filtra');
    document.getElementById('pending').textContent =
      D.locationsToReplenish - D.stock.filter(function (r) { return r.pick < r.min && view.created[r.sku]; }).length;

    var q = view.query.trim().toLowerCase();
    var rows = D.stock.filter(function (r) {
      if (!NX.matchesMerchant(r.merchant)) return false;
      if (view.onlyLow && !(r.pick < r.min && !view.created[r.sku])) return false;
      if (!q) return true;
      return [r.sku, r.name, r.pickLoc, r.reserveLoc].join(' ').toLowerCase().indexOf(q) >= 0;
    });

    document.getElementById('rows').innerHTML = rows.map(function (r) {
      var below = r.pick < r.min, done = !!view.created[r.sku], alert = below && !done;
      var pct = Math.min(100, Math.round(r.pick / (r.min * 2) * 100));
      var action = alert
        ? '<button type="button" class="btn btn--outline-dark" id="rep-' + r.sku + '" data-replenish="' + r.sku + '">Reabastecer ' + suggested(r) + ' uds.</button>'
        : below
          ? '<span style="font-size:12px;font-weight:600;color:#166534">Traslado creado: ' + suggested(r) + ' uds.</span>'
          : '<span class="cell-sub">Sin acción</span>';
      return '<tr><td><div style="font-weight:600">' + esc(r.name) + '</div><div class="cell-sub">' + r.sku + ' · reserva en ' + r.reserveLoc + '</div></td>' +
        '<td>' + esc(r.merchant) + '</td>' +
        '<td style="min-width:200px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-bottom:6px">' +
        '<span style="font-weight:600">' + r.pickLoc + '</span><span style="' + (alert ? 'color:#9A3412;font-weight:600' : 'color:#334155') + '">' + r.pick + ' / mín. ' + r.min + '</span></div>' +
        '<div class="progress"><span style="width:' + pct + '%;background:' + (alert ? '#EA580C' : '#2563EB') + '"></span></div></td>' +
        '<td class="right num">' + r.reserve + '</td><td class="right num">' + r.returns + '</td>' +
        '<td class="right num" style="font-weight:600">' + (r.pick + r.reserve + r.returns) + '</td><td>' + action + '</td></tr>';
    }).join('');
    document.getElementById('empty').hidden = rows.length > 0;
  }

  document.getElementById('rows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-replenish]');
    if (!b) return;
    view.created[b.dataset.replenish] = true;
    render();
  });
  document.getElementById('search').addEventListener('input', function (e) { view.query = e.target.value; render(); });
  document.getElementById('only-low').addEventListener('change', function (e) { view.onlyLow = e.target.checked; render(); });

  NX.mount(render);
})();
