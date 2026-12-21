/* Panel de preparación de pedidos. */
(function () {
  'use strict';
  var D = NX.data, esc = NX.esc;
  var GOOD = '#047857', BAD = '#B91C1C', NEUTRAL = '#64748B';
  var view = { period: 7, threshold: 24, weekends: true };

  function delta(cur, prev, higherIsBetter, unit) {
    if (prev == null) return { text: 'Sin periodo anterior en los datos', color: NEUTRAL };
    var v = unit === 'rel' ? (prev === 0 ? 0 : (cur - prev) / prev * 100) : cur - prev;
    var up = v >= 0;
    return {
      text: (up ? '▲ +' : '▼ ') + v.toFixed(1) + (unit === 'rel' ? '% vs periodo anterior' : ' pts vs periodo anterior'),
      color: up === higherIsBetter ? GOOD : BAD,
    };
  }

  function kpi(label, icon, iconColor, iconBg, value, valueColor, body) {
    return '<article class="kpi"><div class="kpi__head"><h2>' + label + '</h2>' +
      '<span class="kpi__icon" style="background:' + iconBg + '">' + NX.icon(icon, { size: 22, color: iconColor }) + '</span></div>' +
      '<div class="kpi__value"' + (valueColor ? ' style="color:' + valueColor + '"' : '') + '>' + value + '</div>' + body + '</article>';
  }
  function line(text, color, cls) {
    return '<div class="' + (cls || 'kpi__delta') + '"' + (color ? ' style="color:' + color + '"' : '') + '>' + esc(text) + '</div>';
  }

  function renderKpis() {
    var k = D.kpis[view.period], c = k.cur, p = k.prev;
    var onTime = view.threshold === 24 ? c.p24 : c.p48;
    var prevOnTime = p ? (view.threshold === 24 ? p.p24 : p.p48) : null;
    var ok = c.rate < D.returnTarget;
    var meta = ok ? 'Óptimo (< 3.5%)' : 'Sobre la meta (< 3.5%)';
    var d1 = delta(c.shipped, p && p.shipped, true, 'rel');
    var d2 = delta(onTime, prevOnTime, true, 'pts');
    var d3 = delta(c.cycle, p && p.cycle, false, 'rel');
    var d4 = delta(c.rate, p && p.rate, false, 'pts');

    var thresholdToggle =
      '<div class="filter-row only-desktop" style="gap: 8px"><span class="kpi__sub">Meta SLA: ≤</span>' +
      '<div role="group" aria-label="Umbral de puntualidad" class="mini-toggle">' +
      [24, 48].map(function (h) {
        return '<button type="button" id="thr-' + h + '" data-threshold="' + h + '" aria-pressed="' + (view.threshold === h) + '">' + h + 'h</button>';
      }).join('') + '</div><span class="kpi__sub">despacho</span></div>';

    document.getElementById('kpis').innerHTML =
      kpi('Pedidos enviados:', 'boxCheck', '#0B1628', '#F1F5F9', NX.formatInt(c.shipped), null,
        line(d1.text, d1.color) + '<div class="kpi__sub only-desktop">En el periodo seleccionado</div>') +
      kpi('Puntualidad:', 'clock', '#059669', '#E7F8F1', onTime.toFixed(1) + '%', '#059669',
        '<div class="only-desktop">' + line(d2.text, d2.color) + '</div>' + thresholdToggle +
        '<div class="only-mobile"><div class="kpi__sub">Meta SLA: ≤ ' + view.threshold + 'h despacho</div></div>') +
      kpi('Tiempo de ciclo:', 'hourglass', '#0369A1', '#E0F2FE', c.cycle.toFixed(1) + 'h', null,
        '<div class="only-desktop">' + line(d3.text, d3.color) + '</div>' + line('De recibido a enviado', null, 'kpi__sub')) +
      kpi('Tasa de devolución:', 'returns', '#4D7C0F', '#EEF7E4', c.rate.toFixed(1) + '%', ok ? '#4D7C0F' : '#B91C1C',
        '<div class="only-desktop">' + line(d4.text, d4.color) + '</div>' +
        '<div class="kpi__sub"><span>' + meta + '</span><span class="only-desktop"> · ' + c.returned + ' devueltos / ' + c.shipped + ' enviados</span></div>');
  }

  function xLabels(series) {
    var n = series.length;
    if (!n) return ['', '', ''];
    return [NX.shortDate(series[0][0]), NX.shortDate(series[Math.floor((n - 1) / 2)][0]), NX.shortDate(series[n - 1][0])];
  }
  function axis(max, right) {
    return '<div class="chart__axis' + (right ? ' chart__axis--right' : '') + '">' +
      (right ? '<span>100%</span><span>50%</span><span>0%</span>' : '<span>' + max + '</span><span>' + Math.round(max / 2) + '</span><span>0</span>') + '</div>';
  }
  function legend(items, gap) {
    return '<div class="legend"' + (gap ? ' style="gap:' + gap + 'px"' : '') + '>' + items.map(function (i) {
      return '<span><i' + (i[2] ? ' class="line"' : '') + ' style="background:' + i[0] + '"></i>' + i[1] + '</span>';
    }).join('') + '</div>';
  }

  function renderCharts(series) {
    var n = series.length;
    var x = xLabels(series);
    var xRow = function (extra) { return '<div class="chart__x"' + (extra || '') + '><span>' + x[0] + '</span><span>' + x[1] + '</span><span>' + x[2] + '</span></div>'; };

    // Pedidos a lo largo del tiempo
    var max1 = Math.ceil(Math.max.apply(null, [1].concat(series.map(function (d) { return Math.max(d[2], d[3]); }))) / 5) * 5;
    var pts = function (idx) {
      return series.map(function (d, i) {
        var px = n > 1 ? i / (n - 1) * 600 : 300;
        return px.toFixed(1) + ',' + (200 - d[idx] / max1 * 190).toFixed(1);
      }).join(' ');
    };
    var shipped = pts(3);
    var vs = 'vector-effect="non-scaling-stroke"';
    var chart1 = '<article class="card card--lg chart-card"><h2 class="card-title">Pedidos a lo largo del tiempo</h2>' +
      '<div class="chart">' + axis(max1) + '<div class="chart__plot">' +
      '<svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Pedidos recibidos y enviados por día">' +
      '<line x1="0" y1="10" x2="600" y2="10" stroke="#EEF2F7" ' + vs + '/><line x1="0" y1="105" x2="600" y2="105" stroke="#EEF2F7" ' + vs + '/>' +
      '<line x1="0" y1="200" x2="600" y2="200" stroke="#CBD5E1" ' + vs + '/>' +
      '<polygon points="0,200 ' + shipped + ' 600,200" fill="#CCFBF1" fill-opacity="0.9"/>' +
      '<polyline points="' + shipped + '" fill="none" stroke="#0D9488" stroke-width="2" ' + vs + '/>' +
      '<polyline points="' + pts(2) + '" fill="none" stroke="#3B82F6" stroke-width="2" ' + vs + '/></svg></div></div>' +
      xRow() + legend([['#3B82F6', 'Pedidos recibidos'], ['#0D9488', 'Pedidos enviados']], 18) + '</article>';

    // Desglose de envíos puntuales
    var max2 = Math.ceil(Math.max.apply(null, [1].concat(series.map(function (d) { return d[4] + d[5] + d[6]; }))) / 5) * 5;
    var scale = 196 / max2;
    var bars = series.map(function (d) {
      return '<div class="chart__bar" title="' + NX.shortDate(d[0]) + ': ' + d[4] + ' anticipados, ' + d[5] + ' puntuales, ' + d[6] + ' tardíos">' +
        '<span style="height:' + Math.round(d[6] * scale) + 'px;background:#EF4444"></span>' +
        '<span style="height:' + Math.round(d[5] * scale) + 'px;background:#0D9488"></span>' +
        '<span style="height:' + Math.round(d[4] * scale) + 'px;background:#67E8F9"></span></div>';
    }).join('');
    var rate = series.map(function (d, i) {
      var t = d[4] + d[5] + d[6];
      if (!t) return null;
      return ((i + 0.5) / n * 600).toFixed(1) + ',' + (200 - (d[4] + d[5]) / t * 190).toFixed(1);
    }).filter(Boolean).join(' ');
    var chart2 = '<article class="card card--lg chart-card"><h2 class="card-title">Desglose de envíos puntuales (≤' + view.threshold + 'h)</h2>' +
      '<div class="chart">' + axis(max2) + '<div class="chart__plot">' +
      '<div class="chart__bars" role="img" aria-label="Envíos por día según puntualidad">' + bars + '</div>' +
      '<svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" style="pointer-events:none">' +
      '<polyline points="' + rate + '" fill="none" stroke="#8B5CF6" stroke-width="1.8" ' + vs + '/></svg></div>' + axis(0, true) + '</div>' +
      xRow(' style="padding-right:38px"') +
      legend([['#67E8F9', 'Anticipado (≤3h)'], ['#0D9488', 'Puntual'], ['#EF4444', 'Tardío'], ['#8B5CF6', 'Tasa de puntualidad', true]]) + '</article>';

    document.getElementById('charts').innerHTML = chart1 + chart2;
  }

  function renderQueue() {
    var queue = D.pickQueue.filter(function (r) { return NX.matchesMerchant(r.merchant); });
    document.getElementById('queue-rows').innerHTML = queue.map(function (r) {
      return '<tr><td class="strong">' + r.id + '</td><td>' + esc(r.merchant) + '</td><td>' + r.status + '</td>' +
        '<td class="num">' + r.units + '</td><td class="num">' + r.deadline + '</td><td>' +
        NX.pill(r.overdue ? 'danger' : 'success', r.overdue ? 'Vencido ' + r.overdue : 'A tiempo', { bold: true }) + '</td></tr>';
    }).join('');
    document.getElementById('queue-empty').hidden = queue.length > 0;
    document.getElementById('queue-list').innerHTML = (queue.length ? '' : '<p class="empty">No hay pedidos de este comerciante en la cola.</p>') +
      queue.slice(0, 4).map(function (r) {
        return '<div class="queue-list__row"><div style="display:flex;flex-direction:column;gap:2px">' +
          '<span style="font-weight:700;font-size:14px">' + r.id + '</span><span class="cell-sub">' + r.status + ' · ' + r.short + '</span></div>' +
          NX.pill(r.overdue ? 'danger' : 'success', r.overdue ? 'Vencido' : 'A tiempo', { bold: true, sm: true }) + '</div>';
      }).join('');
  }

  function render() {
    document.querySelectorAll('[data-period]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.period) === view.period));
    });
    var days = D.daily.slice(-view.period);
    var series = days.filter(function (d) { return view.weekends || d[1] < 5; });
    document.getElementById('range').textContent = NX.shortDate(days[0][0]) + ' – ' + NX.shortDate(days[days.length - 1][0]) + ' 2026';
    document.getElementById('scope').innerHTML = NX.scopeNote('los indicadores y gráficas son de todos los comerciantes; la cola sí se filtra');
    renderKpis();
    renderCharts(series);
    renderQueue();
  }

  document.getElementById('page').addEventListener('click', function (e) {
    var b = e.target.closest('[data-period], [data-threshold]');
    if (!b) return;
    if (b.dataset.period) view.period = Number(b.dataset.period);
    if (b.dataset.threshold) view.threshold = Number(b.dataset.threshold);
    NX.preserveFocus(render);
  });
  document.getElementById('weekends').addEventListener('change', function (e) {
    view.weekends = e.target.checked;
    render();
  });

  NX.mount(render);
})();
