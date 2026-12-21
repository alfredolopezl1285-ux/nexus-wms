# NEXUS WMS — versión HTML puro

La misma interfaz que la app React, pero en HTML, CSS y JavaScript sin dependencias ni compilación.

## Cómo abrirla

Haga doble clic en `index.html`. Funciona directamente desde el disco (`file://`), sin servidor.
También puede publicarse tal cual en cualquier hosting estático (GitHub Pages, Netlify…).

## Estructura

| Archivo | Contenido |
| --- | --- |
| `index.html` | Panel de preparación |
| `pedidos.html` | Pedidos de venta y diálogo «Nuevo pedido» |
| `inventario.html` | Stock por ubicación y reabastecimiento |
| `embalaje.html` | Verificar → caja/peso → envío |
| `recepcion.html` | Recepción de órdenes de compra |
| `modulo.html?m=…` | Módulos aún no diseñados (Almacén, Compras, Devoluciones…) |
| `css/styles.css` | Tokens de diseño y todos los estilos |
| `js/data.js` | Datos de demostración |
| `js/app.js` | Encabezado, menú lateral, selectores, tour y estado compartido |
| `js/<página>.js` | Lógica de cada página |

El almacén, el comerciante elegido, los pedidos creados y el tour se guardan en `localStorage`
(clave `nexus.demo.v1`), así que se conservan al cambiar de página. «Restablecer datos demo»
en el menú lateral los borra.
