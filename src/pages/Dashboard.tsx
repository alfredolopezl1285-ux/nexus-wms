import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DAILY, KPIS, PICK_QUEUE, RETURN_RATE_TARGET, type DayRow, type Period } from '../data/dashboard';
import { KpiCard, LivePill, MerchantScopeNote, PageHeader, Pill, Segmented } from '../components/ui';
import { useAppState } from '../state/AppState';
import { formatInt, shortDate } from '../lib/format';
import { MOBILE_QUERY, useMediaQuery } from '../lib/useMediaQuery';

const GOOD = '#047857';
const BAD = '#B91C1C';
const NEUTRAL = '#64748B';

const PERIODS: { value: Period; label: string }[] = [
  { value: 7, label: '7 días' },
  { value: 30, label: '30 días' },
  { value: 60, label: '60 días' },
];

interface Delta {
  text: string;
  color: string;
}

function delta(current: number, previous: number | undefined, higherIsBetter: boolean, unit: 'rel' | 'pts'): Delta {
  if (previous === undefined) return { text: 'Sin periodo anterior en los datos', color: NEUTRAL };
  const v = unit === 'rel' ? (previous === 0 ? 0 : ((current - previous) / previous) * 100) : current - previous;
  const up = v >= 0;
  const suffix = unit === 'rel' ? '% vs periodo anterior' : ' pts vs periodo anterior';
  return {
    text: `${up ? '▲ +' : '▼ '}${v.toFixed(1)}${suffix}`,
    color: up === higherIsBetter ? GOOD : BAD,
  };
}

export function Dashboard() {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [period, setPeriod] = useState<Period>(7);
  const [threshold, setThreshold] = useState<24 | 48>(24);
  const [weekends, setWeekends] = useState(true);

  const { current: c, previous: p } = KPIS[period];
  const onTime = threshold === 24 ? c.onTime24 : c.onTime48;
  const prevOnTime = p ? (threshold === 24 ? p.onTime24 : p.onTime48) : undefined;
  const returnsOk = c.returnRate < RETURN_RATE_TARGET;

  const dShipped = delta(c.shipped, p?.shipped, true, 'rel');
  const dOnTime = delta(onTime, prevOnTime, true, 'pts');
  const dCycle = delta(c.cycleHours, p?.cycleHours, false, 'rel');
  const dReturns = delta(c.returnRate, p?.returnRate, false, 'pts');

  const days = DAILY.slice(-period);
  const series = days.filter((d) => weekends || d[1] < 5);
  const range = `${shortDate(days[0][0])} – ${shortDate(days[days.length - 1][0])} 2026`;
  const returnsMeta = returnsOk ? 'Óptimo (< 3.5%)' : 'Sobre la meta (< 3.5%)';

  return (
    <main className="page page--loose">
      <PageHeader
        hero
        title="Panel de preparación de pedidos"
        subtitle={
          isMobile
            ? 'Monitoreo en tiempo real del rendimiento operativo y cumplimiento logístico'
            : 'Monitoreo en tiempo real del rendimiento operativo y cumplimiento logístico · Almacén Sur'
        }
        actions={isMobile ? undefined : <LivePill />}
      />

      <div className="filter-row" style={{ gap: 14 }}>
        <Segmented label="Periodo" options={PERIODS} value={period} onChange={setPeriod} />
        {!isMobile && (
          <>
            <span className="muted" style={{ fontSize: 13 }}>
              {range} · datos hasta ayer
            </span>
            <label className="check-label" style={{ marginLeft: 'auto' }}>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={weekends}
                onChange={() => setWeekends((w) => !w)}
              />
              Mostrar fines de semana
            </label>
          </>
        )}
      </div>

      <MerchantScopeNote detail="los indicadores y gráficas son de todos los comerciantes; la cola sí se filtra" />

      <section aria-label="Indicadores" className="kpi-grid">
        <KpiCard label="Pedidos enviados:" icon="boxCheck" iconColor="#0B1628" iconBg="#F1F5F9" value={formatInt(c.shipped)}>
          <div className="kpi__delta" style={{ color: dShipped.color }}>
            {dShipped.text}
          </div>
          {!isMobile && <div className="kpi__sub">En el periodo seleccionado</div>}
        </KpiCard>

        <KpiCard
          label="Puntualidad:"
          icon="clock"
          iconColor="#059669"
          iconBg="#E7F8F1"
          value={`${onTime.toFixed(1)}%`}
          valueColor="#059669"
        >
          {isMobile ? (
            <div className="kpi__sub">Meta SLA: ≤ {threshold}h despacho</div>
          ) : (
            <>
              <div className="kpi__delta" style={{ color: dOnTime.color }}>
                {dOnTime.text}
              </div>
              <div className="filter-row" style={{ gap: 8 }}>
                <span className="kpi__sub">Meta SLA: ≤</span>
                <Segmented
                  className="mini-toggle"
                  label="Umbral de puntualidad"
                  options={[
                    { value: 24 as const, label: '24h' },
                    { value: 48 as const, label: '48h' },
                  ]}
                  value={threshold}
                  onChange={setThreshold}
                />
                <span className="kpi__sub">despacho</span>
              </div>
            </>
          )}
        </KpiCard>

        <KpiCard
          label="Tiempo de ciclo:"
          icon="hourglass"
          iconColor="#0369A1"
          iconBg="#E0F2FE"
          value={`${c.cycleHours.toFixed(1)}h`}
        >
          {!isMobile && (
            <div className="kpi__delta" style={{ color: dCycle.color }}>
              {dCycle.text}
            </div>
          )}
          <div className="kpi__sub">De recibido a enviado</div>
        </KpiCard>

        <KpiCard
          label="Tasa de devolución:"
          icon="returns"
          iconColor="#4D7C0F"
          iconBg="#EEF7E4"
          value={`${c.returnRate.toFixed(1)}%`}
          valueColor={returnsOk ? '#4D7C0F' : '#B91C1C'}
        >
          {!isMobile && (
            <div className="kpi__delta" style={{ color: dReturns.color }}>
              {dReturns.text}
            </div>
          )}
          <div className="kpi__sub">
            {isMobile ? returnsMeta : `${returnsMeta} · ${c.returned} devueltos / ${c.shipped} enviados`}
          </div>
        </KpiCard>
      </section>

      {!isMobile && (
        <section aria-label="Gráficas de rendimiento" className="chart-grid">
          <OrdersOverTime series={series} />
          <OnTimeBreakdown series={series} threshold={threshold} />
        </section>
      )}

      {isMobile ? <MobileQueue /> : <DesktopQueue />}

      {!isMobile && (
        <p className="hint">Datos de ejemplo de NEXUS_WMS_DB · actualizado vie 20 nov 2026, 09:00</p>
      )}
    </main>
  );
}

/* ───────── Charts ───────── */

function xLabels(series: DayRow[]) {
  const n = series.length;
  if (!n) return ['', '', ''];
  return [shortDate(series[0][0]), shortDate(series[Math.floor((n - 1) / 2)][0]), shortDate(series[n - 1][0])];
}

function OrdersOverTime({ series }: { series: DayRow[] }) {
  const n = series.length;
  const max = Math.ceil(Math.max(1, ...series.map((d) => Math.max(d[2], d[3]))) / 5) * 5;
  const points = (idx: 2 | 3) =>
    series
      .map((d, i) => {
        const x = n > 1 ? (i / (n - 1)) * 600 : 300;
        const y = 200 - (d[idx] / max) * 190;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  const shipped = points(3);
  const [f0, f1, f2] = xLabels(series);

  return (
    <article className="card card--lg chart-card">
      <h2 className="card-title">Pedidos a lo largo del tiempo</h2>
      <div className="chart">
        <div className="chart__axis">
          <span>{max}</span>
          <span>{Math.round(max / 2)}</span>
          <span>0</span>
        </div>
        <div className="chart__plot">
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Pedidos recibidos y enviados por día">
            <line x1="0" y1="10" x2="600" y2="10" stroke="#EEF2F7" vectorEffect="non-scaling-stroke" />
            <line x1="0" y1="105" x2="600" y2="105" stroke="#EEF2F7" vectorEffect="non-scaling-stroke" />
            <line x1="0" y1="200" x2="600" y2="200" stroke="#CBD5E1" vectorEffect="non-scaling-stroke" />
            <polygon points={`0,200 ${shipped} 600,200`} fill="#CCFBF1" fillOpacity={0.9} />
            <polyline points={shipped} fill="none" stroke="#0D9488" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <polyline points={points(2)} fill="none" stroke="#3B82F6" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="chart__x">
        <span>{f0}</span>
        <span>{f1}</span>
        <span>{f2}</span>
      </div>
      <div className="legend" style={{ gap: 18 }}>
        <span>
          <i style={{ background: '#3B82F6' }} />
          Pedidos recibidos
        </span>
        <span>
          <i style={{ background: '#0D9488' }} />
          Pedidos enviados
        </span>
      </div>
    </article>
  );
}

function OnTimeBreakdown({ series, threshold }: { series: DayRow[]; threshold: number }) {
  const n = series.length;
  const max = Math.ceil(Math.max(1, ...series.map((d) => d[4] + d[5] + d[6])) / 5) * 5;
  const scale = 196 / max;
  const rateLine = series
    .map((d, i) => {
      const t = d[4] + d[5] + d[6];
      if (!t) return null;
      const x = ((i + 0.5) / n) * 600;
      const y = 200 - ((d[4] + d[5]) / t) * 190;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .filter(Boolean)
    .join(' ');
  const [f0, f1, f2] = xLabels(series);

  return (
    <article className="card card--lg chart-card">
      <h2 className="card-title">Desglose de envíos puntuales (≤{threshold}h)</h2>
      <div className="chart">
        <div className="chart__axis">
          <span>{max}</span>
          <span>{Math.round(max / 2)}</span>
          <span>0</span>
        </div>
        <div className="chart__plot">
          <div className="chart__bars" role="img" aria-label="Envíos por día según puntualidad">
            {series.map((d) => (
              <div
                key={d[0]}
                className="chart__bar"
                title={`${shortDate(d[0])}: ${d[4]} anticipados, ${d[5]} puntuales, ${d[6]} tardíos`}
              >
                <span style={{ height: Math.round(d[6] * scale), background: '#EF4444' }} />
                <span style={{ height: Math.round(d[5] * scale), background: '#0D9488' }} />
                <span style={{ height: Math.round(d[4] * scale), background: '#67E8F9' }} />
              </div>
            ))}
          </div>
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" style={{ pointerEvents: 'none' }}>
            <polyline points={rateLine} fill="none" stroke="#8B5CF6" strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="chart__axis chart__axis--right">
          <span>100%</span>
          <span>50%</span>
          <span>0%</span>
        </div>
      </div>
      <div className="chart__x" style={{ paddingRight: 38 }}>
        <span>{f0}</span>
        <span>{f1}</span>
        <span>{f2}</span>
      </div>
      <div className="legend">
        <span>
          <i style={{ background: '#67E8F9' }} />
          Anticipado (≤3h)
        </span>
        <span>
          <i style={{ background: '#0D9488' }} />
          Puntual
        </span>
        <span>
          <i style={{ background: '#EF4444' }} />
          Tardío
        </span>
        <span>
          <i className="line" style={{ background: '#8B5CF6' }} />
          Tasa de puntualidad
        </span>
      </div>
    </article>
  );
}

/* ───────── Pick queue ───────── */

function useQueue() {
  const { matchesMerchant } = useAppState();
  return PICK_QUEUE.filter((r) => matchesMerchant(r.merchant));
}

function EmptyQueue() {
  return <p className="empty">No hay pedidos de este comerciante en la cola.</p>;
}

function DesktopQueue() {
  const queue = useQueue();
  return (
    <section aria-labelledby="queue-title" className="card card--lg" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="page-header" style={{ alignItems: 'baseline', gap: 8 }}>
        <h2 id="queue-title" className="card-title">
          Cola de preparación · por vencer primero
        </h2>
        <Link to="/pedidos" style={{ fontSize: 13, fontWeight: 600 }}>
          Ver todos los pedidos
        </Link>
      </div>
      <div className="table-scroll">
        <table className="table table--semibold-head" style={{ minWidth: 720 }}>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Comerciante</th>
              <th scope="col">Estado</th>
              <th scope="col">Unidades</th>
              <th scope="col">Límite SLA (24 h)</th>
              <th scope="col">SLA</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.id}</td>
                <td>{r.merchant}</td>
                <td>{r.status}</td>
                <td className="num">{r.units}</td>
                <td className="num">{r.deadline}</td>
                <td>
                  <Pill bold tone={r.overdueBy ? 'danger' : 'success'}>
                    {r.overdueBy ? `Vencido ${r.overdueBy}` : 'A tiempo'}
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {queue.length === 0 && <EmptyQueue />}
    </section>
  );
}

function MobileQueue() {
  const queue = useQueue();
  return (
    <section aria-labelledby="queue-title-m" className="card card--lg" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 id="queue-title-m" className="card-title" style={{ fontSize: 15 }}>
          Por vencer primero
        </h2>
        <span className="live-pill" style={{ padding: '6px 12px', fontSize: 12 }}>
          Tiempo real
        </span>
      </div>
      {queue.length === 0 && <EmptyQueue />}
      {queue.slice(0, 4).map((r) => (
        <div key={r.id} className="queue-list__row">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{r.id}</span>
            <span className="cell-sub">
              {r.status} · {r.deadlineShort}
            </span>
          </div>
          <Pill bold size="sm" tone={r.overdueBy ? 'danger' : 'success'}>
            {r.overdueBy ? 'Vencido' : 'A tiempo'}
          </Pill>
        </div>
      ))}
    </section>
  );
}
