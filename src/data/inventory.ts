export interface StockRow {
  sku: string;
  name: string;
  merchant: string;
  pickLocation: string;
  pickQty: number;
  pickMin: number;
  reserveQty: number;
  reserveLocation: string;
  returnsQty: number;
}

const s = (
  sku: string, name: string, merchant: string, pickLocation: string, pickQty: number, pickMin: number,
  reserveQty: number, reserveLocation: string, returnsQty: number,
): StockRow => ({ sku, name, merchant, pickLocation, pickQty, pickMin, reserveQty, reserveLocation, returnsQty });

export const STOCK: StockRow[] = [
  s('SKU-0009', 'Helado mango 1L', 'Helados La Cima', 'S-B02-1', 2, 30, 149, 'S-C01-2', 2),
  s('SKU-0037', 'Florero vidrio', 'Casa Verde Hogar', 'S-A01-1', 1, 10, 247, 'S-C01-1', 0),
  s('SKU-0024', 'Comedero acero', 'VetPro Suministros', 'S-B03-2', 21, 50, 97, 'S-C01-2', 0),
  s('SKU-0015', 'Alimento perro 15kg', 'VetPro Suministros', 'S-A02-1', 26, 50, 164, 'S-D02-1', 0),
  s('SKU-0028', 'Maceta barro 20cm', 'Casa Verde Hogar', 'S-A02-2', 11, 20, 207, 'S-D02-2', 0),
  s('SKU-0036', 'Organizador bambú', 'Casa Verde Hogar', 'S-B03-2', 31, 50, 110, 'S-D01-2', 0),
  s('SKU-0026', 'Snacks dentales 30u', 'VetPro Suministros', 'S-A01-2', 37, 50, 91, 'S-D02-1', 2),
  s('SKU-0023', 'Vendas elásticas paq 12', 'VetPro Suministros', 'S-B03-1', 43, 50, 81, 'S-C03-2', 1),
  s('SKU-0002', 'Helado chocolate 1L', 'Helados La Cima', 'S-A01-2', 12, 10, 184, 'S-C02-2', 0),
  s('SKU-0031', 'Set jardinería', 'Casa Verde Hogar', 'S-B01-1', 13, 10, 150, 'S-D03-2', 1),
  s('SKU-0033', 'Cojín exterior', 'Casa Verde Hogar', 'S-B02-1', 28, 10, 125, 'S-C01-1', 0),
  s('SKU-0022', 'Desparasitante tabletas', 'VetPro Suministros', 'S-B02-2', 33, 30, 179, 'S-D01-2', 0),
];

/** Picking locations under their minimum across the whole warehouse (not only the rows listed). */
export const LOCATIONS_TO_REPLENISH = 8;

/** Fill up to twice the minimum, never more than what reserve holds. */
export function suggestedReplenishment(r: StockRow): number {
  return Math.min(r.reserveQty, r.pickMin * 2 - r.pickQty);
}
