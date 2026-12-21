# NEXUS Warehouse (WMS) — web

React + TypeScript + Vite implementation of the "NEXUS WMS — Diseño web" canvas.

```bash
npm install
npm run dev
```

### Single HTML file

```bash
npm run build:html
```

Writes `dist-html/index.html`: the whole app (JS and CSS inlined) in one file that opens
straight from disk, with no server. It uses hash URLs (`#/pedidos`) so navigation works from
`file://`. The Inter font loads from Google Fonts when online and falls back to the system font.

## Screens

| Route         | Screen                          |
| ------------- | ------------------------------- |
| `/`           | Panel de preparación de pedidos |
| `/pedidos`    | Pedidos de venta                |
| `/inventario` | Inventario                      |
| `/embalaje`   | Embalaje (verify → box/weight → ship) |
| `/recepcion`  | Recepción de órdenes de compra  |

Other sidebar entries (Almacén, Compras, Conteo…) show a "Módulo en preparación" placeholder.

### Header menus and new orders

- **Comerciante** filters every list: the Panel queue, Pedidos, Inventario, Embalaje and Recepción.
  Aggregates that only exist for all merchants (Panel KPIs and charts, Inventario summary) stay
  unfiltered, and a note on the page says so.
- **Almacén** switches warehouse. Only Almacén Sur has demo data; the others show an empty state.
- **Nuevo pedido** (Pedidos) opens a form that adds a `Nuevo` order. Its SLA deadline follows the
  same rule as the sample data (24 h inside lunes 06:00 – viernes 15:00; `src/lib/sla.ts`).
- On phones both menus are at the top of the navigation drawer.
- All of this is in-memory: reloading the page or "Restablecer datos demo" resets it.

At ≤768px the layout switches to the mobile design: the sidebar becomes a drawer, the Panel
shows the compact KPI grid and queue, and a 10-step onboarding tour runs on first visit
(remembered in `localStorage`; "Restablecer datos demo" restarts it and resets all demo state).

## Structure

- `src/styles/tokens.css` — colors, radii, fonts from the design
- `src/styles/global.css` — component classes and responsive rules
- `src/components/` — `AppShell`, `Topbar`, `Sidebar`, `Tour`, `Icon`, and UI primitives in `ui.tsx`
- `src/state/AppState.tsx` — selected warehouse and merchant, and orders created in the session
- `src/data/` — demo data (sample rows from NEXUS_WMS_DB)
- `src/pages/` — one file per screen

## Versión HTML puro

En [`html/`](html/) está la misma interfaz sin React ni compilación: abra `html/index.html`
con doble clic. Vea [`html/README.md`](html/README.md).
