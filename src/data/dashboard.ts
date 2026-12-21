/** Daily series: [date, weekday (0 = Mon), received, shipped, early, on time, late] */
export type DayRow = [string, number, number, number, number, number, number];

export const DAILY: DayRow[] = [
  ['2026-09-21', 0, 9, 3, 0, 3, 0], ['2026-09-22', 1, 12, 6, 0, 4, 2], ['2026-09-23', 2, 11, 14, 1, 11, 2],
  ['2026-09-24', 3, 6, 12, 1, 9, 2], ['2026-09-25', 4, 9, 3, 0, 2, 1], ['2026-09-26', 5, 1, 2, 0, 2, 0],
  ['2026-09-27', 6, 2, 1, 0, 1, 0], ['2026-09-28', 0, 7, 6, 0, 6, 0], ['2026-09-29', 1, 13, 15, 2, 9, 4],
  ['2026-09-30', 2, 9, 9, 1, 3, 5], ['2026-10-01', 3, 8, 8, 2, 6, 0], ['2026-10-02', 4, 25, 10, 4, 2, 4],
  ['2026-10-03', 5, 1, 5, 0, 5, 0], ['2026-10-04', 6, 1, 4, 0, 4, 0], ['2026-10-05', 0, 7, 11, 1, 10, 0],
  ['2026-10-06', 1, 10, 17, 1, 11, 5], ['2026-10-07', 2, 8, 8, 2, 4, 2], ['2026-10-08', 3, 7, 6, 1, 3, 2],
  ['2026-10-09', 4, 11, 6, 1, 3, 2], ['2026-10-10', 5, 1, 1, 0, 1, 0], ['2026-10-11', 6, 3, 6, 1, 5, 0],
  ['2026-10-12', 0, 9, 7, 2, 5, 0], ['2026-10-13', 1, 10, 16, 2, 10, 4], ['2026-10-14', 2, 9, 10, 1, 7, 2],
  ['2026-10-15', 3, 9, 6, 3, 2, 1], ['2026-10-16', 4, 7, 6, 2, 2, 2], ['2026-10-17', 5, 1, 1, 0, 1, 0],
  ['2026-10-18', 6, 2, 4, 0, 4, 0], ['2026-10-19', 0, 5, 3, 0, 3, 0], ['2026-10-20', 1, 13, 10, 0, 8, 2],
  ['2026-10-21', 2, 16, 12, 0, 9, 3], ['2026-10-22', 3, 9, 13, 2, 7, 4], ['2026-10-23', 4, 6, 6, 0, 1, 5],
  ['2026-10-24', 5, 2, 1, 0, 0, 1], ['2026-10-25', 6, 2, 2, 0, 2, 0], ['2026-10-26', 0, 11, 9, 1, 8, 0],
  ['2026-10-27', 1, 10, 13, 1, 10, 2], ['2026-10-28', 2, 9, 16, 3, 7, 6], ['2026-10-29', 3, 8, 5, 2, 2, 1],
  ['2026-10-30', 4, 4, 5, 1, 3, 1], ['2026-10-31', 5, 2, 0, 0, 0, 0], ['2026-11-01', 6, 1, 1, 0, 1, 0],
  ['2026-11-02', 0, 9, 5, 1, 4, 0], ['2026-11-03', 1, 8, 9, 0, 7, 2], ['2026-11-04', 2, 7, 14, 1, 8, 5],
  ['2026-11-05', 3, 13, 5, 0, 4, 1], ['2026-11-06', 4, 8, 9, 2, 5, 2], ['2026-11-07', 5, 0, 2, 0, 1, 1],
  ['2026-11-08', 6, 1, 1, 0, 1, 0], ['2026-11-09', 0, 13, 11, 3, 7, 1], ['2026-11-10', 1, 8, 14, 4, 7, 3],
  ['2026-11-11', 2, 6, 6, 0, 6, 0], ['2026-11-12', 3, 9, 8, 2, 5, 1], ['2026-11-13', 4, 8, 3, 2, 1, 0],
  ['2026-11-14', 5, 2, 3, 0, 1, 2], ['2026-11-15', 6, 2, 1, 0, 1, 0], ['2026-11-16', 0, 8, 7, 1, 5, 1],
  ['2026-11-17', 1, 10, 15, 1, 11, 3], ['2026-11-18', 2, 7, 6, 1, 4, 1], ['2026-11-19', 3, 12, 10, 1, 7, 2],
];

export type Period = 7 | 30 | 60;

export interface PeriodKpis {
  shipped: number;
  onTime24: number;
  onTime48: number;
  cycleHours: number;
  returned: number;
  returnRate: number;
}

export const KPIS: Record<Period, { current: PeriodKpis; previous: PeriodKpis | null }> = {
  7: {
    current: { shipped: 45, onTime24: 80.0, onTime48: 97.8, cycleHours: 29.2, returned: 2, returnRate: 4.4 },
    previous: { shipped: 51, onTime24: 84.3, onTime48: 100.0, cycleHours: 24.3, returned: 0, returnRate: 0.0 },
  },
  30: {
    current: { shipped: 212, onTime24: 77.4, onTime48: 95.3, cycleHours: 27.9, returned: 8, returnRate: 3.8 },
    previous: { shipped: 216, onTime24: 80.6, onTime48: 98.6, cycleHours: 28.2, returned: 5, returnRate: 2.3 },
  },
  60: {
    current: { shipped: 428, onTime24: 79.0, onTime48: 97.0, cycleHours: 28.0, returned: 13, returnRate: 3.0 },
    previous: null,
  },
};

export const RETURN_RATE_TARGET = 3.5;

export interface QueueRow {
  id: string;
  merchant: string;
  status: string;
  units: number;
  deadline: string;
  deadlineShort: string;
  overdueBy: string | null;
}

export const PICK_QUEUE: QueueRow[] = [
  { id: 'PED-000628', merchant: 'Helados La Cima', status: 'Embalado', units: 4, deadline: 'jue 19 nov, 17:19', deadlineShort: 'jue 19, 17:19', overdueBy: '15 h' },
  { id: 'PED-000644', merchant: 'Helados La Cima', status: 'En picking', units: 2, deadline: 'vie 20 nov, 07:24', deadlineShort: 'vie 20, 07:24', overdueBy: '2 h' },
  { id: 'PED-000651', merchant: 'VetPro Suministros', status: 'Pickeado', units: 4, deadline: 'lun 23 nov, 07:18', deadlineShort: 'lun 23, 07:18', overdueBy: null },
  { id: 'PED-000640', merchant: 'VetPro Suministros', status: 'Pickeado', units: 6, deadline: 'lun 23 nov, 08:12', deadlineShort: 'lun 23, 08:12', overdueBy: null },
  { id: 'PED-000648', merchant: 'VetPro Suministros', status: 'Nuevo', units: 3, deadline: 'lun 23 nov, 08:42', deadlineShort: 'lun 23, 08:42', overdueBy: null },
  { id: 'PED-000643', merchant: 'VetPro Suministros', status: 'Nuevo', units: 2, deadline: 'lun 23 nov, 11:32', deadlineShort: 'lun 23, 11:32', overdueBy: null },
];
