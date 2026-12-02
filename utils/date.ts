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
