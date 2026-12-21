/* Módulos del menú que aún no tienen diseño (modulo.html?m=compras). */
(function () {
  'use strict';
  var key = new URLSearchParams(location.search).get('m');
  var item = NX.data.nav.concat(NX.data.adminNav).filter(function (i) { return i.page === key; })[0];
  // La barra lateral marca como activa la entrada de este módulo.
  document.body.dataset.page = key || '';
  document.title = (item ? item.label : 'Página no encontrada') + ' · NEXUS Warehouse';
  document.getElementById('title').textContent = item ? item.label : 'Página no encontrada';
  document.getElementById('icon').innerHTML = NX.icon(item ? item.icon : 'info', { size: 36, color: '#94A3B8', stroke: 1.5 });
  if (!item) {
    document.getElementById('heading').textContent = 'No encontramos esta página';
    document.getElementById('text').textContent = 'Revise la dirección o vuelva al panel.';
  }
  NX.mount(function () {});
})();
