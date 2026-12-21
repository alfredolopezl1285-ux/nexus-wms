import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { RECENT_ORDERS, type Order } from '../data/orders';
import { ALL_MERCHANTS, WAREHOUSES, type Warehouse } from '../data/workspace';

interface AppState {
  warehouse: Warehouse;
  setWarehouseId: (id: string) => void;
  /** A merchant name, or ALL_MERCHANTS. */
  merchant: string;
  setMerchant: (m: string) => void;
  /** True when a single merchant is selected. */
  isFiltered: boolean;
  matchesMerchant: (m: string) => boolean;
  /** Recent orders, including the ones created in this session (newest first). */
  orders: Order[];
  createdCount: number;
  addOrder: (o: Order) => void;
  /** Clears orders created in this session. */
  resetOrders: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [warehouseId, setWarehouseId] = useState(WAREHOUSES[0].id);
  const [merchant, setMerchant] = useState(ALL_MERCHANTS);
  const [created, setCreated] = useState<Order[]>([]);

  const addOrder = useCallback((o: Order) => setCreated((prev) => [o, ...prev]), []);
  const resetOrders = useCallback(() => setCreated([]), []);

  const value = useMemo<AppState>(() => {
    const isFiltered = merchant !== ALL_MERCHANTS;
    return {
      warehouse: WAREHOUSES.find((w) => w.id === warehouseId) ?? WAREHOUSES[0],
      setWarehouseId,
      merchant,
      setMerchant,
      isFiltered,
      matchesMerchant: (m: string) => !isFiltered || m === merchant,
      orders: [...created, ...RECENT_ORDERS],
      createdCount: created.length,
      addOrder,
      resetOrders,
    };
  }, [warehouseId, merchant, created, addOrder, resetOrders]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used inside <AppStateProvider>');
  return v;
}
