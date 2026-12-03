import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateLabel, shiftDate } from "@/utils/date";

type Props = { date: string; today: string };

const href = (d: string, today: string) =>
  d === today ? "/dashboard" : `/dashboard?date=${d}`;

const btn =
  "grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition active:scale-95";

export default function DateNav({ date, today }: Props) {
  const isToday = date === today;

  return (
    <div className="flex items-center justify-between">
      <Link
        href={href(shiftDate(date, -1), today)}
        aria-label="Hari sebelumnya"
        className={btn}
      >
        <ChevronLeft size={20} />
      </Link>

      <div className="text-center">
        <p className="font-semibold">{formatDateLabel(date, today)}</p>
        {!isToday && (
          <Link href="/dashboard" className="text-xs text-muted underline">
            Kembali ke hari ini
          </Link>
        )}
      </div>

      {isToday ? (
        <span className="h-11 w-11" aria-hidden="true" />
      ) : (
        <Link
          href={href(shiftDate(date, 1), today)}
          aria-label="Hari berikutnya"
          className={btn}
        >
          <ChevronRight size={20} />
        </Link>
      )}
    </div>
  );
}
