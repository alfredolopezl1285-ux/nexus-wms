/* Recepción de órdenes de compra. */
(function () {
  'use strict';
  var D = NX.data, esc = NX.esc, LOC = D.receivingLocation;
  var TONE = { Parcial: 'orange', Pendiente: 'neutral', Recibida: 'success' };
  var view = {
    tab: 'open',
    selected: 'OC-0010',
    now: {},        // unidades contadas en esta entrega, por SKU (sin confirmar)
    confirmed: {},  // unidades confirmadas en esta sesión, por SKU
    message: '',
  };

  function totals(po) {
    if (!po.lines) return { expected: po.expected, received: po.expected, status: po.status };
    var exp = 0, rec = 0;
    po.lines.forEach(function (l) { exp += l.expected; rec += l.received + (view.confirmed[l.sku] || 0); });
    return { expected: exp, received: rec, status: rec >= exp ? 'Recibida' : po.status };
  }
  function pct(po) { var t = totals(po); return Math.round(t.received / t.expected * 100); }
  function dateLabel(po, long) {
    var closed = totals(po).status === 'Recibida' && !po.lines;
    return long ? (closed ? 'Recibida el ' : 'Entrega esperada el ') + NX.shortDate(po.date) + ' 2026'
      : (closed ? 'Recibida ' : 'Esperada ') + NX.shortDate(po.date);
  }

  function model() {
    var visible = D.purchaseOrders.filter(function (po) { return NX.matchesMerchant(po.merchant); });
    var open = visible.filter(function (po) { return totals(po).status !== 'Recibida'; });
    var closed = visible.filter(function (po) { return totals(po).status === 'Recibida'; });
    var listed = view.tab === 'open' ? open : closed;
    // Si el filtro oculta la orden elegida, se muestra la primera visible.
    var sel = visible.filter(function (po) { return po.id === view.selected; })[0] || listed[0] || visible[0];
    var t = totals(sel);
    var editable = !!sel.lines && t.status !== 'Recibida';
    var lines = (sel.lines || []).map(function (l) {
      var prev = l.received + (view.confirmed[l.sku] || 0), cur = view.now[l.sku] || 0;
      return Object.assign({}, l, { prev: prev, cur: cur, max: l.expected - prev, missing: l.expected - prev - cur });
    });
    var totalNow = lines.reduce(function (s, l) { return s + l.cur; }, 0);
    return { visible: visible, open: open, closed: closed, listed: listed, sel: sel, t: t, editable: editable, lines: lines, totalNow: totalNow };
  }

  function render() {
    var m = model(), sel = m.sel;
    document.getElementById('scope').innerHTML = NX.scopeNote();

    var november = m.closed.filter(function (po) { return po.date.slice(5, 7) === '11'; });
    var pending = m.open.reduce(function (s, po) { var t = totals(po); return s + t.expected - t.received; }, 0);
    var stat = function (label, value, sub) {
      return '<article class="stat"><h2>' + label + '</h2><div class="stat__value">' + value + '</div><div class="stat__sub">' + sub + '</div></article>';
    };
    document.getElementById('stats').innerHTML =
      stat('Órdenes por recibir', m.open.length, 'Pendientes o parciales') +
      stat('Unidades pendientes', pending, 'Esperadas menos recibidas') +
      stat('Recibidas en noviembre', november.length, NX.formatInt(november.reduce(function (s, po) { return s + totals(po).expected; }, 0)) + ' unidades');

    document.getElementById('list').innerHTML =
      NX.tabs('rtab', 'Estado de la orden', [
        { value: 'open', label: 'Por recibir', count: m.open.length },
        { value: 'received', label: 'Recibidas', count: m.closed.length },
      ], view.tab, true) +
      m.listed.map(function (po) {
        var t = totals(po);
        return '<button type="button" class="select-card" style="gap:6px" id="po-' + po.id + '" data-po="' + po.id + '" aria-pressed="' + (po.id === sel.id) + '">' +
          '<span class="select-card__row"><span class="select-card__id">' + po.id + '</span>' + NX.pill(TONE[t.status], t.status, { sm: true }) + '</span>' +
          '<span class="cell-sub">' + esc(po.merchant) + ' · ' + po.supplier + '</span>' +
          '<span class="select-card__row cell-sub" style="font-size:11px"><span>' + dateLabel(po) + '</span><span>' + t.received + ' / ' + t.expected + ' uds.</span></span>' +
          '<span style="width:100%"><span class="progress progress--thin" style="display:block"><span style="width:' + pct(po) + '%"></span></span></span></button>';
      }).join('') +
      (m.listed.length ? '' : '<p class="hint" style="padding:8px 4px">No hay órdenes en esta lista.</p>');

    var html = '<div class="detail-head"><div class="detail-head__meta"><h2>' + sel.id + '</h2>' +
      '<span class="muted">' + esc(sel.merchant) + ' · ' + sel.supplier + '</span><span class="cell-sub">' + dateLabel(sel, true) + '</span></div>' +
      '<div class="detail-head__side" style="gap:6px">' + NX.pill(TONE[m.t.status], m.t.status, { sm: true }) +
      '<span class="cell-sub">Llega a <strong style="color:#1E293B">' + LOC + '</strong></span></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:12px">' +
      '<span style="font-weight:600">Progreso de la orden</span><span class="num" style="color:#334155">' + m.t.received + ' de ' + m.t.expected + ' unidades (' + pct(sel) + '%)</span></div>' +
      '<div class="progress progress--thick"><span style="width:' + pct(sel) + '%"></span></div></div>';

    if (m.editable) {
      html += '<label class="scan-field">' + NX.icon('barcode', { size: 18, color: '#0B1628' }) + '<span class="scan-field__label">Escanear</span>' +
        '<input type="text" inputmode="numeric" id="scan" placeholder="Cada escaneo suma una unidad al producto"></label>';
    }
    if (view.message) html += '<p role="status" class="status-ok">' + esc(view.message) + '</p>';

    if (m.lines.length) {
      var dis = m.editable ? '' : ' disabled';
      html += '<div class="boxed"><table class="table table--boxed"><thead><tr><th scope="col">Producto</th><th scope="col" class="right">Esperado</th>' +
        '<th scope="col" class="right">Ya recibido</th><th scope="col" class="center">Recibir ahora</th><th scope="col" class="right">Falta</th></tr></thead><tbody>' +
        m.lines.map(function (l) {
          return '<tr><td><div style="font-weight:600">' + esc(l.name) + '</div><div class="cell-sub">' + l.sku + ' · ' + l.barcode + '</div></td>' +
            '<td class="right num">' + l.expected + '</td><td class="right num">' + l.prev + '</td>' +
            '<td><div class="stepper">' +
            '<button type="button" class="stepper__btn" id="minus-' + l.sku + '" data-qty="' + l.sku + '" data-to="' + (l.cur - 1) + '" aria-label="Quitar una unidad de ' + esc(l.name) + '"' + dis + '>−</button>' +
            '<span class="stepper__value" aria-live="polite">' + l.cur + '</span>' +
            '<button type="button" class="stepper__btn" id="plus-' + l.sku + '" data-qty="' + l.sku + '" data-to="' + (l.cur + 1) + '" aria-label="Sumar una unidad de ' + esc(l.name) + '"' + dis + '>+</button>' +
            '<button type="button" class="btn btn--small" id="all-' + l.sku + '" data-qty="' + l.sku + '" data-to="' + l.max + '" style="color:#0B1628;font-weight:600;padding:0 10px"' + dis + '>Todo</button>' +
            '</div></td><td class="right num" style="font-weight:600;color:' + (l.missing === 0 ? '#065F46' : '#9A3412') + '">' + l.missing + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    var summary = !sel.lines ? 'Orden recibida completa por el supervisor de Almacén Sur.'
      : m.editable ? (m.totalNow > 0 ? 'Se registrarán ' + m.totalNow + ' unidades como entradas en ' + LOC + '; después se ubican desde Traslados.' : 'Escanee o capture lo que llegó en esta entrega.')
        : 'Orden completa. La mercancía está en ' + LOC + ' lista para ubicar.';
    html += '<div class="row-end" style="align-items:center;gap:12px"><span class="hint" style="flex-grow:1">' + summary + '</span>' +
      (m.editable ? '<button type="button" class="btn btn--primary btn--lg" id="confirm"' + (m.totalNow > 0 ? '' : ' disabled') + '>Confirmar recepción</button>' : '') + '</div>';
    document.getElementById('station').innerHTML = html;
  }

  function setQty(sku, value) {
    var line = model().lines.filter(function (l) { return l.sku === sku; })[0];
    view.now[sku] = Math.max(0, Math.min(line.max, value));
  }

  var pageEl = document.getElementById('page');
  pageEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab], [data-po], [data-qty], #confirm');
    if (!t) return;
    if (t.dataset.tab) view.tab = t.dataset.tab;
    else if (t.dataset.po) { view.selected = t.dataset.po; view.message = ''; }
    else if (t.dataset.qty) setQty(t.dataset.qty, Number(t.dataset.to));
    else if (t.id === 'confirm') {
      var total = model().totalNow;
      if (!total) return;
      Object.keys(view.now).forEach(function (k) { view.confirmed[k] = (view.confirmed[k] || 0) + view.now[k]; });
      view.now = {};
      view.message = 'Recepción confirmada: ' + total + ' unidades en ' + LOC;
    }
    NX.preserveFocus(render);
  });
  pageEl.addEventListener('input', function (e) {
    if (e.target.id !== 'scan') return;
    var hit = model().lines.filter(function (l) { return l.barcode === e.target.value.trim(); })[0];
    if (!hit) return;
    var next = Math.min(hit.max, hit.cur + 1);
    view.now[hit.sku] = next;
    view.message = hit.name + ': ' + next + ' unidades en esta recepción';
    NX.preserveFocus(render); // el campo vuelve vacío y con el foco
  });

  NX.mount(render);
})();
