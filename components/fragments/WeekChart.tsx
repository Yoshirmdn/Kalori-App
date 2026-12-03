type Day = { date: string; label: string; calories: number; logged: boolean; isToday: boolean };
type Props = { days: Day[]; target: number };

export default function WeekChart({ days, target }: Props) {
  const max = Math.max(target * 1.15, ...days.map((d) => d.calories), 1);
  const targetPct = Math.min(100, (target / max) * 100);

  return (
    <div>
      <div className="relative flex h-36 items-end gap-2">
        {/* garis target */}
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-current opacity-50"
          style={{ bottom: `${targetPct}%` }}
        />
        {days.map((d) => (
          <div
            key={d.date}
            className="flex h-full flex-1 items-end"
            title={d.logged ? `${Math.round(d.calories)} kkal` : "Belum ada catatan"}
          >
            <div
              className={`w-full rounded-t-xl ${d.logged ? "bg-current" : "bg-current/10"}`}
              style={{ height: `${d.logged ? Math.max(4, (d.calories / max) * 100) : 4}%` }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-2 text-center text-xs">
        {days.map((d) => (
          <span key={d.date} className={`flex-1 ${d.isToday ? "font-bold" : "opacity-70"}`}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}