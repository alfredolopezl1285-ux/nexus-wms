export type OrderStatus = 'Nuevo' | 'En picking' | 'Pickeado' | 'Embalado' | 'Enviado';
export type Punctuality = 'Anticipado' | 'Puntual' | 'Tardío' | 'Vencido' | null;

export interface Order {
  id: string;
  external: string;
  merchant: string;
  customer: string;
  city: string;
  status: OrderStatus;
  received: string;
  deadline: string;
  punctuality: Punctuality;
  cycleHours: number | null;
  units: number;
  carrier: string | null;
}

export const ORDER_STATUSES: OrderStatus[] = ['Nuevo', 'En picking', 'Pickeado', 'Embalado', 'Enviado'];

/** Totals across the last 60 days (the table only lists the most recent ones). */
export const ORDER_TOTALS: Record<OrderStatus | 'Todos', number> = {
  Todos: 440,
  Nuevo: 4,
  'En picking': 1,
  Pickeado: 2,
  Embalado: 1,
  Enviado: 432,
};

const o = (
  id: string, external: string, merchant: string, customer: string, city: string, status: OrderStatus,
  received: string, deadline: string, punctuality: Punctuality, cycleHours: number | null, units: number, carrier: string | null,
): Order => ({ id, external, merchant, customer, city, status, received, deadline, punctuality, cycleHours, units, carrier });

export const RECENT_ORDERS: Order[] = [
  o('PED-000655', '#1655', 'VetPro Suministros', 'Cliente 568', 'Guadalajara', 'Nuevo', 'vie 20 nov, 08:58', 'lun 23 nov, 23:58', null, null, 7, null),
  o('PED-000652', '#1652', 'VetPro Suministros', 'Cliente 234', 'León', 'Nuevo', 'vie 20 nov, 08:33', 'lun 23 nov, 23:33', null, null, 5, null),
  o('PED-000653', 'Manual', 'Casa Verde Hogar', 'Cliente 685', 'Saltillo', 'Enviado', 'vie 20 nov, 01:38', 'lun 23 nov, 16:38', 'Anticipado', 2.3, 6, 'FedEx'),
  o('PED-000643', '#1643', 'VetPro Suministros', 'Cliente 773', 'Puebla', 'Nuevo', 'jue 19 nov, 20:32', 'lun 23 nov, 11:32', null, null, 2, null),
  o('PED-000648', '#1648', 'VetPro Suministros', 'Cliente 308', 'Querétaro', 'Nuevo', 'jue 19 nov, 17:42', 'lun 23 nov, 08:42', null, null, 3, null),
  o('PED-000640', '#1640', 'VetPro Suministros', 'Cliente 671', 'Guadalajara', 'Pickeado', 'jue 19 nov, 17:12', 'lun 23 nov, 08:12', null, null, 6, null),
  o('PED-000651', '#1651', 'VetPro Suministros', 'Cliente 246', 'Puebla', 'Pickeado', 'jue 19 nov, 16:18', 'lun 23 nov, 07:18', null, null, 4, null),
  o('PED-000638', '#1638', 'Helados La Cima', 'Cliente 888', 'Guadalajara', 'Enviado', 'jue 19 nov, 14:57', 'vie 20 nov, 14:57', 'Puntual', 15.9, 7, 'FedEx'),
  o('PED-000639', '#1639', 'VetPro Suministros', 'Cliente 520', 'Mérida', 'Enviado', 'jue 19 nov, 11:22', 'vie 20 nov, 11:22', 'Puntual', 7.6, 4, 'Paquetexpress'),
  o('PED-000647', '#1647', 'Helados La Cima', 'Cliente 581', 'Monterrey', 'Enviado', 'jue 19 nov, 11:02', 'vie 20 nov, 11:02', 'Puntual', 13.9, 6, 'DHL'),
  o('PED-000642', '#1642', 'Helados La Cima', 'Cliente 305', 'León', 'Enviado', 'jue 19 nov, 07:41', 'vie 20 nov, 07:41', 'Puntual', 7.0, 2, 'DHL'),
  o('PED-000644', '#1644', 'Helados La Cima', 'Cliente 988', 'Puebla', 'En picking', 'jue 19 nov, 07:24', 'vie 20 nov, 07:24', 'Vencido', null, 2, null),
  o('PED-000645', '#1645', 'VetPro Suministros', 'Cliente 223', 'Saltillo', 'Enviado', 'jue 19 nov, 07:01', 'vie 20 nov, 07:01', 'Anticipado', 2.9, 3, 'FedEx'),
  o('PED-000646', '#1646', 'Helados La Cima', 'Cliente 417', 'Guadalajara', 'Enviado', 'jue 19 nov, 03:49', 'vie 20 nov, 03:49', 'Puntual', 11.0, 5, 'FedEx'),
];
