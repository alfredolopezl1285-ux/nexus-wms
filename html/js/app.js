/*
 * NEXUS Warehouse — código compartido por todas las páginas.
 * Dibuja el encabezado, la barra lateral, el menú móvil y el recorrido, guarda el
 * estado entre páginas (almacén, comerciante, pedidos nuevos) y ofrece utilidades.
 * Cada página llama a NX.mount(render) con la función que pinta su contenido.
 */
(function () {
  'use strict';
  var NX = window.NX;
  var D = NX.data;

  /* ───────── Utilidades ───────── */

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  NX.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  };
  NX.cx = function () {
    return Array.prototype.filter.call(arguments, Boolean).join(' ');
  };
  var MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  /* "2026-11-19" → "19 nov" */
  NX.shortDate = function (iso) {
    return Number(iso.slice(8, 10)) + ' ' + MONTHS[Number(iso.slice(5, 7)) - 1];
  };
  NX.formatInt = function (n) {
    return Number(n).toLocaleString('es-MX');
  };
  NX.pill = function (tone, text, opts) {
    opts = opts || {};
    return '<span class="' + NX.cx('pill', 'tone-' + tone, opts.sm && 'pill--sm', opts.bold && 'pill--bold') + '">' + NX.esc(text) + '</span>';
  };

  /*
   * Reloj de la demo y regla SLA. Los datos se tomaron el vie 20 nov 2026 a las 09:00.
   * 24 horas dentro de la ventana de operación (lunes 06:00 – viernes 15:00); si el límite
   * cae después del cierre del viernes, se suman las 63 horas cerradas del fin de semana.
   */
  NX.DEMO_NOW = new Date(2026, 10, 20, 9, 0);
  function windowClose(d) {
    var toFriday = (5 - d.getDay() + 7) % 7;
    var close = new Date(d.getFullYear(), d.getMonth(), d.getDate() + toFriday, 15, 0);
    if (d.getDay() === 6 || d.getDay() === 0) close.setDate(close.getDate() - 7);
    return close;
  }
  NX.slaDeadline = function (received, hours) {
    var due = new Date(received.getTime() + (hours || 24) * 3600000);
    return due > windowClose(received) ? new Date(due.getTime() + 63 * 3600000) : due;
  };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  /* "vie 20 nov, 09:00" */
  NX.formatDateTime = function (d) {
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  };

  /* ───────── Íconos (trazos del lienzo de diseño) ───────── */

  var ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    logo: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/>',
    warehouse: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8"/><path d="M7 17h10"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 004 0"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cubes: '<path d="M12 3l4 2.3v4.6L12 12 8 9.9V5.3z"/><path d="M8 12l4 2.3v4.6L8 21l-4-2.1v-4.6z"/><path d="M16 12l4 2.3v4.6L16 21l-4-2.1v-4.6z"/>',
    file: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
    package: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8M7.5 5.5l9 5"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    boxOutline: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>',
    boxCheck: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 4-2.2"/><path d="M16 17l2 2 4-4"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6.5"/>',
    truck: '<path d="M1 6h13v10H1z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    returns: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
    clipboard: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 9l2 2 4-4M9 16h6"/>',
    transfer: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4a3.5 3.5 0 010 7M18 14a6 6 0 013.5 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
    reset: '<path d="M4 11a8 8 0 112.3 5.7"/><path d="M4 4v7h7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    checklist: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    barcode: '<path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    sparkle: '<path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  };

  /* NX.icon('bell', { size: 24, color: '#fff', stroke: 2, label: 'Texto accesible' }) */
  NX.icon = function (name, o) {
    o = o || {};
    var size = o.size || 20;
    var a11y = o.label ? 'role="img" aria-label="' + NX.esc(o.label) + '"' : 'aria-hidden="true"';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (o.color || 'currentColor') +
      '" stroke-width="' + (o.stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;' + (o.style || '') + '" ' + a11y + '>' +
      (ICONS[name] || '') + '</svg>';
  };

  /* Reemplaza <i data-icon="nombre" data-size="16" data-color="#..." data-stroke="2" data-label="..."> por su SVG. */
  NX.hydrateIcons = function (root) {
    (root || document).querySelectorAll('i[data-icon]').forEach(function (el) {
      el.outerHTML = NX.icon(el.dataset.icon, {
        size: Number(el.dataset.size) || 20,
        color: el.dataset.color,
        stroke: Number(el.dataset.stroke) || undefined,
        label: el.dataset.label,
      });
    });
  };

  /* Vuelve a pintar sin perder el foco ni la posición del cursor del campo activo (por su id). */
  NX.preserveFocus = function (fn) {
    var a = document.activeElement;
    var id = a && a.id;
    var start = null, end = null;
    try { start = a.selectionStart; end = a.selectionEnd; } catch (e) { /* no admite selección */ }
    fn();
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el !== document.activeElement) {
      el.focus();
      try { if (start != null) el.setSelectionRange(start, end); } catch (e) { /* number, select… */ }
    }
  };

  /* ───────── Estado compartido entre páginas (localStorage) ───────── */

  var KEY = 'nexus.demo.v1';
  var DEFAULTS = { warehouseId: 'sur', merchant: D.allMerchants, created: [], tourDone: false };
  var state;
  try { state = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { state = Object.assign({}, DEFAULTS); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado: solo en memoria */ }
  }

  NX.state = function () { return state; };
  NX.setState = function (patch) {
    state = Object.assign({}, state, patch);
    save();
    NX.refresh();
  };
  NX.warehouse = function () {
    return D.warehouses.filter(function (w) { return w.id === state.warehouseId; })[0] || D.warehouses[0];
  };
  NX.isFiltered = function () { return state.merchant !== D.allMerchants; };
  NX.matchesMerchant = function (m) { return !NX.isFiltered() || m === state.merchant; };
  /* Pedidos recientes, incluidos los creados en esta demo (más nuevos primero). */
  NX.orders = function () { return state.created.concat(D.orders); };
  NX.addOrder = function (o) { NX.setState({ created: [o].concat(state.created) }); };

  /* ───────── Piezas de interfaz reutilizables ───────── */

  /* Aviso de filtro por comerciante; vacío si no hay filtro. */
  NX.scopeNote = function (detail) {
    if (!NX.isFiltered()) return '';
    return '<div class="scope-note" role="status"><span>Filtrado por comerciante: <strong>' + NX.esc(state.merchant) + '</strong>' +
      (detail ? ' · ' + NX.esc(detail) : '') + '</span><button type="button" data-action="clear-merchant">Ver todos</button></div>';
  };

  /* Pestañas: options = [{ value, label, count }] */
  NX.tabs = function (id, label, options, value, compact) {
    return '<div role="tablist" aria-label="' + NX.esc(label) + '" class="' + NX.cx('tabs', compact && 'tabs--compact') + '">' +
      options.map(function (o, i) {
        return '<button type="button" role="tab" class="tab" id="' + id + '-' + i + '" data-tab="' + NX.esc(o.value) + '" aria-selected="' + (o.value === value) + '">' +
          NX.esc(o.label) + (o.count != null ? ' <span class="tab__count">' + o.count + '</span>' : '') + '</button>';
      }).join('') + '</div>';
  };

  /* ───────── Shell: encabezado, barra lateral, menú móvil, recorrido ───────── */

  function currentPage() { return document.body.dataset.page; }
  var mql = window.matchMedia('(max-width: 768px)');
  NX.isMobile = function () { return mql.matches; };

  var ui = { collapsed: false, drawer: false, tour: state.tourDone ? null : 1 };
  var pageRender = null;

  function tourVisible() { return NX.isMobile() && currentPage() === 'panel' && ui.tour !== null; }
  function menuOpen() {
    if (!NX.isMobile()) return !ui.collapsed;
    return ui.drawer || (tourVisible() && !!D.tour[ui.tour - 1].menu);
  }

  function dropdown(kind, where) {
    var isWh = kind === 'wh';
    var options = isWh
      ? D.warehouses.map(function (w) { return { value: w.id, label: w.name, hint: w.hasData ? '' : 'Sin datos de ejemplo' }; })
      : [D.allMerchants].concat(D.merchants).map(function (m) { return { value: m, label: m }; });
    var value = isWh ? state.warehouseId : state.merchant;
    var current = options.filter(function (o) { return o.value === value; })[0];
    var label = isWh ? 'Almacén' : 'Comerciante';
    var menuId = 'dd-' + kind + '-' + where;
    return '<div class="dropdown" data-dd="' + kind + '" data-where="' + where + '">' +
      '<button type="button" class="' + NX.cx('top-select', where === 'drawer' && 'top-select--block') + '" data-dd-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="' + menuId + '" aria-label="' + label + ': ' + NX.esc(current.label) + '">' +
      (isWh ? NX.icon('warehouse', { size: 15, color: '#F87171' }) : '') + NX.esc(current.label) + NX.icon('chevronDown', { size: 12, stroke: 2 }) + '</button>' +
      '<div role="menu" id="' + menuId + '" class="dropdown__menu" aria-label="' + label + '" hidden>' +
      options.map(function (o) {
        var on = o.value === value;
        return '<button type="button" role="menuitemradio" class="dropdown__item" tabindex="-1" aria-checked="' + on + '" data-value="' + NX.esc(o.value) + '">' +
          '<span class="dropdown__check">' + (on ? NX.icon('check', { size: 16, stroke: 2.4 }) : '') + '</span>' +
          '<span class="dropdown__text"><span>' + NX.esc(o.label) + '</span>' + (o.hint ? '<small>' + NX.esc(o.hint) + '</small>' : '') + '</span></button>';
      }).join('') + '</div></div>';
  }

  function topbarHtml() {
    var open = menuOpen();
    var label = NX.isMobile() ? (open ? 'Cerrar menú' : 'Abrir menú') : 'Mostrar u ocultar menú';
    return '<button type="button" class="icon-btn" data-action="toggle-menu" aria-label="' + label + '" aria-expanded="' + open + '">' + NX.icon('menu', { size: 24, stroke: 2 }) + '</button>' +
      '<a href="index.html" class="brand" aria-label="NEXUS Warehouse, ir al panel"><span class="brand-mark">' + NX.icon('logo', { size: 24, color: '#0B1628', stroke: 2 }) + '</span>' +
      '<span class="brand-name"><strong>NEXUS</strong> <span>Warehouse</span></span></a>' +
      '<div class="top-switchers only-desktop">' + dropdown('wh', 'top') + dropdown('merchant', 'top') + '</div>' +
      '<button type="button" class="icon-btn" aria-label="Notificaciones, 2 nuevas">' + NX.icon('bell', { size: 24 }) + '<span class="notif-dot"></span></button>' +
      '<div class="top-divider"></div><div class="avatar" role="img" aria-label="Usuario: Operaciones">OP</div>';
  }

  function navLink(item, small) {
    var active = item.page === currentPage();
    var badge = item.badge;
    if (item.page === 'pedidos' && badge) badge = Object.assign({}, badge, { text: String(D.orderTotals.Nuevo + state.created.length) });
    return '<a href="' + item.href + '" class="' + NX.cx('nav-link', small && 'nav-link--small') + '"' + (active ? ' aria-current="page"' : '') + '>' +
      NX.icon(item.icon, { size: small ? 18 : 20, color: active ? '#22D3EE' : item.color }) +
      '<span class="nav-link__label">' + NX.esc(item.label) + '</span>' +
      (badge ? '<span class="' + NX.cx('nav-count', !badge.color && 'nav-count--plain') + '"' +
        (badge.color ? ' style="color:' + badge.color + ';background:' + badge.bg + '"' : '') + '>' + NX.esc(badge.text) + '</span>' : '') + '</a>';
  }

  function sidebarHtml(compact) {
    var ops = compact ? D.nav.filter(function (i) { return i.mobile; }) : D.nav;
    return '<nav class="sidebar" aria-label="Menú principal"' + (compact ? '' : ' id="sidebar"') + '>' +
      (compact ? '<div class="drawer-switchers">' + dropdown('wh', 'drawer') + dropdown('merchant', 'drawer') + '</div>' : '') +
      '<div class="nav-heading">OPERACIONES WMS</div>' + ops.map(function (i) { return navLink(i); }).join('') +
      (compact ? '' : '<div class="nav-heading nav-heading--spaced">ADMINISTRACIÓN</div>' + D.adminNav.map(function (i) { return navLink(i, true); }).join('')) +
      '<div class="sidebar-footer"><div class="sync-row"><span>Sincronización Cloud</span><span class="sync-status">Activa</span></div>' +
      '<button type="button" class="sidebar-btn" data-action="reset">' + NX.icon('reset', { size: 15 }) + 'Restablecer datos demo</button></div></nav>';
  }

  function tourHtml() {
    var step = ui.tour, total = D.tour.length, t = D.tour[step - 1];
    var dots = D.tour.map(function (_, i) {
      return '<span class="' + NX.cx(i + 1 <= step && 'on', i + 1 === step && 'current') + '"></span>';
    }).join('');
    return '<div class="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">' +
      '<div class="tour__top"><span class="tour__step">PASO ' + step + ' DE ' + total + '</span>' +
      '<button type="button" class="tour__close" data-action="tour-close" aria-label="Cerrar recorrido">' + NX.icon('close', { size: 18, stroke: 2.2 }) + '</button></div>' +
      '<h2 id="tour-title">' + NX.esc(t.title) + '</h2><p>' + NX.esc(t.text) + '</p>' +
      '<div class="tour__tip">' + NX.icon('sparkle', { size: 18, style: 'margin-top:1px' }) + '<span>' + NX.esc(t.tip) + '</span></div>' +
      '<div class="tour__dots" aria-hidden="true">' + dots + '</div>' +
      '<div class="tour__actions"><button type="button" class="tour__back" data-action="tour-back">' + (step === 1 ? 'Omitir' : 'Atrás') + '</button>' +
      '<button type="button" class="tour__next" id="tour-next" data-action="tour-next">' + (step === 1 ? 'Empezar recorrido' : step === total ? 'Terminar' : 'Siguiente') + '</button></div></div>';
  }

  var shell = document.getElementById('shell');
  var topbar = document.getElementById('topbar');
  var main = document.getElementById('page');
  var overlays = document.createElement('div');
  document.body.appendChild(overlays);
  var noData = document.createElement('main');
  noData.className = 'page';
  noData.hidden = true;
  main.insertAdjacentElement('afterend', noData);

  function renderShell() {
    shell.classList.toggle('shell--collapsed', ui.collapsed);
    topbar.innerHTML = topbarHtml();
    var side = document.getElementById('sidebar');
    if (side) side.outerHTML = sidebarHtml(false);
    else main.insertAdjacentHTML('beforebegin', sidebarHtml(false));
    var html = '';
    if (NX.isMobile() && menuOpen()) {
      html += '<div class="drawer"><button type="button" class="drawer__scrim" data-action="close-drawer" aria-label="Cerrar menú"></button>' + sidebarHtml(true) + '</div>';
    }
    if (tourVisible()) html += tourHtml();
    overlays.innerHTML = html;
  }

  function renderNoData() {
    var w = NX.warehouse();
    main.hidden = !w.hasData;
    noData.hidden = w.hasData;
    if (w.hasData) return;
    noData.innerHTML = '<div class="page-header"><div class="page-header__text"><div class="page-header__title"><h1>' + NX.esc(w.name) + '</h1></div><p>Sin datos de ejemplo</p></div></div>' +
      '<section class="card empty-state" role="status">' + NX.icon('warehouse', { size: 36, color: '#94A3B8', stroke: 1.5 }) +
      '<strong>No hay datos de ejemplo para ' + NX.esc(w.name) + '</strong>' +
      '<span>Los datos de NEXUS_WMS_DB de esta demo son de Almacén Sur. Elija Almacén Sur en el menú del encabezado.</span></section>';
  }

  /* Vuelve a pintar el shell y la página. */
  NX.refresh = function () {
    NX.preserveFocus(function () {
      renderShell();
      renderNoData();
      if (pageRender && NX.warehouse().hasData) pageRender();
    });
  };

  /* Cada página registra aquí su función de pintado. */
  NX.mount = function (render) {
    pageRender = render;
    NX.refresh();
  };

  function closeTour() {
    ui.tour = null;
    ui.drawer = false;
    state.tourDone = true;
    save();
    NX.refresh();
  }

  /* ───────── Eventos del shell ───────── */

  function focusTrigger(kind, where) {
    var t = document.querySelector('[data-dd="' + kind + '"][data-where="' + where + '"] [data-dd-trigger]');
    if (t) t.focus();
  }
  function closeMenus(except) {
    document.querySelectorAll('.dropdown').forEach(function (dd) {
      if (dd === except) return;
      dd.querySelector('[role=menu]').hidden = true;
      dd.querySelector('[data-dd-trigger]').setAttribute('aria-expanded', 'false');
    });
  }
  function openMenu(dd, index) {
    closeMenus(dd);
    var items = dd.querySelectorAll('[role=menuitemradio]');
    dd.querySelector('[role=menu]').hidden = false;
    dd.querySelector('[data-dd-trigger]').setAttribute('aria-expanded', 'true');
    if (index == null) {
      index = 0;
      items.forEach(function (it, i) { if (it.getAttribute('aria-checked') === 'true') index = i; });
    }
    items[(index + items.length) % items.length].focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-dd-trigger], [role=menuitemradio], [data-action]');
    if (!t) return;
    var dd = t.closest('.dropdown');
    if (t.hasAttribute('data-dd-trigger')) {
      if (dd.querySelector('[role=menu]').hidden) openMenu(dd); else closeMenus();
      return;
    }
    if (t.getAttribute('role') === 'menuitemradio' && dd) {
      var kind = dd.dataset.dd, where = dd.dataset.where;
      NX.setState(kind === 'wh' ? { warehouseId: t.dataset.value } : { merchant: t.dataset.value });
      focusTrigger(kind, where);
      return;
    }
    switch (t.dataset.action) {
      case 'toggle-menu':
        if (NX.isMobile()) {
          var open = menuOpen();
          if (tourVisible()) { ui.tour = null; state.tourDone = true; save(); }
          ui.drawer = !open;
        } else {
          ui.collapsed = !ui.collapsed;
        }
        NX.refresh();
        break;
      case 'close-drawer':
        if (tourVisible()) closeTour(); else { ui.drawer = false; NX.refresh(); }
        break;
      case 'reset':
        try { localStorage.removeItem(KEY); } catch (err) { /* nada */ }
        location.reload();
        break;
      case 'clear-merchant':
        NX.setState({ merchant: D.allMerchants });
        break;
      case 'tour-close':
        closeTour();
        break;
      case 'tour-back':
        if (ui.tour === 1) closeTour(); else { ui.tour -= 1; NX.refresh(); focusId('tour-next'); }
        break;
      case 'tour-next':
        if (ui.tour === D.tour.length) closeTour(); else { ui.tour += 1; NX.refresh(); focusId('tour-next'); }
        break;
    }
  });

  function focusId(id) {
    var el = document.getElementById(id);
    if (el) el.focus();
  }

  document.addEventListener('keydown', function (e) {
    var dd = e.target.closest && e.target.closest('.dropdown');
    if (dd && e.target.hasAttribute('data-dd-trigger')) {
      var n = dd.querySelectorAll('[role=menuitemradio]').length;
      if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(dd); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); openMenu(dd, n - 1); }
      return;
    }
    if (dd && e.target.getAttribute('role') === 'menuitemradio') {
      var items = Array.prototype.slice.call(dd.querySelectorAll('[role=menuitemradio]'));
      var i = items.indexOf(e.target);
      var go = function (j) { e.preventDefault(); items[(j + items.length) % items.length].focus(); };
      if (e.key === 'ArrowDown') go(i + 1);
      else if (e.key === 'ArrowUp') go(i - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(items.length - 1);
      else if (e.key === 'Escape') { e.preventDefault(); closeMenus(); dd.querySelector('[data-dd-trigger]').focus(); }
      else if (e.key === 'Tab') closeMenus();
      return;
    }
    if (e.key === 'Escape' && tourVisible()) closeTour();
  });

  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('.dropdown')) closeMenus();
  });

  mql.addEventListener('change', function () {
    ui.drawer = false;
    NX.refresh();
  });

  NX.hydrateIcons();
})();
