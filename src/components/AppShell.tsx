import { Fragment, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { TOUR_STEPS } from '../data/tour';
import { cx } from '../lib/format';
import { readFlag, writeFlag } from '../lib/storage';
import { MOBILE_QUERY, useMediaQuery } from '../lib/useMediaQuery';
import { useAppState } from '../state/AppState';
import { Icon } from './Icon';
import { PageHeader } from './ui';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Tour } from './Tour';

const TOUR_DONE_KEY = 'nexus.tour.done';

export function AppShell() {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const { pathname } = useLocation();
  const { warehouse, resetOrders } = useAppState();

  // Bumping this remounts the current page, discarding its demo state.
  const [resetKey, setResetKey] = useState(0);
  // Desktop: sidebar can be collapsed. Mobile: sidebar is a drawer.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(() => (readFlag(TOUR_DONE_KEY) ? null : 1));

  const tourVisible = isMobile && pathname === '/' && tourStep !== null;
  const tourOpensMenu = tourVisible && !!TOUR_STEPS[tourStep - 1]?.showsMenu;
  const menuOpen = isMobile ? drawerOpen || tourOpensMenu : !sidebarCollapsed;

  const closeTour = useCallback(() => {
    setTourStep(null);
    setDrawerOpen(false);
    writeFlag(TOUR_DONE_KEY, true);
  }, []);

  const toggleMenu = () => {
    if (isMobile) {
      if (tourVisible) closeTour();
      setDrawerOpen(!menuOpen);
    } else {
      setSidebarCollapsed((c) => !c);
    }
  };

  const resetDemo = () => {
    setResetKey((k) => k + 1);
    resetOrders();
    setDrawerOpen(false);
    if (isMobile) {
      writeFlag(TOUR_DONE_KEY, false);
      setTourStep(1);
    }
  };

  // Close the drawer on navigation and when leaving mobile layout.
  useEffect(() => setDrawerOpen(false), [pathname, isMobile]);

  return (
    <div className={cx('shell', sidebarCollapsed && 'shell--collapsed')}>
      <Topbar
        menuOpen={menuOpen}
        menuLabel={isMobile ? (menuOpen ? 'Cerrar menú' : 'Abrir menú') : 'Mostrar u ocultar menú'}
        onToggleMenu={toggleMenu}
      />
      <div className="shell-body">
        {!isMobile && <Sidebar onReset={resetDemo} />}
        {warehouse.hasData ? (
          <Fragment key={resetKey}>
            <Outlet />
          </Fragment>
        ) : (
          <main className="page">
            <PageHeader title={warehouse.name} subtitle="Sin datos de ejemplo" />
            <section className="card empty-state" role="status">
              <Icon name="warehouse" size={36} color="#94A3B8" strokeWidth={1.5} />
              <strong>No hay datos de ejemplo para {warehouse.name}</strong>
              <span>Los datos de NEXUS_WMS_DB de esta demo son de Almacén Sur. Elija Almacén Sur en el menú del encabezado.</span>
            </section>
          </main>
        )}
      </div>

      {isMobile && menuOpen && (
        <div className="drawer">
          <button
            type="button"
            className="drawer__scrim"
            aria-label="Cerrar menú"
            onClick={() => (tourVisible ? closeTour() : setDrawerOpen(false))}
          />
          <Sidebar compact onNavigate={() => setDrawerOpen(false)} onReset={resetDemo} />
        </div>
      )}

      {tourVisible && <Tour step={tourStep} onStep={setTourStep} onClose={closeTour} />}
    </div>
  );
}
