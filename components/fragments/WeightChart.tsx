import { formatShortDate } from "@/utils/date";

type Entry = { date: string; weightKg: number };
type Props = { entries: Entry[]; windowStart: string };

const W = 320;
const H = 150;
const PAD = { l: 8, r: 8, t: 16, b: 22 };
const dayNum = (d: string) => Date.parse(`${d}T00:00:00Z`) / 86_400_000;
const fmt = (n: number) => n.toFixed(1).replace(".", ",");

export default function WeightChart({ entries, windowStart }: Props) {
  // rata-rata bergerak 7 hari dihitung dari semua data, lalu dipotong ke jendela tampilan
  const points = entries
    .map((e) => {
      const n = dayNum(e.date);
      const win = entries.filter((o) => {
        const k = dayNum(o.date);
        return k <= n && k > n - 7;
      });
      return { ...e, avg: win.reduce((s, o) => s + o.weightKg, 0) / win.length };
    })
    .filter((p) => p.date >= windowStart);

  if (points.length < 2) {
    return (
      <p className="py-6 text-center text-sm text-muted">
        Catat berat badan minimal 2 kali untuk melihat grafik.
      </p>
    );
  }

  const x0 = dayNum(points[0].date);
  const span = Math.max(1, dayNum(points[points.length - 1].date) - x0);
  const values = points.flatMap((p) => [p.weightKg, p.avg]);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const min = lo - 0.5;
  const max = hi + 0.5;

  const sx = (d: string) => PAD.l + ((dayNum(d) - x0) / span) * (W - PAD.l - PAD.r);
  const sy = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * (H - PAD.t - PAD.b);

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.date).toFixed(1)} ${sy(p.avg).toFixed(1)}`)
    .join(" ");
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Grafik berat badan 30 hari terakhir"
    >
      {/* berat harian */}
      {points.map((p) => (
        <circle key={p.date} cx={sx(p.date)} cy={sy(p.weightKg)} r={3} fill="currentColor" opacity={0.3} />
      ))}

      {/* rata-rata 7 hari */}
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sx(last.date)} cy={sy(last.avg)} r={4.5} fill="currentColor" />

      {/* label */}
      <text x={PAD.l} y={sy(hi) - 6} fontSize="10" fill="currentColor" opacity={0.6}>
        {fmt(hi)} kg
      </text>
      <text x={PAD.l} y={sy(lo) + 14} fontSize="10" fill="currentColor" opacity={0.6}>
        {fmt(lo)} kg
      </text>
      <text x={PAD.l} y={H - 6} fontSize="10" fill="currentColor" opacity={0.6}>
        {formatShortDate(points[0].date)}
      </text>
      <text x={W - PAD.r} y={H - 6} fontSize="10" fill="currentColor" opacity={0.6} textAnchor="end">
        {formatShortDate(last.date)}
      </text>
    </svg>
  );
}