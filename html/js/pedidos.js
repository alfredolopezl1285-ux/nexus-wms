/* Pedidos de venta + formulario "Nuevo pedido". */
(function () {
  'use strict';
  var D = NX.data, esc = NX.esc;
  var view = { status: 'Todos', query: '', justCreated: null };

  var STATUS_TONE = { Nuevo: 'neutral', 'En picking': 'orange', Pickeado: 'amber', Embalado: 'blue', Enviado: 'green' };
  var PUNCTUALITY_COLOR = { Anticipado: '#1D4ED8', Puntual: '#166534', 'Tardío': '#B91C1C', Vencido: '#B91C1C' };

  function render() {
    var st = NX.state();
    var mine = NX.orders().filter(function (o) { return NX.matchesMerchant(o.merchant); });
    var q = view.query.trim().toLowerCase();
    var rows = mine.filter(function (o) {
      if (view.status !== 'Todos' && o.status !== view.status) return false;
      if (!q) return true;
      return [o.id, o.external, o.customer, o.city, o.merchant].join(' ').toLowerCase().indexOf(q) >= 0;
    });

    // Sin filtro: totales de 60 días más los pedidos creados (todos empiezan como Nuevo).
    // Con filtro: solo se conocen los pedidos recientes por comerciante, así que se cuentan esos.
    function count(s) {
      if (NX.isFiltered()) return s === 'Todos' ? mine.length : mine.filter(function (o) { return o.status === s; }).length;
      return D.orderTotals[s] + (s === 'Todos' || s === 'Nuevo' ? st.created.length : 0);
    }

    document.getElementById('subtitle').textContent = NX.isFiltered()
      ? 'Almacén Sur · ' + mine.length + ' pedidos recientes de ' + st.merchant
      : 'Almacén Sur · ' + count('Todos') + ' pedidos en los últimos 60 días';
    document.getElementById('scope').innerHTML = NX.scopeNote();

    var c = view.justCreated;
    document.getElementById('toast').innerHTML = c
      ? '<div class="toast" role="status">' + NX.icon('check', { size: 18, stroke: 2.4 }) + '<span>' + c.id + ' creado para ' + esc(c.merchant) +
        ' · límite SLA ' + c.deadline + (NX.matchesMerchant(c.merchant) ? '' : ' · no aparece en la lista porque el filtro de comerciante es ' + esc(st.merchant)) + '</span></div>'
      : '';

    document.getElementById('tabs').innerHTML = NX.tabs('tab', 'Estado del pedido',
      ['Todos'].concat(D.orderStatuses).map(function (s) { return { value: s, label: s, count: count(s) }; }), view.status);

    document.getElementById('rows').innerHTML = rows.map(function (o) {
      var sub = o.cycle != null ? 'Ciclo ' + o.cycle.toFixed(1) + ' h' : o.punctuality === 'Vencido' ? 'Sin enviar' : 'Sin enviar aún';
      var punct = o.punctuality
        ? '<div style="color:' + PUNCTUALITY_COLOR[o.punctuality] + ';font-weight:600">' + o.punctuality + '</div>'
        : '<div style="color:#64748B">En proceso</div>';
      return '<tr' + (c && c.id === o.id ? ' class="row-new"' : '') + '>' +
        '<td><div style="font-weight:600">' + o.id + '</div><div class="cell-sub">' + esc(o.external) + '</div></td>' +
        '<td>' + esc(o.merchant) + '</td>' +
        '<td><div>' + esc(o.customer) + '</div><div class="cell-sub">' + esc(o.city) + '</div></td>' +
        '<td>' + NX.pill(STATUS_TONE[o.status], o.status) + '</td>' +
        '<td class="num">' + o.received + '</td><td class="num">' + o.deadline + '</td>' +
        '<td>' + punct + '<div class="cell-sub">' + sub + '</div></td>' +
        '<td class="right num">' + o.units + '</td><td>' + esc(o.carrier || '—') + '</td></tr>';
    }).join('');
    document.getElementById('empty').hidden = rows.length > 0;
    document.getElementById('showing').textContent = 'Mostrando ' + rows.length + ' de los ' + mine.length + ' pedidos más recientes';
  }

  document.getElementById('tabs').addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]');
    if (!t) return;
    view.status = t.dataset.tab;
    NX.preserveFocus(render);
  });
  document.getElementById('search').addEventListener('input', function (e) {
    view.query = e.target.value;
    render();
  });

  /* ───────── Formulario "Nuevo pedido" ───────── */

  var dialog = document.getElementById('order-dialog');
  var form = document.getElementById('order-form');
  var FIELDS = ['merchant', 'customer', 'city', 'units'];

  function nextNumber() {
    return Math.max.apply(null, NX.orders().map(function (o) { return Number(o.id.slice(4)); })) + 1;
  }
  /* El reloj de la demo avanza un minuto por pedido para mantener el orden de más nuevo a más antiguo. */
  function receivedAt() {
    return new Date(NX.DEMO_NOW.getTime() + NX.state().created.length * 60000);
  }
  function external() {
    var ch = form.channel.value;
    return ch === 'Shopify' ? '#' + (nextNumber() + 1000) : ch;
  }
  function updateSummary() {
    var rec = receivedAt();
    document.getElementById('new-id').textContent = 'PED-' + String(nextNumber()).padStart(6, '0');
    document.getElementById('external').textContent = external();
    document.getElementById('received').textContent = NX.formatDateTime(rec);
    document.getElementById('deadline').textContent = NX.formatDateTime(NX.slaDeadline(rec));
  }
  function setError(name, msg) {
    var input = form.elements[name];
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById('err-' + name).textContent = msg || '';
  }
  function validate() {
    var e = {};
    if (!form.merchant.value) e.merchant = 'Elija el comerciante.';
    if (!form.customer.value.trim()) e.customer = 'Escriba el nombre del cliente.';
    if (!form.city.value.trim()) e.city = 'Escriba la ciudad de entrega.';
    var u = form.units.value, n = Number(u);
    if (!u) e.units = 'Indique cuántas unidades lleva.';
    else if (!Number.isInteger(n) || n < 1 || n > 999) e.units = 'Use un número entero entre 1 y 999.';
    return e;
  }

  document.getElementById('new-order').addEventListener('click', function () {
    form.reset();
    form.merchant.value = NX.isFiltered() ? NX.state().merchant : '';
    FIELDS.forEach(function (f) { setError(f, ''); });
    updateSummary();
    dialog.showModal();
  });
  form.channel.addEventListener('change', updateSummary);
  FIELDS.forEach(function (f) {
    form.elements[f].addEventListener('input', function () { setError(f, ''); });
  });
  dialog.addEventListener('click', function (e) {
    // Clic en el fondo (fuera del formulario) o en "Cancelar"/"Cerrar".
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = validate();
    FIELDS.forEach(function (f) { setError(f, errors[f]); });
    var first = FIELDS.filter(function (f) { return errors[f]; })[0];
    if (first) { form.elements[first].focus(); return; }

    var rec = receivedAt();
    var order = {
      id: 'PED-' + String(nextNumber()).padStart(6, '0'),
      external: external(),
      merchant: form.merchant.value,
      customer: form.customer.value.trim(),
      city: form.city.value.trim(),
      status: 'Nuevo',
      received: NX.formatDateTime(rec),
      deadline: NX.formatDateTime(NX.slaDeadline(rec)),
      punctuality: null, cycle: null,
      units: Number(form.units.value),
      carrier: null,
    };
    dialog.close();
    view.status = 'Todos';
    view.query = '';
    document.getElementById('search').value = '';
    view.justCreated = order;
    NX.addOrder(order); // guarda y vuelve a pintar
    document.getElementById('new-order').focus();
  });

  NX.mount(render);
})();
