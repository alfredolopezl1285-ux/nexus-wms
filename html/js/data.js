/* NEXUS Warehouse — datos de ejemplo (NEXUS_WMS_DB, vie 20 nov 2026 09:00). */
window.NX = window.NX || {};

NX.data = {
  /* ───────── Navegación ───────── */
  nav: [
    { label: 'Panel', page: 'panel', href: 'index.html', icon: 'grid', color: '#22D3EE', mobile: true },
    { label: 'Almacén', page: 'almacen', href: 'modulo.html?m=almacen', icon: 'warehouse', color: '#F87171', badge: { text: '6 zonas' }, mobile: true },
    { label: 'Inventario', page: 'inventario', href: 'inventario.html', icon: 'cubes', color: '#A3E635', badge: { text: '8', color: '#FCD34D', bg: '#3B2F14' }, mobile: true },
    { label: 'Pedidos', page: 'pedidos', href: 'pedidos.html', icon: 'file', color: '#60A5FA', badge: { text: '4', color: '#7DD3FC', bg: '#0C3A5B' }, mobile: true },
    { label: 'Embalaje', page: 'embalaje', href: 'embalaje.html', icon: 'package', color: '#E879F9', badge: { text: '2', color: '#F0ABFC', bg: '#3B1747' }, mobile: true },
    { label: 'Compras', page: 'compras', href: 'modulo.html?m=compras', icon: 'cart', color: '#FBBF24', mobile: true },
    { label: 'Recepción', page: 'recepcion', href: 'recepcion.html', icon: 'truck', color: '#4ADE80', mobile: true },
    { label: 'Devoluciones', page: 'devoluciones', href: 'modulo.html?m=devoluciones', icon: 'returns', color: '#FB923C' },
    { label: 'Conteo', page: 'conteo', href: 'modulo.html?m=conteo', icon: 'clipboard', color: '#2DD4BF', badge: { text: '9', color: '#99F6E4', bg: '#0F3B3A' }, mobile: true },
    { label: 'Traslados', page: 'traslados', href: 'modulo.html?m=traslados', icon: 'transfer', color: '#A78BFA' },
  ],
  adminNav: [
    { label: 'Productos', page: 'productos', href: 'modulo.html?m=productos', icon: 'tag', color: '#94A3B8' },
    { label: 'Usuarios', page: 'usuarios', href: 'modulo.html?m=usuarios', icon: 'users', color: '#94A3B8' },
    { label: 'Configuración', page: 'configuracion', href: 'modulo.html?m=configuracion', icon: 'settings', color: '#94A3B8' },
    { label: 'Facturación a comerciantes', page: 'facturacion', href: 'modulo.html?m=facturacion', icon: 'card', color: '#94A3B8' },
  ],

  /* ───────── Almacenes y comerciantes ───────── */
  warehouses: [
    { id: 'sur', name: 'Almacén Sur', hasData: true },
    { id: 'norte', name: 'Almacén Norte', hasData: false },
    { id: 'centro', name: 'Almacén Centro', hasData: false },
  ],
  merchants: ['Helados La Cima', 'VetPro Suministros', 'Casa Verde Hogar'],
  allMerchants: 'Todos los comerciantes',

  /* ───────── Recorrido (móvil) ───────── */
  tour: [
    { title: '¡Te damos la bienvenida a NEXUS WMS!', text: 'Hemos rediseñado tu tablero para que sea más rápido y fácil de usar. Exploremos las nuevas herramientas para tu equipo diario.', tip: 'Consejo: desliza o haz clic en los módulos para ver métricas' },
    { title: 'Tu panel de preparación', text: 'Cuatro indicadores resumen el día: pedidos enviados, puntualidad, tiempo de ciclo y devoluciones.', tip: 'Consejo: los colores te dicen si vas mejor o peor que el periodo anterior' },
    { title: 'Elige el periodo', text: 'Cambia entre 7, 30 y 60 días; los indicadores se recalculan al instante.', tip: 'Consejo: compara semanas para detectar picos de carga' },
    { title: 'Puntualidad y meta SLA', text: 'Medimos cuántos pedidos salen dentro de 24 horas hábiles, de lunes 6:00 a viernes 15:00.', tip: 'Consejo: en la web puedes cambiar la meta a 48 h' },
    { title: 'Tu menú de operaciones', text: 'Desde aquí llegas a cada módulo del almacén. Los números te avisan qué necesita atención.', tip: 'Consejo: toca el ícono de menú en cualquier momento', menu: true },
    { title: 'Inventario', text: 'El 8 indica ubicaciones de picking bajo su mínimo, listas para reabastecer desde la reserva.', tip: 'Consejo: un toque crea el traslado sugerido', menu: true },
    { title: 'Pedidos', text: 'Todos los pedidos por estado, ordenados por su límite de SLA.', tip: 'Consejo: los vencidos aparecen primero', menu: true },
    { title: 'Embalaje', text: 'Escanea cada producto, elige la caja, registra el peso y captura la guía.', tip: 'Consejo: el 2 son pedidos pickeados esperando caja', menu: true },
    { title: 'Recepción y conteo', text: 'Recibe órdenes de compra con el escáner y aprueba los conteos cíclicos.', tip: 'Consejo: cada escaneo suma una unidad', menu: true },
    { title: 'Todo sincronizado', text: 'Tus cambios se guardan en la nube y tu equipo los ve al momento. ¡Listo para empezar!', tip: 'Consejo: puedes repetir este recorrido desde tu perfil' },
  ],

  /* ───────── Panel ───────── */
  /* [fecha, día (0 = lun), recibidos, enviados, anticipados, puntuales, tardíos] */
  daily: [
    ['2026-09-21', 0, 9, 3, 0, 3, 0], ['2026-09-22', 1, 12, 6, 0, 4, 2], ['2026-09-23', 2, 11, 14, 1, 11, 2],
    ['2026-09-24', 3, 6, 12, 1, 9, 2], ['2026-09-25', 4, 9, 3, 0, 2, 1], ['2026-09-26', 5, 1, 2, 0, 2, 0],
    ['2026-09-27', 6, 2, 1, 0, 1, 0], ['2026-09-28', 0, 7, 6, 0, 6, 0], ['2026-09-29', 1, 13, 15, 2, 9, 4],
    ['2026-09-30', 2, 9, 9, 1, 3, 5], ['2026-10-01', 3, 8, 8, 2, 6, 0], ['2026-10-02', 4, 25, 10, 4, 2, 4],
    ['2026-10-03', 5, 1, 5, 0, 5, 0], ['2026-10-04', 6, 1, 4, 0, 4, 0], ['2026-10-05', 0, 7, 11, 1, 10, 0],
    ['2026-10-06', 1, 10, 17, 1, 11, 5], ['2026-10-07', 2, 8, 8, 2, 4, 2], ['2026-10-08', 3, 7, 6, 1, 3, 2],
    ['2026-10-09', 4, 11, 6, 1, 3, 2], ['2026-10-10', 5, 1, 1, 0, 1, 0], ['2026-10-11', 6, 3, 6, 1, 5, 0],
    ['2026-10-12', 0, 9, 7, 2, 5, 0], ['2026-10-13', 1, 10, 16, 2, 10, 4], ['2026-10-14', 2, 9, 10, 1, 7, 2],
    ['2026-10-15', 3, 9, 6, 3, 2, 1], ['2026-10-16', 4, 7, 6, 2, 2, 2], ['2026-10-17', 5, 1, 1, 0, 1, 0],
    ['2026-10-18', 6, 2, 4, 0, 4, 0], ['2026-10-19', 0, 5, 3, 0, 3, 0], ['2026-10-20', 1, 13, 10, 0, 8, 2],
    ['2026-10-21', 2, 16, 12, 0, 9, 3], ['2026-10-22', 3, 9, 13, 2, 7, 4], ['2026-10-23', 4, 6, 6, 0, 1, 5],
    ['2026-10-24', 5, 2, 1, 0, 0, 1], ['2026-10-25', 6, 2, 2, 0, 2, 0], ['2026-10-26', 0, 11, 9, 1, 8, 0],
    ['2026-10-27', 1, 10, 13, 1, 10, 2], ['2026-10-28', 2, 9, 16, 3, 7, 6], ['2026-10-29', 3, 8, 5, 2, 2, 1],
    ['2026-10-30', 4, 4, 5, 1, 3, 1], ['2026-10-31', 5, 2, 0, 0, 0, 0], ['2026-11-01', 6, 1, 1, 0, 1, 0],
    ['2026-11-02', 0, 9, 5, 1, 4, 0], ['2026-11-03', 1, 8, 9, 0, 7, 2], ['2026-11-04', 2, 7, 14, 1, 8, 5],
    ['2026-11-05', 3, 13, 5, 0, 4, 1], ['2026-11-06', 4, 8, 9, 2, 5, 2], ['2026-11-07', 5, 0, 2, 0, 1, 1],
    ['2026-11-08', 6, 1, 1, 0, 1, 0], ['2026-11-09', 0, 13, 11, 3, 7, 1], ['2026-11-10', 1, 8, 14, 4, 7, 3],
    ['2026-11-11', 2, 6, 6, 0, 6, 0], ['2026-11-12', 3, 9, 8, 2, 5, 1], ['2026-11-13', 4, 8, 3, 2, 1, 0],
    ['2026-11-14', 5, 2, 3, 0, 1, 2], ['2026-11-15', 6, 2, 1, 0, 1, 0], ['2026-11-16', 0, 8, 7, 1, 5, 1],
    ['2026-11-17', 1, 10, 15, 1, 11, 3], ['2026-11-18', 2, 7, 6, 1, 4, 1], ['2026-11-19', 3, 12, 10, 1, 7, 2],
  ],
  kpis: {
    7: {
      cur: { shipped: 45, p24: 80.0, p48: 97.8, cycle: 29.2, returned: 2, rate: 4.4 },
      prev: { shipped: 51, p24: 84.3, p48: 100.0, cycle: 24.3, returned: 0, rate: 0.0 },
    },
    30: {
      cur: { shipped: 212, p24: 77.4, p48: 95.3, cycle: 27.9, returned: 8, rate: 3.8 },
      prev: { shipped: 216, p24: 80.6, p48: 98.6, cycle: 28.2, returned: 5, rate: 2.3 },
    },
    60: { cur: { shipped: 428, p24: 79.0, p48: 97.0, cycle: 28.0, returned: 13, rate: 3.0 }, prev: null },
  },
  returnTarget: 3.5,
  pickQueue: [
    { id: 'PED-000628', merchant: 'Helados La Cima', status: 'Embalado', units: 4, deadline: 'jue 19 nov, 17:19', short: 'jue 19, 17:19', overdue: '15 h' },
    { id: 'PED-000644', merchant: 'Helados La Cima', status: 'En picking', units: 2, deadline: 'vie 20 nov, 07:24', short: 'vie 20, 07:24', overdue: '2 h' },
    { id: 'PED-000651', merchant: 'VetPro Suministros', status: 'Pickeado', units: 4, deadline: 'lun 23 nov, 07:18', short: 'lun 23, 07:18', overdue: null },
    { id: 'PED-000640', merchant: 'VetPro Suministros', status: 'Pickeado', units: 6, deadline: 'lun 23 nov, 08:12', short: 'lun 23, 08:12', overdue: null },
    { id: 'PED-000648', merchant: 'VetPro Suministros', status: 'Nuevo', units: 3, deadline: 'lun 23 nov, 08:42', short: 'lun 23, 08:42', overdue: null },
    { id: 'PED-000643', merchant: 'VetPro Suministros', status: 'Nuevo', units: 2, deadline: 'lun 23 nov, 11:32', short: 'lun 23, 11:32', overdue: null },
  ],

  /* ───────── Pedidos ───────── */
  orderStatuses: ['Nuevo', 'En picking', 'Pickeado', 'Embalado', 'Enviado'],
  /* Totales de los últimos 60 días (la tabla solo lista los más recientes). */
  orderTotals: { Todos: 440, Nuevo: 4, 'En picking': 1, Pickeado: 2, Embalado: 1, Enviado: 432 },
  /* id, externo, comerciante, cliente, ciudad, estado, recibido, límite, puntualidad, ciclo (h), uds., transportista */
  orders: [
    ['PED-000655', '#1655', 'VetPro Suministros', 'Cliente 568', 'Guadalajara', 'Nuevo', 'vie 20 nov, 08:58', 'lun 23 nov, 23:58', null, null, 7, null],
    ['PED-000652', '#1652', 'VetPro Suministros', 'Cliente 234', 'León', 'Nuevo', 'vie 20 nov, 08:33', 'lun 23 nov, 23:33', null, null, 5, null],
    ['PED-000653', 'Manual', 'Casa Verde Hogar', 'Cliente 685', 'Saltillo', 'Enviado', 'vie 20 nov, 01:38', 'lun 23 nov, 16:38', 'Anticipado', 2.3, 6, 'FedEx'],
    ['PED-000643', '#1643', 'VetPro Suministros', 'Cliente 773', 'Puebla', 'Nuevo', 'jue 19 nov, 20:32', 'lun 23 nov, 11:32', null, null, 2, null],
    ['PED-000648', '#1648', 'VetPro Suministros', 'Cliente 308', 'Querétaro', 'Nuevo', 'jue 19 nov, 17:42', 'lun 23 nov, 08:42', null, null, 3, null],
    ['PED-000640', '#1640', 'VetPro Suministros', 'Cliente 671', 'Guadalajara', 'Pickeado', 'jue 19 nov, 17:12', 'lun 23 nov, 08:12', null, null, 6, null],
    ['PED-000651', '#1651', 'VetPro Suministros', 'Cliente 246', 'Puebla', 'Pickeado', 'jue 19 nov, 16:18', 'lun 23 nov, 07:18', null, null, 4, null],
    ['PED-000638', '#1638', 'Helados La Cima', 'Cliente 888', 'Guadalajara', 'Enviado', 'jue 19 nov, 14:57', 'vie 20 nov, 14:57', 'Puntual', 15.9, 7, 'FedEx'],
    ['PED-000639', '#1639', 'VetPro Suministros', 'Cliente 520', 'Mérida', 'Enviado', 'jue 19 nov, 11:22', 'vie 20 nov, 11:22', 'Puntual', 7.6, 4, 'Paquetexpress'],
    ['PED-000647', '#1647', 'Helados La Cima', 'Cliente 581', 'Monterrey', 'Enviado', 'jue 19 nov, 11:02', 'vie 20 nov, 11:02', 'Puntual', 13.9, 6, 'DHL'],
    ['PED-000642', '#1642', 'Helados La Cima', 'Cliente 305', 'León', 'Enviado', 'jue 19 nov, 07:41', 'vie 20 nov, 07:41', 'Puntual', 7.0, 2, 'DHL'],
    ['PED-000644', '#1644', 'Helados La Cima', 'Cliente 988', 'Puebla', 'En picking', 'jue 19 nov, 07:24', 'vie 20 nov, 07:24', 'Vencido', null, 2, null],
    ['PED-000645', '#1645', 'VetPro Suministros', 'Cliente 223', 'Saltillo', 'Enviado', 'jue 19 nov, 07:01', 'vie 20 nov, 07:01', 'Anticipado', 2.9, 3, 'FedEx'],
    ['PED-000646', '#1646', 'Helados La Cima', 'Cliente 417', 'Guadalajara', 'Enviado', 'jue 19 nov, 03:49', 'vie 20 nov, 03:49', 'Puntual', 11.0, 5, 'FedEx'],
  ].map(function (r) {
    return { id: r[0], external: r[1], merchant: r[2], customer: r[3], city: r[4], status: r[5], received: r[6], deadline: r[7], punctuality: r[8], cycle: r[9], units: r[10], carrier: r[11] };
  }),

  /* ───────── Inventario ───────── */
  /* sku, producto, comerciante, ubic. picking, stock picking, mínimo, reserva, ubic. reserva, devoluciones */
  stock: [
    ['SKU-0009', 'Helado mango 1L', 'Helados La Cima', 'S-B02-1', 2, 30, 149, 'S-C01-2', 2],
    ['SKU-0037', 'Florero vidrio', 'Casa Verde Hogar', 'S-A01-1', 1, 10, 247, 'S-C01-1', 0],
    ['SKU-0024', 'Comedero acero', 'VetPro Suministros', 'S-B03-2', 21, 50, 97, 'S-C01-2', 0],
    ['SKU-0015', 'Alimento perro 15kg', 'VetPro Suministros', 'S-A02-1', 26, 50, 164, 'S-D02-1', 0],
    ['SKU-0028', 'Maceta barro 20cm', 'Casa Verde Hogar', 'S-A02-2', 11, 20, 207, 'S-D02-2', 0],
    ['SKU-0036', 'Organizador bambú', 'Casa Verde Hogar', 'S-B03-2', 31, 50, 110, 'S-D01-2', 0],
    ['SKU-0026', 'Snacks dentales 30u', 'VetPro Suministros', 'S-A01-2', 37, 50, 91, 'S-D02-1', 2],
    ['SKU-0023', 'Vendas elásticas paq 12', 'VetPro Suministros', 'S-B03-1', 43, 50, 81, 'S-C03-2', 1],
    ['SKU-0002', 'Helado chocolate 1L', 'Helados La Cima', 'S-A01-2', 12, 10, 184, 'S-C02-2', 0],
    ['SKU-0031', 'Set jardinería', 'Casa Verde Hogar', 'S-B01-1', 13, 10, 150, 'S-D03-2', 1],
    ['SKU-0033', 'Cojín exterior', 'Casa Verde Hogar', 'S-B02-1', 28, 10, 125, 'S-C01-1', 0],
    ['SKU-0022', 'Desparasitante tabletas', 'VetPro Suministros', 'S-B02-2', 33, 30, 179, 'S-D01-2', 0],
  ].map(function (r) {
    return { sku: r[0], name: r[1], merchant: r[2], pickLoc: r[3], pick: r[4], min: r[5], reserve: r[6], reserveLoc: r[7], returns: r[8] };
  }),
  /* Ubicaciones de picking bajo su mínimo en todo el almacén (no solo las de la tabla). */
  locationsToReplenish: 8,

  /* ───────── Embalaje ───────── */
  packOrders: {
    'PED-000651': {
      id: 'PED-000651', external: '#1651', merchant: 'VetPro Suministros', customer: 'Cliente 246', city: 'Puebla',
      deadline: 'lun 23 nov, 07:18', overdue: false, note: 'Pickeado 08:30 por Luis Picker',
      lines: [
        { sku: 'SKU-0026', name: 'Snacks dentales 30u', barcode: '7508357059814', qty: 3, loc: 'S-A01-2' },
        { sku: 'SKU-0021', name: 'Guantes nitrilo caja 100', barcode: '7507980611182', qty: 1, loc: 'S-B02-1' },
      ],
    },
    'PED-000640': {
      id: 'PED-000640', external: '#1640', merchant: 'VetPro Suministros', customer: 'Cliente 671', city: 'Guadalajara',
      deadline: 'lun 23 nov, 08:12', overdue: false, note: 'Pickeado 08:48 por Luis Picker',
      lines: [
        { sku: 'SKU-0016', name: 'Alimento gato 7kg', barcode: '7502554762903', qty: 4, loc: 'S-A02-2' },
        { sku: 'SKU-0024', name: 'Comedero acero', barcode: '7504504793184', qty: 2, loc: 'S-B03-2' },
      ],
    },
    'PED-000628': {
      id: 'PED-000628', external: '#1628', merchant: 'Helados La Cima', customer: 'Cliente 635', city: 'Puebla',
      deadline: 'jue 19 nov, 17:19', overdue: true, note: 'Embalado 08:57 por Pedro Empaque', packedNote: 'hoy 08:57, Pedro Empaque',
      lines: [
        { sku: 'SKU-0003', name: 'Paleta fresa caja 12', barcode: '7501127978094', qty: 2, loc: 'S-A02-1' },
        { sku: 'SKU-0012', name: 'Crema batida 1L', barcode: '7508235363119', qty: 2, loc: 'S-B03-2' },
      ],
    },
  },
  /* Orden en que se muestran las colas (vencidos primero) y orden de trabajo. */
  packQueueOrder: ['PED-000628', 'PED-000651', 'PED-000640'],
  packWorkOrder: ['PED-000651', 'PED-000640', 'PED-000628'],
  packInitial: {
    'PED-000651': { status: 'Pickeado', verified: {}, box: '', weight: '', carrier: '', tracking: '' },
    'PED-000640': { status: 'Pickeado', verified: {}, box: '', weight: '', carrier: '', tracking: '' },
    'PED-000628': { status: 'Embalado', verified: {}, box: 'CAJ-04', weight: '3.96', carrier: '', tracking: '' },
  },
  boxes: [
    { id: 'CAJ-01', name: 'Chica', size: '20×15×10', maxKg: 3, stock: 400 },
    { id: 'CAJ-02', name: 'Mediana', size: '35×25×20', maxKg: 10, stock: 320 },
    { id: 'CAJ-03', name: 'Grande', size: '50×40×35', maxKg: 25, stock: 150 },
    { id: 'CAJ-04', name: 'Térmica', size: '40×30×30', maxKg: 15, stock: 90 },
  ],
  carriers: ['Estafeta', 'DHL', 'FedEx', 'Paquetexpress'],

  /* ───────── Recepción ───────── */
  receivingLocation: 'S-REC-01',
  purchaseOrders: [
    {
      id: 'OC-0010', merchant: 'Casa Verde Hogar', supplier: 'Proveedor D', date: '2026-11-24', status: 'Parcial',
      lines: [
        { sku: 'SKU-0031', name: 'Set jardinería', barcode: '7507146318035', expected: 24, received: 12 },
        { sku: 'SKU-0033', name: 'Cojín exterior', barcode: '7502811967841', expected: 200, received: 100 },
        { sku: 'SKU-0036', name: 'Organizador bambú', barcode: '7506971815972', expected: 48, received: 24 },
      ],
    },
    { id: 'OC-0005', merchant: 'Casa Verde Hogar', supplier: 'Proveedor B', date: '2026-11-06', status: 'Recibida', expected: 448 },
    { id: 'OC-0003', merchant: 'VetPro Suministros', supplier: 'Proveedor B', date: '2026-11-05', status: 'Recibida', expected: 272 },
    { id: 'OC-0012', merchant: 'Helados La Cima', supplier: 'Proveedor B', date: '2026-10-27', status: 'Recibida', expected: 248 },
    { id: 'OC-0002', merchant: 'VetPro Suministros', supplier: 'Proveedor B', date: '2026-10-26', status: 'Recibida', expected: 148 },
    { id: 'OC-0009', merchant: 'VetPro Suministros', supplier: 'Proveedor A', date: '2026-10-25', status: 'Recibida', expected: 172 },
    { id: 'OC-0004', merchant: 'Casa Verde Hogar', supplier: 'Proveedor C', date: '2026-10-19', status: 'Recibida', expected: 424 },
  ],
};
