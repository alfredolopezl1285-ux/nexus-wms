export interface ReceiptLine {
  sku: string;
  name: string;
  barcode: string;
  expected: number;
  received: number;
}

export type PoStatus = 'Pendiente' | 'Parcial' | 'Recibida';

export interface PurchaseOrder {
  id: string;
  merchant: string;
  supplier: string;
  date: string; // ISO
  status: PoStatus;
  /** Present for orders that can still be received line by line. */
  lines?: ReceiptLine[];
  /** Expected units for already-closed orders without line detail. */
  expected?: number;
}

export const RECEIVING_LOCATION = 'S-REC-01';

export const PURCHASE_ORDERS: PurchaseOrder[] = [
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
];
