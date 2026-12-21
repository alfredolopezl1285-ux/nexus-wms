# NEXUS Warehouse (WMS) — web

React + TypeScript + Vite implementation of the "NEXUS WMS — Diseño web" canvas.

```bash
npm install
npm run dev
```

## Screens

| Route         | Screen                          |
| ------------- | ------------------------------- |
| `/`           | Panel de preparación de pedidos |
| `/pedidos`    | Pedidos de venta                |
| `/inventario` | Inventario                      |
| `/embalaje`   | Embalaje (verify → box/weight → ship) |
| `/recepcion`  | Recepción de órdenes de compra  |

Other sidebar entries (Almacén, Compras, Conteo…) show a "Módulo en preparación" placeholder.

At ≤768px the layout switches to the mobile design: the sidebar becomes a drawer, the Panel
shows the compact KPI grid and queue, and a 10-step onboarding tour runs on first visit
(remembered in `localStorage`; "Restablecer datos demo" restarts it and resets all demo state).

## Structure

- `src/styles/tokens.css` — colors, radii, fonts from the design
- `src/styles/global.css` — component classes and responsive rules
- `src/components/` — `AppShell`, `Topbar`, `Sidebar`, `Tour`, `Icon`, and UI primitives in `ui.tsx`
- `src/data/` — demo data (sample rows from NEXUS_WMS_DB)
- `src/pages/` — one file per screen
