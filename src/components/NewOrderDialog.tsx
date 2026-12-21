import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Order } from '../data/orders';
import { MERCHANTS } from '../data/workspace';
import { DEMO_NOW, formatDateTime, slaDeadline } from '../lib/sla';
import { useAppState } from '../state/AppState';
import { Icon } from './Icon';
import { Button } from './ui';

type Channel = 'Manual' | 'Shopify' | 'API';

interface Draft {
  merchant: string;
  channel: Channel;
  customer: string;
  city: string;
  units: string;
}

type Errors = Partial<Record<keyof Draft, string>>;

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (order: Order) => void;
}

function nextOrderNumber(orders: Order[]): number {
  return Math.max(...orders.map((o) => Number(o.id.slice(4)))) + 1;
}

function validate(d: Draft): Errors {
  const e: Errors = {};
  if (!d.merchant) e.merchant = 'Elija el comerciante.';
  if (!d.customer.trim()) e.customer = 'Escriba el nombre del cliente.';
  if (!d.city.trim()) e.city = 'Escriba la ciudad de entrega.';
  const n = Number(d.units);
  if (!d.units) e.units = 'Indique cuántas unidades lleva.';
  else if (!Number.isInteger(n) || n < 1 || n > 999) e.units = 'Use un número entero entre 1 y 999.';
  return e;
}

const FIELD_ORDER: Array<keyof Draft> = ['merchant', 'customer', 'city', 'units'];

export function NewOrderDialog({ open, onClose, onCreated }: Props) {
  const { orders, createdCount, addOrder, isFiltered, merchant: headerMerchant } = useAppState();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const emptyDraft = (): Draft => ({
    merchant: isFiltered ? headerMerchant : '',
    channel: 'Manual',
    customer: '',
    city: '',
    units: '',
  });
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<Errors>({});

  // Sync the native <dialog> with `open`; reset the form each time it opens.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setDraft(emptyDraft());
      setErrors({});
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const number = nextOrderNumber(orders);
  const id = `PED-${String(number).padStart(6, '0')}`;
  // The demo clock moves a minute per order so new orders keep a stable, newest-first order.
  const received = new Date(DEMO_NOW.getTime() + createdCount * 60_000);
  const deadline = slaDeadline(received);
  const external = draft.channel === 'Shopify' ? `#${number + 1000}` : draft.channel;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(draft);
    setErrors(found);
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const order: Order = {
      id,
      external,
      merchant: draft.merchant,
      customer: draft.customer.trim(),
      city: draft.city.trim(),
      status: 'Nuevo',
      received: formatDateTime(received),
      deadline: formatDateTime(deadline),
      punctuality: null,
      cycleHours: null,
      units: Number(draft.units),
      carrier: null,
    };
    addOrder(order);
    onCreated(order);
    onClose();
  };

  const err = (key: keyof Draft) =>
    errors[key] ? (
      <span id={`no-${key}-err`} className="field-error">
        {errors[key]}
      </span>
    ) : null;
  const a11y = (key: keyof Draft) => ({
    name: key,
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `no-${key}-err` : undefined,
  });

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="new-order-title"
      onClose={onClose}
      onClick={(e) => {
        // Click on the backdrop (outside the form) closes.
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <form ref={formRef} noValidate onSubmit={submit}>
        <div className="dialog__head">
          <div>
            <h2 id="new-order-title">Nuevo pedido</h2>
            <p>
              {id} · entra a la cola como <strong>Nuevo</strong> en Almacén Sur
            </p>
          </div>
          <button type="button" className="dialog__close" aria-label="Cerrar" onClick={onClose}>
            <Icon name="close" size={18} strokeWidth={2.2} />
          </button>
        </div>

        <div className="form-grid">
          <label className="field">
            Comerciante
            <select value={draft.merchant} onChange={(e) => set('merchant', e.target.value)} {...a11y('merchant')}>
              <option value="">Elegir…</option>
              {MERCHANTS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            {err('merchant')}
          </label>
          <label className="field">
            Canal
            <select name="channel" value={draft.channel} onChange={(e) => set('channel', e.target.value as Channel)}>
              <option>Manual</option>
              <option>Shopify</option>
              <option>API</option>
            </select>
            <span className="field-help">
              Referencia externa: <strong>{external}</strong>
            </span>
          </label>
          <label className="field">
            Cliente
            <input
              type="text"
              autoComplete="off"
              placeholder="Cliente 123"
              value={draft.customer}
              onChange={(e) => set('customer', e.target.value)}
              {...a11y('customer')}
            />
            {err('customer')}
          </label>
          <label className="field">
            Ciudad
            <input
              type="text"
              autoComplete="off"
              placeholder="Guadalajara"
              value={draft.city}
              onChange={(e) => set('city', e.target.value)}
              {...a11y('city')}
            />
            {err('city')}
          </label>
          <label className="field">
            Unidades
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              step={1}
              placeholder="0"
              value={draft.units}
              onChange={(e) => set('units', e.target.value)}
              {...a11y('units')}
            />
            {err('units')}
          </label>
        </div>

        <div className="dialog__summary">
          <span>
            <strong>Recibido:</strong> {formatDateTime(received)}
          </span>
          <span>
            <strong>Límite SLA (24 h):</strong> {formatDateTime(deadline)}
          </span>
        </div>

        <div className="dialog__actions">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" icon="plus">
            Crear pedido
          </Button>
        </div>
      </form>
    </dialog>
  );
}
