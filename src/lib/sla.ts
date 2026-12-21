/**
 * Demo clock and SLA rules. The sample data was taken on vie 20 nov 2026 at 09:00.
 * SLA: 24 hours inside the operating window (lunes 06:00 – viernes 15:00). A deadline
 * that would land after the window closes skips the 63 closed hours of the weekend.
 */
export const DEMO_NOW = new Date(2026, 10, 20, 9, 0);

const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const HOUR = 3_600_000;
const WEEKEND_GAP_H = 63;

function windowClose(d: Date): Date {
  // Friday 15:00 of the week of `d` (weeks start Monday).
  const daysToFriday = (5 - d.getDay() + 7) % 7;
  const close = new Date(d.getFullYear(), d.getMonth(), d.getDate() + daysToFriday, 15, 0);
  // Saturday/Sunday belong to the week that already closed.
  if (d.getDay() === 6 || d.getDay() === 0) close.setDate(close.getDate() - 7);
  return close;
}

export function slaDeadline(received: Date, hours = 24): Date {
  const due = new Date(received.getTime() + hours * HOUR);
  return due > windowClose(received) ? new Date(due.getTime() + WEEKEND_GAP_H * HOUR) : due;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "vie 20 nov, 09:00" */
export function formatDateTime(d: Date): string {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
