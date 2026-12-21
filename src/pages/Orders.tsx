import { useState } from 'react';
import { Icon } from '../components/Icon';
import { NewOrderDialog } from '../components/NewOrderDialog';
import { Button, MerchantScopeNote, PageHeader, Pill, SearchField, Tabs, type Tone } from '../components/ui';
import { ORDER_STATUSES, ORDER_TOTALS, type Order, type OrderStatus, type Punctuality } from '../data/orders';
import { cx } from '../lib/format';
import { useAppState } from '../state/AppState';

type Filter = OrderStatus | 'Todos';

const STATUS_TONE: Record<OrderStatus, Tone> = {
  Nuevo: 'neutral',
  'En picking': 'orange',
  Pickeado: 'amber',
  Embalado: 'blue',
  Enviado: 'green',
};

const PUNCTUALITY_COLOR: Record<Exclude<Punctuality, null>, string> = {
  Anticipado: '#1D4ED8',
  Puntual: '#166534',
  Tardío: '#B91C1C',
  Vencido: '#B91C1C',
};

export function Orders() {
  const { orders, createdCount, isFiltered, merchant, matchesMerchant } = useAppState();
  const [status, setStatus] = useState<Filter>('Todos');
  const [query, setQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [justCreated, setJustCreated] = useState<Order | null>(null);

  const merchantRows = orders.filter((r) => matchesMerchant(r.merchant));
  const q = query.trim().toLowerCase();
  const rows = merchantRows.filter((r) => {
    if (status !== 'Todos' && r.status !== status) return false;
    if (!q) return true;
    return [r.id, r.external, r.customer, r.city, r.merchant].join(' ').toLowerCase().includes(q);
  });

  // Unfiltered: 60-day totals plus orders created now (all start as Nuevo).
  // Filtered by merchant: only the recent rows are known per merchant, so count those.
  const count = (s: Filter): number => {
    if (isFiltered) return s === 'Todos' ? merchantRows.length : merchantRows.filter((r) => r.status === s).length;
    return ORDER_TOTALS[s] + (s === 'Todos' || s === 'Nuevo' ? createdCount : 0);
  };
  const tabs = (['Todos', ...ORDER_STATUSES] as Filter[]).map((s) => ({ value: s, label: s, count: count(s) }));

  const onCreated = (o: Order) => {
    setStatus('Todos');
    setQuery('');
    setJustCreated(o);
  };
  const createdHidden = justCreated && !matchesMerchant(justCreated.merchant);

  return (
    <main className="page">
      <PageHeader
        title="Pedidos de venta"
        subtitle={
          isFiltered
            ? `Almacén Sur · ${merchantRows.length} pedidos recientes de ${merchant}`
            : `Almacén Sur · ${count('Todos')} pedidos en los últimos 60 días`
        }
        actions={
          <>
            <Button icon="download">Exportar</Button>
            <Button variant="primary" icon="plus" aria-haspopup="dialog" onClick={() => setDialogOpen(true)}>
              Nuevo pedido
            </Button>
          </>
        }
      />

      <MerchantScopeNote />

      {justCreated && (
        <div className="toast" role="status">
          <Icon name="check" size={18} strokeWidth={2.4} />
          <span>
            {justCreated.id} creado para {justCreated.merchant} · límite SLA {justCreated.deadline}
            {createdHidden && ` · no aparece en la lista porque el filtro de comerciante es ${merchant}`}
          </span>
        </div>
      )}

      <section aria-label="Filtros" className="card filter-bar filter-bar--stack">
        <Tabs label="Estado del pedido" options={tabs} value={status} onChange={setStatus} />
        <div className="filter-row">
          <SearchField
            label="Buscar pedido"
            placeholder="Buscar por pedido, número de Shopify, cliente o ciudad"
            value={query}
            onChange={setQuery}
          />
          <label className="inline-field">
            Canal
            <select defaultValue="Todos">
              <option>Todos</option>
              <option>Shopify</option>
              <option>Manual</option>
              <option>API</option>
            </select>
          </label>
        </div>
      </section>

      <section aria-label="Lista de pedidos" className="card card--table">
        <div className="table-scroll">
          <table className="table" style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th scope="col">Pedido</th>
                <th scope="col">Comerciante</th>
                <th scope="col">Cliente</th>
                <th scope="col">Estado</th>
                <th scope="col">Recibido</th>
                <th scope="col">Límite 24 h</th>
                <th scope="col">Puntualidad</th>
                <th scope="col" className="right">
                  Uds.
                </th>
                <th scope="col">Transportista</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={cx(justCreated?.id === r.id && 'row-new')}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.id}</div>
                    <div className="cell-sub">{r.external}</div>
                  </td>
                  <td>{r.merchant}</td>
                  <td>
                    <div>{r.customer}</div>
                    <div className="cell-sub">{r.city}</div>
                  </td>
                  <td>
                    <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill>
                  </td>
                  <td className="num">{r.received}</td>
                  <td className="num">{r.deadline}</td>
                  <td>
                    <div
                      style={
                        r.punctuality
                          ? { color: PUNCTUALITY_COLOR[r.punctuality], fontWeight: 600 }
                          : { color: '#64748B' }
                      }
                    >
                      {r.punctuality ?? 'En proceso'}
                    </div>
                    <div className="cell-sub">
                      {r.cycleHours !== null
                        ? `Ciclo ${r.cycleHours.toFixed(1)} h`
                        : r.punctuality === 'Vencido'
                          ? 'Sin enviar'
                          : 'Sin enviar aún'}
                    </div>
                  </td>
                  <td className="right num">{r.units}</td>
                  <td>{r.carrier ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="empty">Ningún pedido reciente coincide con el filtro.</p>}
        <div className="table-foot">
          <span>
            Mostrando {rows.length} de los {merchantRows.length} pedidos más recientes
          </span>
          <span>Ordenados por fecha de recepción, del más nuevo al más antiguo</span>
        </div>
      </section>

      <NewOrderDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreated={onCreated} />
    </main>
  );
}
