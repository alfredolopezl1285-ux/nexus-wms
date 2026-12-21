/* Embalaje: verificar productos → caja, peso y foto → datos de envío. */
(function () {
  'use strict';
  var D = NX.data, esc = NX.esc, O = D.packOrders;
  var STEPS = ['Verificar productos', 'Caja, peso y foto', 'Datos de envío'];
  var jobs = JSON.parse(JSON.stringify(D.packInitial));
  var view = { selected: 'PED-000651' };

  function visible() {
    return D.packQueueOrder.filter(function (id) { return NX.matchesMerchant(O[id].merchant); });
  }
  function workable(id) { return visible().indexOf(id) >= 0 && jobs[id].status !== 'Enviado'; }
  /* Si el filtro oculta el pedido elegido, se trabaja el siguiente visible. */
  function current() {
    return workable(view.selected) ? view.selected : (D.packWorkOrder.filter(workable)[0] || '');
  }
  function units(id) { return O[id].lines.reduce(function (s, l) { return s + l.qty; }, 0); }
  function note(id) { return jobs[id].status === 'Embalado' && !O[id].packedNote ? 'Embalado en esta sesión' : O[id].note; }
  function sla(id) { return NX.pill(O[id].overdue ? 'danger' : 'success', O[id].overdue ? 'Vencido' : 'A tiempo', { sm: true }); }

  function queueCard(title, ids, empty, cur) {
    return '<div class="card card--list"><h2 class="list-heading">' + title + ' <span>' + ids.length + '</span></h2>' +
      ids.map(function (id) {
        var o = O[id];
        return '<button type="button" class="select-card" id="pick-' + id + '" data-pick="' + id + '" aria-pressed="' + (id === cur) + '">' +
          '<span class="select-card__row"><span class="select-card__id">' + id + '</span>' + sla(id) + '</span>' +
          '<span class="cell-sub">' + esc(o.merchant) + ' · ' + units(id) + ' uds. · ' + esc(o.city) + '</span>' +
          '<span class="cell-sub" style="font-size:11px">' + esc(note(id)) + '</span></button>';
      }).join('') + (ids.length ? '' : '<p class="hint" style="padding:8px 4px">' + empty + '</p>') + '</div>';
  }

  function progress(id) {
    var o = O[id], j = jobs[id];
    var all = o.lines.every(function (l) { return j.verified[l.sku]; });
    var weightOk = Number(j.weight) > 0;
    return {
      all: all,
      ready: all && !!j.box && weightOk,
      canShip: j.status === 'Embalado' && !!j.carrier && j.tracking.length >= 8,
      missing: [!all && 'verificar todos los productos', !j.box && 'elegir la caja', !weightOk && 'capturar el peso'].filter(Boolean),
    };
  }

  function stationHtml(id) {
    var o = O[id], j = jobs[id], p = progress(id);
    var stage = j.status === 'Pickeado' ? (p.all ? 2 : 1) : 3;
    var html = '<div class="detail-head"><div class="detail-head__meta">' +
      '<h2>' + id + ' <span class="muted" style="font-size:13px;font-weight:500">' + o.external + '</span></h2>' +
      '<span class="muted">' + esc(o.merchant) + ' · ' + esc(o.customer) + ', ' + esc(o.city) + '</span>' +
      '<span class="cell-sub">' + esc(note(id)) + '</span></div>' +
      '<div class="detail-head__side">' + sla(id) + '<span class="cell-sub">Límite SLA: ' + o.deadline + '</span></div></div>';

    html += '<ol aria-label="Pasos" class="steps">' + STEPS.map(function (label, i) {
      var n = i + 1, done = n < stage, active = n === stage;
      return '<li class="' + NX.cx('step', active && 'step--active', done && 'step--done') + '"' + (active ? ' aria-current="step"' : '') + '>' +
        '<span class="step__num">' + (done ? '✓' : n) + '</span>' + label + '</li>';
    }).join('') + '</ol>';

    if (j.status === 'Pickeado') {
      html += '<div style="display:flex;flex-direction:column;gap:10px"><h3 class="section-title">1. Verifique cada producto</h3>' +
        '<label class="scan-field">' + NX.icon('barcode', { size: 18, color: '#0B1628' }) + '<span class="scan-field__label">Escanear</span>' +
        '<input type="text" inputmode="numeric" id="scan" placeholder="Escanee el código de barras del producto"></label>' +
        '<div class="check-list">' + o.lines.map(function (l) {
          var ok = !!j.verified[l.sku];
          return '<div class="' + NX.cx('check-row', ok && 'check-row--ok') + '"><span class="check-dot">' + (ok ? NX.icon('check', { size: 14, stroke: 3 }) : '') + '</span>' +
            '<div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-weight:600">' + esc(l.name) + '</span>' +
            '<span class="cell-sub">' + l.sku + ' · ' + l.barcode + ' · de ' + l.loc + '</span></div>' +
            '<span class="num" style="font-weight:600">× ' + l.qty + '</span>' +
            '<button type="button" class="btn btn--small" id="ver-' + l.sku + '" data-verify="' + l.sku + '">' + (ok ? 'Deshacer' : 'Verificar a mano') + '</button></div>';
        }).join('') + '</div></div>';

      html += '<div style="display:flex;flex-direction:column;gap:10px"><h3 class="section-title">2. Elija la caja</h3>' +
        '<div role="radiogroup" aria-label="Caja de envío" class="option-grid">' + D.boxes.map(function (b) {
          return '<button type="button" role="radio" class="option" id="box-' + b.id + '" data-box="' + b.id + '" aria-checked="' + (j.box === b.id) + '">' +
            NX.icon('box', { size: 26, stroke: 1.5 }) + '<span style="font-weight:600">' + b.name + '</span>' +
            '<small>' + b.size + ' cm · hasta ' + b.maxKg + ' kg</small><small>' + b.stock + ' en stock</small></button>';
        }).join('') + '</div></div>';

      html += '<div class="row-end"><label class="field">3. Peso del bulto (kg)' +
        '<input type="number" min="0" step="0.01" placeholder="0.00" id="weight" value="' + esc(j.weight) + '" style="width:160px"></label>' +
        '<button type="button" class="btn btn--dashed">' + NX.icon('camera', { size: 18 }) + 'Tomar foto del bulto</button>' +
        '<div class="spacer"></div>' +
        '<button type="button" class="btn btn--primary btn--lg" id="pack"' + (p.ready ? '' : ' disabled') + '>Marcar embalado</button></div>' +
        '<p class="hint" id="pack-hint">' + (p.ready ? 'Listo para embalar.' : 'Falta: ' + p.missing.join(', ') + '.') + '</p>';
    } else {
      var box = D.boxes.filter(function (b) { return b.id === j.box; })[0];
      html += '<div style="display:flex;flex-direction:column;gap:16px"><div class="summary-strip">' +
        '<span><strong>Caja:</strong> ' + (box ? box.name + ' ' + box.size + ' cm' : '—') + '</span><span class="sep">|</span>' +
        '<span><strong>Peso:</strong> ' + (j.weight ? esc(j.weight) + ' kg' : '—') + '</span><span class="sep">|</span>' +
        '<span><strong>Embalado:</strong> ' + esc(o.packedNote || 'hoy, en esta estación') + '</span></div>' +
        '<h3 class="section-title">Datos de envío</h3><div class="row-end">' +
        '<label class="field">Transportista<select id="carrier" style="min-width:200px"><option value="">Elegir…</option>' +
        D.carriers.map(function (c) { return '<option' + (c === j.carrier ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
        '<label class="field" style="flex:1 1 240px">Número de guía<input type="text" id="tracking" placeholder="Escanee la etiqueta de envío" value="' + esc(j.tracking) + '"></label>' +
        '<button type="button" class="btn btn--primary btn--lg" id="ship"' + (p.canShip ? '' : ' disabled') + '>Marcar enviado</button></div>' +
        '<p class="hint">Al marcarlo enviado se sella FECHA_ENVIADO y el pedido entra al panel con su ciclo y puntualidad.</p></div>';
    }
    return html;
  }

  function render() {
    document.getElementById('scope').innerHTML = NX.scopeNote();
    var vis = visible(), cur = current();
    var by = function (s) { return vis.filter(function (id) { return jobs[id].status === s; }); };
    var shipped = by('Enviado');
    document.getElementById('queues').innerHTML =
      queueCard('Por embalar', by('Pickeado'), 'No hay pedidos por embalar.', cur) +
      queueCard('Por enviar', by('Embalado'), 'No hay pedidos por enviar.', cur) +
      (shipped.length ? '<div class="card card--list" style="gap:6px"><h2 class="list-heading">Enviados en esta sesión</h2>' + shipped.map(function (id) {
        return '<div style="padding:6px 4px;font-size:12px;display:flex;justify-content:space-between;gap:8px"><span style="font-weight:600">' + id + '</span>' +
          '<span class="muted">' + esc(jobs[id].carrier) + ' · ' + esc(jobs[id].tracking) + '</span></div>';
      }).join('') + '</div>' : '');
    document.getElementById('station').innerHTML = cur ? stationHtml(cur)
      : '<div class="empty-state">' + NX.icon('boxOutline', { size: 36, color: '#94A3B8', stroke: 1.5 }) +
        '<strong>Todo listo</strong><span>No quedan pedidos por embalar ni por enviar.</span></div>';
  }

  /* Actualiza solo botones y avisos mientras se escribe, sin repintar los campos. */
  function updateButtons() {
    var p = progress(current());
    var pack = document.getElementById('pack'), ship = document.getElementById('ship'), hint = document.getElementById('pack-hint');
    if (pack) pack.disabled = !p.ready;
    if (hint) hint.textContent = p.ready ? 'Listo para embalar.' : 'Falta: ' + p.missing.join(', ') + '.';
    if (ship) ship.disabled = !p.canShip;
  }

  var pageEl = document.getElementById('page');
  pageEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pick], [data-verify], [data-box], #pack, #ship');
    if (!t) return;
    var id = current(), j = jobs[id];
    if (t.dataset.pick) view.selected = t.dataset.pick;
    else if (t.dataset.verify) j.verified[t.dataset.verify] = !j.verified[t.dataset.verify];
    else if (t.dataset.box) j.box = t.dataset.box;
    else if (t.id === 'pack' && progress(id).ready) j.status = 'Embalado';
    else if (t.id === 'ship' && progress(id).canShip) {
      j.status = 'Enviado';
      view.selected = D.packWorkOrder.filter(function (x) { return x !== id && workable(x); })[0] || '';
    }
    NX.preserveFocus(render);
  });
  pageEl.addEventListener('input', function (e) {
    var id = current(), j = jobs[id];
    if (e.target.id === 'scan') {
      var hit = O[id].lines.filter(function (l) { return l.barcode === e.target.value.trim(); })[0];
      if (hit) { j.verified[hit.sku] = true; NX.preserveFocus(render); }
    } else if (e.target.id === 'weight') { j.weight = e.target.value; updateButtons(); }
    else if (e.target.id === 'tracking') { j.tracking = e.target.value; updateButtons(); }
  });
  pageEl.addEventListener('change', function (e) {
    if (e.target.id === 'carrier') { jobs[current()].carrier = e.target.value; updateButtons(); }
  });

  NX.mount(render);
})();
