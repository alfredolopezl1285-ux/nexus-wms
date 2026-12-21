export interface Warehouse {
  id: string;
  name: string;
  /** Only Almacén Sur has demo data. */
  hasData: boolean;
}

export const WAREHOUSES: Warehouse[] = [
  { id: 'sur', name: 'Almacén Sur', hasData: true },
  { id: 'norte', name: 'Almacén Norte', hasData: false },
  { id: 'centro', name: 'Almacén Centro', hasData: false },
];

export const MERCHANTS = ['Helados La Cima', 'VetPro Suministros', 'Casa Verde Hogar'];

export const ALL_MERCHANTS = 'Todos los comerciantes';
