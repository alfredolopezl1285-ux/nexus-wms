import { useState } from 'react';
import { Button, MerchantScopeNote, PageHeader, Pill, Progress, ScanField, StatCard, Tabs, type Tone } from '../components/ui';
import { useAppState } from '../state/AppState';
import { PURCHASE_ORDERS, RECEIVING_LOCATION, type PoStatus, type PurchaseOrder } from '../data/receiving';
import { formatInt, shortDate } from '../lib/format';

type Tab = 'open' | 'received';

const STATUS_TONE: Record<PoStatus, Tone> = { Parcial: 'orange', Pendiente: 'neutral', Recibida: 'success' };

export function Receiving() {
  const { matchesMerchant } = useAppState();
  const [tab, setTab] = useState<Tab>('open');
  const [selectedId, setSelectedId] = useState('OC-0010');
  /** Units counted in the current delivery, per SKU (not yet confirmed). */
  const [now, setNow] = useState<Record<string, number>>({});
  /** Units confirmed during this session, per SKU. */
  const [confirmed, setConfirmed] = useState<Record<string, number>>({});
  const [scan, setScan] = useState('');
  const [lastMessage, setLastMessage] = useState('');

  const totals = (po: PurchaseOrder) => {
    if (!po.lines) return { expected: po.expected ?? 0, received: po.expected ?? 0, status: po.status };
    let expected = 0;
    let received = 0;
    for (const l of po.lines) {
      expected += l.expected;
      received += l.received + (confirmed[l.sku] ?? 0);
    }
    return { expected, received, status: received >= expected ? ('Recibida' as const) : po.status };
  };

  const visible = PURCHASE_ORDERS.filter((po) => matchesMerchant(po.merchant));
  const open = visible.filter((po) => totals(po).status !== 'Recibida');
  const closed = visible.filter((po) => totals(po).status === 'Recibida');
  const closedThisMonth = closed.filter((po) => po.date.slice(5, 7) === '11');
  const pendingUnits = open.reduce((sum, po) => {
    const t = totals(po);
    return sum + t.expected - t.received;
  }, 0);

  // If the merchant filter hides the selected order, show the first visible one.
  const listed = tab === 'open' ? open : closed;
  const selected = visible.find((po) => po.id === selectedId) ?? listed[0] ?? visible[0];
  const sel = totals(selected);
  const editable = !!selected.lines && sel.status !== 'Recibida';
  const pct = (po: PurchaseOrder) => {
    const t = totals(po);
    return Math.round((t.received / t.expected) * 100);
  };
  const dateLabel = (po: PurchaseOrder, long: boolean) => {
    const closedNoLines = totals(po).status === 'Recibida' && !po.lines;
    if (long) return `${closedNoLines ? 'Recibida el ' : 'Entrega esperada el '}${shortDate(po.date)} 2026`;
    return `${closedNoLines ? 'Recibida ' : 'Esperada '}${shortDate(po.date)}`;
  };

  const lines = (selected.lines ?? []).map((l) => {
    const prev = l.received + (confirmed[l.sku] ?? 0);
    const current = now[l.sku] ?? 0;
    return { ...l, prev, current, max: l.expected - prev, missing: l.expected - prev - current };
  });
  const totalNow = lines.reduce((sum, l) => sum + l.current, 0);
  const canConfirm = editable && totalNow > 0;

  const setQty = (sku: string, max: number, value: number) =>
    setNow((prev) => ({ ...prev, [sku]: Math.max(0, Math.min(max, value)) }));

  const select = (id: string) => {
    setSelectedId(id);
    setScan('');
    setLastMessage('');
  };

  const handleScan = (value: string) => {
    const hit = lines.find((l) => l.barcode === value.trim());
    if (!hit) {
      setScan(value);
      return;
    }
    const next = Math.min(hit.max, hit.current + 1);
    setNow((prev) => ({ ...prev, [hit.sku]: next }));
    setScan('');
    setLastMessage(`${hit.name}: ${next} unidades en esta recepción`);
  };

  const confirm = () => {
    if (!canConfirm) return;
    setConfirmed((prev) => {
      const out = { ...prev };
      for (const [sku, qty] of Object.entries(now)) out[sku] = (out[sku] ?? 0) + qty;
      return out;
    });
    setNow({});
    setLastMessage(`Recepción confirmada: ${totalNow} unidades en ${RECEIVING_LOCATION}`);
  };

  const summary = !selected.lines
    ? 'Orden recibida completa por el supervisor de Almacén Sur.'
    : editable
      ? totalNow > 0
        ? `Se registrarán ${totalNow} unidades como entradas en ${RECEIVING_LOCATION}; después se ubican desde Traslados.`
        : 'Escanee o capture lo que llegó en esta entrega.'
      : `Orden completa. La mercancía está en ${RECEIVING_LOCATION} lista para ubicar.`;

  return (
    <main className="page page--tight">
      <PageHeader
        title="Recepción"
        subtitle={`Reciba las órdenes de compra de Almacén Sur y deje la mercancía en ${RECEIVING_LOCATION}`}
      />

      <MerchantScopeNote />

      <section aria-label="Resumen" className="stat-grid stat-grid--3">
        <StatCard label="Órdenes por recibir" value={open.length} sub="Pendientes o parciales" />
        <StatCard label="Unidades pendientes" value={pendingUnits} sub="Esperadas menos recibidas" />
        <StatCard
          label="Recibidas en noviembre"
          value={closedThisMonth.length}
          sub={`${formatInt(closedThisMonth.reduce((s, po) => s + totals(po).expected, 0))} unidades`}
        />
      </section>

      <div className="station">
        <section aria-label="Órdenes de compra" className="card card--list station__side station__side--wide" style={{ gap: 10 }}>
          <Tabs
            compact
            label="Estado de la orden"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'open', label: 'Por recibir', count: open.length },
              { value: 'received', label: 'Recibidas', count: closed.length },
            ]}
          />
          {(tab === 'open' ? open : closed).map((po) => {
            const t = totals(po);
            return (
              <button
                key={po.id}
                type="button"
                className="select-card"
                style={{ gap: 6 }}
                aria-pressed={po.id === selected.id}
                onClick={() => select(po.id)}
              >
                <span className="select-card__row">
                  <span className="select-card__id">{po.id}</span>
                  <Pill size="sm" tone={STATUS_TONE[t.status]}>
                    {t.status}
                  </Pill>
                </span>
                <span className="cell-sub">
                  {po.merchant} · {po.supplier}
                </span>
                <span className="select-card__row cell-sub" style={{ fontSize: 11 }}>
                  <span>{dateLabel(po, false)}</span>
                  <span>
                    {t.received} / {t.expected} uds.
                  </span>
                </span>
                <span style={{ width: '100%' }}>
                  <Progress variant="thin" pct={pct(po)} />
                </span>
              </button>
            );
          })}
          {(tab === 'open' ? open : closed).length === 0 && (
            <p className="hint" style={{ padding: '8px 4px' }}>
              No hay órdenes en esta lista.
            </p>
          )}
        </section>

        <section aria-label="Estación de recepción" className="card station__main" style={{ gap: 16 }}>
          <div className="detail-head">
            <div className="detail-head__meta">
              <h2>{selected.id}</h2>
              <span className="muted">
                {selected.merchant} · {selected.supplier}
              </span>
              <span className="cell-sub">{dateLabel(selected, true)}</span>
            </div>
            <div className="detail-head__side" style={{ gap: 6 }}>
              <Pill size="sm" tone={STATUS_TONE[sel.status]}>
                {sel.status}
              </Pill>
              <span className="cell-sub">
                Llega a <strong style={{ color: '#1E293B' }}>{RECEIVING_LOCATION}</strong>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ fontWeight: 600 }}>Progreso de la orden</span>
              <span className="num" style={{ color: '#334155' }}>
                {sel.received} de {sel.expected} unidades ({pct(selected)}%)
              </span>
            </div>
            <Progress variant="thick" pct={pct(selected)} />
          </div>

          {editable && (
            <ScanField placeholder="Cada escaneo suma una unidad al producto" value={scan} onChange={handleScan} />
          )}
          {lastMessage && (
            <p role="status" className="status-ok">
              {lastMessage}
            </p>
          )}

          {lines.length > 0 && (
            <div className="boxed">
              <table className="table table--boxed">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className="right">
                      Esperado
                    </th>
                    <th scope="col" className="right">
                      Ya recibido
                    </th>
                    <th scope="col" className="center">
                      Recibir ahora
                    </th>
                    <th scope="col" className="right">
                      Falta
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l) => (
                    <tr key={l.sku}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{l.name}</div>
                        <div className="cell-sub">
                          {l.sku} · {l.barcode}
                        </div>
                      </td>
                      <td className="right num">{l.expected}</td>
                      <td className="right num">{l.prev}</td>
                      <td>
                        <div className="stepper">
                          <button
                            type="button"
                            className="stepper__btn"
                            aria-label={`Quitar una unidad de ${l.name}`}
                            disabled={!editable}
                            onClick={() => setQty(l.sku, l.max, l.current - 1)}
                          >
                            −
                          </button>
                          <span className="stepper__value" aria-live="polite">
                            {l.current}
                          </span>
                          <button
                            type="button"
                            className="stepper__btn"
                            aria-label={`Sumar una unidad de ${l.name}`}
                            disabled={!editable}
                            onClick={() => setQty(l.sku, l.max, l.current + 1)}
                          >
                            +
                          </button>
                          <Button
                            variant="small"
                            disabled={!editable}
                            style={{ color: '#0B1628', fontWeight: 600, padding: '0 10px' }}
                            onClick={() => setQty(l.sku, l.max, l.max)}
                          >
                            Todo
                          </Button>
                        </div>
                      </td>
                      <td className="right num" style={{ fontWeight: 600, color: l.missing === 0 ? '#065F46' : '#9A3412' }}>
                        {l.missing}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="row-end" style={{ alignItems: 'center', gap: 12 }}>
            <span className="hint" style={{ flexGrow: 1 }}>
              {summary}
            </span>
            {editable && (
              <Button variant="primary" size="lg" disabled={!canConfirm} onClick={confirm}>
                Confirmar recepción
              </Button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
