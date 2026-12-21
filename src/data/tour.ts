export interface TourStep {
  title: string;
  text: string;
  tip: string;
  /** The navigation drawer is opened while this step is shown. */
  showsMenu?: boolean;
}

export const TOUR_STEPS: TourStep[] = [
  { title: '¡Te damos la bienvenida a NEXUS WMS!', text: 'Hemos rediseñado tu tablero para que sea más rápido y fácil de usar. Exploremos las nuevas herramientas para tu equipo diario.', tip: 'Consejo: desliza o haz clic en los módulos para ver métricas' },
  { title: 'Tu panel de preparación', text: 'Cuatro indicadores resumen el día: pedidos enviados, puntualidad, tiempo de ciclo y devoluciones.', tip: 'Consejo: los colores te dicen si vas mejor o peor que el periodo anterior' },
  { title: 'Elige el periodo', text: 'Cambia entre 7, 30 y 60 días; los indicadores se recalculan al instante.', tip: 'Consejo: compara semanas para detectar picos de carga' },
  { title: 'Puntualidad y meta SLA', text: 'Medimos cuántos pedidos salen dentro de 24 horas hábiles, de lunes 6:00 a viernes 15:00.', tip: 'Consejo: en la web puedes cambiar la meta a 48 h' },
  { title: 'Tu menú de operaciones', text: 'Desde aquí llegas a cada módulo del almacén. Los números te avisan qué necesita atención.', tip: 'Consejo: toca el ícono de menú en cualquier momento', showsMenu: true },
  { title: 'Inventario', text: 'El 8 indica ubicaciones de picking bajo su mínimo, listas para reabastecer desde la reserva.', tip: 'Consejo: un toque crea el traslado sugerido', showsMenu: true },
  { title: 'Pedidos', text: 'Todos los pedidos por estado, ordenados por su límite de SLA.', tip: 'Consejo: los vencidos aparecen primero', showsMenu: true },
  { title: 'Embalaje', text: 'Escanea cada producto, elige la caja, registra el peso y captura la guía.', tip: 'Consejo: el 2 son pedidos pickeados esperando caja', showsMenu: true },
  { title: 'Recepción y conteo', text: 'Recibe órdenes de compra con el escáner y aprueba los conteos cíclicos.', tip: 'Consejo: cada escaneo suma una unidad', showsMenu: true },
  { title: 'Todo sincronizado', text: 'Tus cambios se guardan en la nube y tu equipo los ve al momento. ¡Listo para empezar!', tip: 'Consejo: puedes repetir este recorrido desde tu perfil' },
];
