// Pure date and pace helpers. Dates are "YYYY-MM-DD" strings, times "HH:MM",
// paces "M:SS" per km. Everything works in whole days and minutes, so there
// are no time-zone surprises in the demo.

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function dayNum(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

export function addDays(day: string, n: number): string {
  return new Date((dayNum(day) + n) * DAY_MS).toISOString().slice(0, 10);
}

export function mins(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function weekday(day: string): string {
  return WEEKDAYS[new Date(dayNum(day) * DAY_MS).getUTCDay()];
}

/** "Sun 25 Apr" */
export function shortDate(day: string): string {
  const [, m, d] = day.split('-').map(Number);
  return `${weekday(day)} ${d} ${MONTHS[m - 1]}`;
}

export function paceSec(pace: string): number {
  const [m, s] = pace.split(':').map(Number);
  return m * 60 + s;
}

export function fmtPace(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

/** Whole minutes from one moment to another. */
export function minutesBetween(
  from: { day: string; time: string },
  to: { day: string; time: string },
): number {
  return (dayNum(to.day) - dayNum(from.day)) * 1440 + mins(to.time) - mins(from.time);
}
