import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Orders } from './pages/Orders';
import { Packing } from './pages/Packing';
import { Placeholder } from './pages/Placeholder';
import { Receiving } from './pages/Receiving';
import { AppStateProvider } from './state/AppState';

const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter;

export function App() {
  return (
    <AppStateProvider>
      <Router>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="pedidos" element={<Orders />} />
            <Route path="inventario" element={<Inventory />} />
            <Route path="embalaje" element={<Packing />} />
            <Route path="recepcion" element={<Receiving />} />
            <Route path="*" element={<Placeholder />} />
          </Route>
        </Routes>
      </Router>
    </AppStateProvider>
  );
}
