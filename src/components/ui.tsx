import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ALL_MERCHANTS } from '../data/workspace';
import { useAppState } from '../state/AppState';
import { cx } from '../lib/format';
import { Icon, type IconName } from './Icon';

/* ───────── Page header ───────── */

interface PageHeaderProps {
  title: string;
  subtitle: ReactNode;
  /** Larger title, used on the Panel. */
  hero?: boolean;
  /** Small info glyph next to the title. */
  info?: boolean;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, hero, info = !hero, actions }: PageHeaderProps) {
  return (
    <div className={cx('page-header', hero && 'page-header--hero')}>
      <div className="page-header__text">
        <div className="page-header__title">
          <h1>{title}</h1>
          {info && <Icon name="info" size={15} color="#64748B" label="Información" />}
        </div>
        <p>{subtitle}</p>
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}

/* ───────── Buttons ───────── */

type ButtonVariant = 'default' | 'primary' | 'outline-dark' | 'small' | 'dashed';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  icon?: IconName;
}

export function Button({ variant = 'default', size = 'md', icon, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'default' && `btn--${variant}`, size === 'lg' && 'btn--lg', className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={variant === 'dashed' ? 18 : 16} strokeWidth={icon === 'plus' ? 2 : 1.8} />}
      {children}
    </button>
  );
}

/* ───────── Pills ───────── */

export type Tone = 'neutral' | 'orange' | 'amber' | 'blue' | 'green' | 'success' | 'danger';

export function Pill({ tone, size, bold, children }: { tone: Tone; size?: 'sm'; bold?: boolean; children: ReactNode }) {
  return <span className={cx('pill', `tone-${tone}`, size === 'sm' && 'pill--sm', bold && 'pill--bold')}>{children}</span>;
}

export function LivePill() {
  return <span className="live-pill">Tiempo real</span>;
}

/* ───────── Cards ───────── */

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub: ReactNode;
  warn?: boolean;
}

export function StatCard({ label, value, sub, warn }: StatCardProps) {
  return (
    <article className={cx('stat', warn && 'stat--warn')}>
      <h2>{label}</h2>
      <div className="stat__value">{value}</div>
      <div className="stat__sub">{sub}</div>
    </article>
  );
}

interface KpiCardProps {
  label: string;
  icon: IconName;
  iconColor: string;
  iconBg: string;
  value: string;
  valueColor?: string;
  children?: ReactNode;
}

export function KpiCard({ label, icon, iconColor, iconBg, value, valueColor, children }: KpiCardProps) {
  return (
    <article className="kpi">
      <div className="kpi__head">
        <h2>{label}</h2>
        <span className="kpi__icon" style={{ background: iconBg }}>
          <Icon name={icon} size={22} color={iconColor} />
        </span>
      </div>
      <div className="kpi__value" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </div>
      {children}
    </article>
  );
}

/* ───────── Controls ───────── */

interface Option<T extends string | number> {
  value: T;
  label: string;
  count?: number;
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className = 'segmented',
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={className}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
  compact,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  compact?: boolean;
}) {
  return (
    <div role="tablist" aria-label={label} className={cx('tabs', compact && 'tabs--compact')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          className="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count !== undefined && <span className="tab__count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="search-field">
      <Icon name="search" size={16} />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function ScanField({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="scan-field">
      <Icon name="barcode" size={18} color="#0B1628" />
      <span className="scan-field__label">Escanear</span>
      <input type="text" inputMode="numeric" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Progress({ pct, color, variant }: { pct: number; color?: string; variant?: 'thin' | 'thick' }) {
  return (
    <div className={cx('progress', variant && `progress--${variant}`)}>
      <span style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

/* ───────── Merchant filter note ───────── */

/** Tells the user a header merchant filter is narrowing this page. Renders nothing when unfiltered. */
export function MerchantScopeNote({ detail }: { detail?: string }) {
  const { isFiltered, merchant, setMerchant } = useAppState();
  if (!isFiltered) return null;
  return (
    <div className="scope-note" role="status">
      <span>
        Filtrado por comerciante: <strong>{merchant}</strong>
        {detail && <> · {detail}</>}
      </span>
      <button type="button" onClick={() => setMerchant(ALL_MERCHANTS)}>
        Ver todos
      </button>
    </div>
  );
}
