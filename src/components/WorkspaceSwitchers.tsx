import { ALL_MERCHANTS, MERCHANTS, WAREHOUSES } from '../data/workspace';
import { useAppState } from '../state/AppState';
import { Dropdown } from './Dropdown';
import { Icon } from './Icon';

/** Warehouse and merchant pickers: in the header on desktop, in the drawer on phones. */
export function WorkspaceSwitchers({ block }: { block?: boolean }) {
  const { warehouse, setWarehouseId, merchant, setMerchant } = useAppState();
  const cls = block ? 'top-select top-select--block' : 'top-select';
  return (
    <>
      <Dropdown
        label="Almacén"
        className={cls}
        leading={<Icon name="warehouse" size={15} color="#F87171" />}
        value={warehouse.id}
        onChange={setWarehouseId}
        options={WAREHOUSES.map((w) => ({
          value: w.id,
          label: w.name,
          hint: w.hasData ? undefined : 'Sin datos de ejemplo',
        }))}
      />
      <Dropdown
        label="Comerciante"
        className={cls}
        value={merchant}
        onChange={setMerchant}
        options={[ALL_MERCHANTS, ...MERCHANTS].map((m) => ({ value: m, label: m }))}
      />
    </>
  );
}
