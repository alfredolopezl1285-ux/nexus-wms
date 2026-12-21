import { useLocation } from 'react-router-dom';
import { ALL_NAV } from '../data/navigation';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/ui';

/** Modules that are in the navigation but not designed yet. */
export function Placeholder() {
  const { pathname } = useLocation();
  const item = ALL_NAV.find((n) => n.to === pathname);
  const title = item?.label ?? 'Página no encontrada';
  return (
    <main className="page">
      <PageHeader title={title} subtitle="Almacén Sur" />
      <section className="card empty-state">
        <Icon name={item?.icon ?? 'info'} size={36} color="#94A3B8" strokeWidth={1.5} />
        <strong>{item ? 'Módulo en preparación' : 'No encontramos esta página'}</strong>
        <span>{item ? 'Este módulo todavía no tiene diseño en NEXUS.' : 'Revise la dirección o vuelva al panel.'}</span>
      </section>
    </main>
  );
}
