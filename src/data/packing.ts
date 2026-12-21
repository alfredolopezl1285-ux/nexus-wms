export interface PackLine {
  sku: string;
  name: string;
  barcode: string;
  qty: number;
  location: string;
}

export interface PackOrder {
  id: string;
  external: string;
  merchant: string;
  customer: string;
  city: string;
  deadline: string;
  overdue: boolean;
  note: string;
  packedNote?: string;
  lines: PackLine[];
}

export type PackStatus = 'Pickeado' | 'Embalado' | 'Enviado';

export interface PackState {
  status: PackStatus;
  verified: Record<string, boolean>;
  box: string;
  weight: string;
  carrier: string;
  tracking: string;
}

export const PACK_ORDERS: Record<string, PackOrder> = {
  'PED-000651': {
    id: 'PED-000651', external: '#1651', merchant: 'VetPro Suministros', customer: 'Cliente 246', city: 'Puebla',
    deadline: 'lun 23 nov, 07:18', overdue: false, note: 'Pickeado 08:30 por Luis Picker',
    lines: [
      { sku: 'SKU-0026', name: 'Snacks dentales 30u', barcode: '7508357059814', qty: 3, location: 'S-A01-2' },
      { sku: 'SKU-0021', name: 'Guantes nitrilo caja 100', barcode: '7507980611182', qty: 1, location: 'S-B02-1' },
    ],
  },
  'PED-000640': {
    id: 'PED-000640', external: '#1640', merchant: 'VetPro Suministros', customer: 'Cliente 671', city: 'Guadalajara',
    deadline: 'lun 23 nov, 08:12', overdue: false, note: 'Pickeado 08:48 por Luis Picker',
    lines: [
      { sku: 'SKU-0016', name: 'Alimento gato 7kg', barcode: '7502554762903', qty: 4, location: 'S-A02-2' },
      { sku: 'SKU-0024', name: 'Comedero acero', barcode: '7504504793184', qty: 2, location: 'S-B03-2' },
    ],
  },
  'PED-000628': {
    id: 'PED-000628', external: '#1628', merchant: 'Helados La Cima', customer: 'Cliente 635', city: 'Puebla',
    deadline: 'jue 19 nov, 17:19', overdue: true, note: 'Embalado 08:57 por Pedro Empaque',
    packedNote: 'hoy 08:57, Pedro Empaque',
    lines: [
      { sku: 'SKU-0003', name: 'Paleta fresa caja 12', barcode: '7501127978094', qty: 2, location: 'S-A02-1' },
      { sku: 'SKU-0012', name: 'Crema batida 1L', barcode: '7508235363119', qty: 2, location: 'S-B03-2' },
    ],
  },
};

/** Display order of the queues (overdue first). */
export const PACK_QUEUE_ORDER = ['PED-000628', 'PED-000651', 'PED-000640'];
/** Order in which the next pending job is picked after shipping one. */
export const PACK_WORK_ORDER = ['PED-000651', 'PED-000640', 'PED-000628'];

export const INITIAL_PACK_STATE: Record<string, PackState> = {
  'PED-000651': { status: 'Pickeado', verified: {}, box: '', weight: '', carrier: '', tracking: '' },
  'PED-000640': { status: 'Pickeado', verified: {}, box: '', weight: '', carrier: '', tracking: '' },
  'PED-000628': { status: 'Embalado', verified: {}, box: 'CAJ-04', weight: '3.96', carrier: '', tracking: '' },
};

export interface Box {
  id: string;
  name: string;
  size: string;
  maxKg: number;
  stock: number;
}

export const BOXES: Box[] = [
  { id: 'CAJ-01', name: 'Chica', size: '20×15×10', maxKg: 3, stock: 400 },
  { id: 'CAJ-02', name: 'Mediana', size: '35×25×20', maxKg: 10, stock: 320 },
  { id: 'CAJ-03', name: 'Grande', size: '50×40×35', maxKg: 25, stock: 150 },
  { id: 'CAJ-04', name: 'Térmica', size: '40×30×30', maxKg: 15, stock: 90 },
];

export const CARRIERS = ['Estafeta', 'DHL', 'FedEx', 'Paquetexpress'];
