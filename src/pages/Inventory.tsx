import { useState } from 'react';
import { Button, MerchantScopeNote, PageHeader, Progress, SearchField, StatCard } from '../components/ui';
import { useAppState } from '../state/AppState';
import { LOCATIONS_TO_REPLENISH, STOCK, suggestedReplenishment } from '../data/inventory';

export function Inventory() {
  const { matchesMerchant } = useAppState();
  const [query, setQuery] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [created, setCreated] = useState<Set<string>>(new Set());

  const isLow = (sku: string, qty: number, min: number) => qty < min && !created.has(sku);
  const pending = LOCATIONS_TO_REPLENISH - STOCK.filter((r) => r.pickQty < r.pickMin && created.has(r.sku)).length;

  const q = query.trim().toLowerCase();
  const rows = STOCK.filter((r) => {
    if (!matchesMerchant(r.merchant)) return false;
    if (onlyLow && !isLow(r.sku, r.pickQty, r.pickMin)) return false;
    if (!q) return true;
    return [r.sku, r.name, r.pickLocation, r.reserveLocation].join(' ').toLowerCase().includes(q);
  });

  return (
    <main className="page">
      <PageHeader
        title="Inventario"
        subtitle="Almacén Sur · stock por SKU en picking, reserva y devoluciones"
        actions={
          <Button variant="primary" icon="checklist">
            Nuevo conteo
          </Button>
        }
      />

      <MerchantScopeNote detail="el resumen es de todo el almacén; la tabla sí se filtra" />

      <section aria-label="Resumen" className="stat-grid">
        <StatCard label="SKU con stock" value="40" sub="De 3 comerciantes" />
        <StatCard label="Unidades en almacén" value="9,186" sub="Suma de todas las ubicaciones" />
        <StatCard label="Ubicaciones ocupadas" value="24 de 28" sub="Incluye recepción, embalaje y devoluciones" />
        <StatCard warn label="Picking por reabastecer" value={pending} sub="Ubicaciones de picking bajo su mínimo" />
      </section>

      <section aria-label="Filtros" className="card filter-bar">
        <SearchField
          label="Buscar producto"
          placeholder="Buscar por SKU, producto o ubicación"
          value={query}
          onChange={setQuery}
        />
        <label className="check-label" style={{ minHeight: 40 }}>
          <input type="checkbox" checked={onlyLow} onChange={() => setOnlyLow((v) => !v)} />
          Solo por reabastecer
        </label>
      </section>

      <section aria-label="Stock por SKU" className="card card--table">
        <div className="table-scroll">
          <table className="table" style={{ minWidth: 1000 }}>
            <thead>
              <tr>
                <th scope="col">Producto</th>
                <th scope="col">Comerciante</th>
                <th scope="col">Picking (vs mínimo)</th>
                <th scope="col" className="right">
                  Reserva
                </th>
                <th scope="col" className="right">
                  Devol.
                </th>
                <th scope="col" className="right">
                  Total
                </th>
                <th scope="col">Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const below = r.pickQty < r.pickMin;
                const done = created.has(r.sku);
                const alert = below && !done;
                const suggested = suggestedReplenishment(r);
                return (
                  <tr key={r.sku}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.name}</div>
                      <div className="cell-sub">
                        {r.sku} · reserva en {r.reserveLocation}
                      </div>
                    </td>
                    <td>{r.merchant}</td>
                    <td style={{ minWidth: 200 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, marginBottom: 6 }}>
                        <span style={{ fontWeight: 600 }}>{r.pickLocation}</span>
                        <span style={alert ? { color: '#9A3412', fontWeight: 600 } : { color: '#334155' }}>
                          {r.pickQty} / mín. {r.pickMin}
                        </span>
                      </div>
                      <Progress
                        pct={Math.round((r.pickQty / (r.pickMin * 2)) * 100)}
                        color={alert ? '#EA580C' : '#2563EB'}
                      />
                    </td>
                    <td className="right num">{r.reserveQty}</td>
                    <td className="right num">{r.returnsQty}</td>
                    <td className="right num" style={{ fontWeight: 600 }}>
                      {r.pickQty + r.reserveQty + r.returnsQty}
                    </td>
                    <td>
                      {alert && (
                        <Button
                          variant="outline-dark"
                          onClick={() => setCreated((prev) => new Set(prev).add(r.sku))}
                        >
                          Reabastecer {suggested} uds.
                        </Button>
                      )}
                      {below && done && (
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#166534' }}>
                          Traslado creado: {suggested} uds.
                        </span>
                      )}
                      {!below && <span className="cell-sub">Sin acción</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="empty">Ningún producto coincide con el filtro.</p>}
        <p className="hint" style={{ padding: 12 }}>
          Regla: una ubicación de picking se reabastece cuando su stock baja del mínimo del SKU. La cantidad sugerida llena
          hasta el doble del mínimo, sin pasar de lo que hay en reserva.
        </p>
      </section>
    </main>
  );
}
