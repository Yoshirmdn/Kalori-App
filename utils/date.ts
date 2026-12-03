const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function startOfTodayWIB(now = new Date()) {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  wib.setUTCHours(0, 0, 0, 0);
  return new Date(wib.getTime() - WIB_OFFSET_MS);
}

export const formatTimeWIB = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);

export function greetingWIB(now = new Date()) {
  const hour = (now.getUTCHours() + 7) % 24;
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

const DAY_MS = 24 * 60 * 60 * 1000;

// tanggal hari ini versi WIB, format YYYY-MM-DD
export function todayWIB(now = new Date()): string {
  return new Date(now.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

// validasi ?date= ; kalau salah atau di masa depan, pakai hari ini
export function parseDateParam(value: string | undefined, today: string): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return today;
  if (Number.isNaN(Date.parse(`${value}T00:00:00Z`))) return today;
  return value > today ? today : value;
}

// rentang 00:00-24:00 WIB untuk satu tanggal, dalam UTC
export function dayRangeWIB(date: string) {
  const start = new Date(Date.parse(`${date}T00:00:00Z`) - WIB_OFFSET_MS);
  return { start, end: new Date(start.getTime() + DAY_MS) };
}

export function shiftDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function formatDateLabel(date: string, today: string): string {
  if (date === today) return "Hari ini";
  if (date === shiftDate(today, -1)) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export const toDateWIB = (d: Date) =>
  new Date(d.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);

export function lastNDates(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => shiftDate(today, i - (n - 1)));
}

export const formatWeekday = (date: string) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

export const formatShortDate = (date: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );