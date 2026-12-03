import { shiftDate } from "@/utils/date";

export const mean = (xs: number[]) =>
  xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;

export function calcStreak(logged: Set<string>, today: string) {
  let cursor = logged.has(today) ? today : shiftDate(today, -1);
  let n = 0;
  while (logged.has(cursor)) {
    n++;
    cursor = shiftDate(cursor, -1);
  }
  return n;
}
