import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Button, MerchantScopeNote, PageHeader, Pill, ScanField } from '../components/ui';
import { useAppState } from '../state/AppState';
import {
  BOXES,
  CARRIERS,
  INITIAL_PACK_STATE,
  PACK_ORDERS,
  PACK_QUEUE_ORDER,
  PACK_WORK_ORDER,
  type PackState,
} from '../data/packing';
import { cx } from '../lib/format';

const STEPS = ['Verificar productos', 'Caja, peso y foto', 'Datos de envío'];

export function Packing() {
  const { matchesMerchant } = useAppState();
  const [jobs, setJobs] = useState<Record<string, PackState>>(INITIAL_PACK_STATE);
  const [selected, setSelected] = useState('PED-000651');
  const [scan, setScan] = useState('');

  const update = (id: string, patch: Partial<PackState>) =>
    setJobs((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const select = (id: string) => {
    setSelected(id);
    setScan('');
  };

  const visible = PACK_QUEUE_ORDER.filter((id) => matchesMerchant(PACK_ORDERS[id].merchant));
  const toPack = visible.filter((id) => jobs[id].status === 'Pickeado');
  const toShip = visible.filter((id) => jobs[id].status === 'Embalado');
  const shipped = visible.filter((id) => jobs[id].status === 'Enviado');

  // If the merchant filter hides the selected order, work on the next visible one.
  const workable = (id: string) => visible.includes(id) && jobs[id].status !== 'Enviado';
  const current = workable(selected) ? selected : (PACK_WORK_ORDER.find(workable) ?? '');
  const job = current ? jobs[current] : undefined;
  const hasSelection = !!job;

  return (
    <main className="page page--tight">
      <PageHeader title="Embalaje" subtitle="Verifique, embale y despache los pedidos pickeados de Almacén Sur" />

      <MerchantScopeNote />

      <div className="station">
        <section aria-label="Cola de embalaje" className="station__side">
          <QueueCard title="Por embalar" ids={toPack} empty="No hay pedidos por embalar." jobs={jobs} selected={current} onSelect={select} />
          <QueueCard title="Por enviar" ids={toShip} empty="No hay pedidos por enviar." jobs={jobs} selected={current} onSelect={select} />
          {shipped.length > 0 && (
            <div className="card card--list" style={{ gap: 6 }}>
              <h2 className="list-heading">Enviados en esta sesión</h2>
              {shipped.map((id) => (
                <div key={id} style={{ padding: '6px 4px', fontSize: 12, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontWeight: 600 }}>{id}</span>
                  <span className="muted">
                    {jobs[id].carrier} · {jobs[id].tracking}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section aria-label="Estación de embalaje" className="card station__main">
          {hasSelection ? (
            <PackStation
              key={current}
              id={current}
              job={job}
              scan={scan}
              onScan={setScan}
              onUpdate={(patch) => update(current, patch)}
              onShipped={() => {
                const next = PACK_WORK_ORDER.find((id) => id !== current && workable(id)) ?? '';
                select(next);
              }}
            />
          ) : (
            <div className="empty-state">
              <Icon name="boxOutline" size={36} color="#94A3B8" strokeWidth={1.5} />
              <strong>Todo listo</strong>
              <span>No quedan pedidos por embalar ni por enviar.</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function units(id: string) {
  return PACK_ORDERS[id].lines.reduce((sum, l) => sum + l.qty, 0);
}

function noteFor(id: string, job: PackState) {
  const o = PACK_ORDERS[id];
  return job.status === 'Embalado' && !o.packedNote ? 'Embalado en esta sesión' : o.note;
}

function QueueCard({
  title,
  ids,
  empty,
  jobs,
  selected,
  onSelect,
}: {
  title: string;
  ids: string[];
  empty: string;
  jobs: Record<string, PackState>;
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="card card--list">
      <h2 className="list-heading">
        {title} <span>{ids.length}</span>
      </h2>
      {ids.map((id) => {
        const o = PACK_ORDERS[id];
        return (
          <button key={id} type="button" className="select-card" aria-pressed={selected === id} onClick={() => onSelect(id)}>
            <span className="select-card__row">
              <span className="select-card__id">{id}</span>
              <Pill size="sm" tone={o.overdue ? 'danger' : 'success'}>
                {o.overdue ? 'Vencido' : 'A tiempo'}
              </Pill>
            </span>
            <span className="cell-sub">
              {o.merchant} · {units(id)} uds. · {o.city}
            </span>
            <span className="cell-sub" style={{ fontSize: 11 }}>
              {noteFor(id, jobs[id])}
            </span>
          </button>
        );
      })}
      {ids.length === 0 && (
        <p className="hint" style={{ padding: '8px 4px' }}>
          {empty}
        </p>
      )}
    </div>
  );
}

interface StationProps {
  id: string;
  job: PackState;
  scan: string;
  onScan: (v: string) => void;
  onUpdate: (patch: Partial<PackState>) => void;
  onShipped: () => void;
}

function PackStation({ id, job, scan, onScan, onUpdate, onShipped }: StationProps) {
  const o = PACK_ORDERS[id];
  const allVerified = o.lines.every((l) => job.verified[l.sku]);
  const weightOk = Number(job.weight) > 0;
  const ready = allVerified && !!job.box && weightOk;
  const stage = job.status === 'Pickeado' ? (allVerified ? 2 : 1) : 3;
  const canShip = job.status === 'Embalado' && !!job.carrier && job.tracking.length >= 8;
  const box = BOXES.find((b) => b.id === job.box);

  const missing = [
    !allVerified && 'verificar todos los productos',
    !job.box && 'elegir la caja',
    !weightOk && 'capturar el peso',
  ].filter(Boolean);

  const handleScan = (value: string) => {
    const hit = o.lines.find((l) => l.barcode === value.trim());
    if (hit) {
      onUpdate({ verified: { ...job.verified, [hit.sku]: true } });
      onScan('');
    } else {
      onScan(value);
    }
  };

  return (
    <>
      <div className="detail-head">
        <div className="detail-head__meta">
          <h2>
            {o.id}{' '}
            <span className="muted" style={{ fontSize: 13, fontWeight: 500 }}>
              {o.external}
            </span>
          </h2>
          <span className="muted">
            {o.merchant} · {o.customer}, {o.city}
          </span>
          <span className="cell-sub">{noteFor(id, job)}</span>
        </div>
        <div className="detail-head__side">
          <Pill size="sm" tone={o.overdue ? 'danger' : 'success'}>
            {o.overdue ? 'Vencido' : 'A tiempo'}
          </Pill>
          <span className="cell-sub">Límite SLA: {o.deadline}</span>
        </div>
      </div>

      <ol aria-label="Pasos" className="steps">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < stage;
          const active = n === stage;
          return (
            <li key={label} className={cx('step', active && 'step--active', done && 'step--done')} aria-current={active ? 'step' : undefined}>
              <span className="step__num">{done ? '✓' : n}</span>
              {label}
            </li>
          );
        })}
      </ol>

      {job.status === 'Pickeado' && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 className="section-title">1. Verifique cada producto</h3>
            <ScanField placeholder="Escanee el código de barras del producto" value={scan} onChange={handleScan} />
            <div className="check-list">
              {o.lines.map((l) => {
                const ok = !!job.verified[l.sku];
                return (
                  <div key={l.sku} className={cx('check-row', ok && 'check-row--ok')}>
                    <span className="check-dot">{ok && <Icon name="check" size={14} strokeWidth={3} />}</span>
                    <div style={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontWeight: 600 }}>{l.name}</span>
                      <span className="cell-sub">
                        {l.sku} · {l.barcode} · de {l.location}
                      </span>
                    </div>
                    <span className="num" style={{ fontWeight: 600 }}>
                      × {l.qty}
                    </span>
                    <Button
                      variant="small"
                      onClick={() => onUpdate({ verified: { ...job.verified, [l.sku]: !ok } })}
                    >
                      {ok ? 'Deshacer' : 'Verificar a mano'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 className="section-title">2. Elija la caja</h3>
            <div role="radiogroup" aria-label="Caja de envío" className="option-grid">
              {BOXES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  className="option"
                  aria-checked={job.box === b.id}
                  onClick={() => onUpdate({ box: b.id })}
                >
                  <Icon name="box" size={26} strokeWidth={1.5} />
                  <span style={{ fontWeight: 600 }}>{b.name}</span>
                  <small>
                    {b.size} cm · hasta {b.maxKg} kg
                  </small>
                  <small>{b.stock} en stock</small>
                </button>
              ))}
            </div>
          </div>

          <div className="row-end">
            <label className="field">
              3. Peso del bulto (kg)
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={job.weight}
                onChange={(e) => onUpdate({ weight: e.target.value })}
                style={{ width: 160 }}
              />
            </label>
            <Button variant="dashed" icon="camera">
              Tomar foto del bulto
            </Button>
            <div className="spacer" />
            <Button variant="primary" size="lg" disabled={!ready} onClick={() => onUpdate({ status: 'Embalado' })}>
              Marcar embalado
            </Button>
          </div>
          <p className="hint">{ready ? 'Listo para embalar.' : `Falta: ${missing.join(', ')}.`}</p>
        </>
      )}

      {job.status === 'Embalado' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="summary-strip">
            <span>
              <strong>Caja:</strong> {box ? `${box.name} ${box.size} cm` : '—'}
            </span>
            <span className="sep">|</span>
            <span>
              <strong>Peso:</strong> {job.weight ? `${job.weight} kg` : '—'}
            </span>
            <span className="sep">|</span>
            <span>
              <strong>Embalado:</strong> {o.packedNote ?? 'hoy, en esta estación'}
            </span>
          </div>
          <h3 className="section-title">Datos de envío</h3>
          <div className="row-end">
            <label className="field">
              Transportista
              <select value={job.carrier} onChange={(e) => onUpdate({ carrier: e.target.value })} style={{ minWidth: 200 }}>
                <option value="">Elegir…</option>
                {CARRIERS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: '1 1 240px' }}>
              Número de guía
              <input
                type="text"
                placeholder="Escanee la etiqueta de envío"
                value={job.tracking}
                onChange={(e) => onUpdate({ tracking: e.target.value })}
              />
            </label>
            <Button
              variant="primary"
              size="lg"
              disabled={!canShip}
              onClick={() => {
                onUpdate({ status: 'Enviado' });
                onShipped();
              }}
            >
              Marcar enviado
            </Button>
          </div>
          <p className="hint">
            Al marcarlo enviado se sella FECHA_ENVIADO y el pedido entra al panel con su ciclo y puntualidad.
          </p>
        </div>
      )}
    </>
  );
}
