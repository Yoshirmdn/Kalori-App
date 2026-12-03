"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/utils/api";
import { formatShortDate } from "@/utils/date";

type Props = { entries: { date: string; weightKg: number }[] };

export default function WeightList({ entries }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(date: string) {
    setBusy(date);
    await apiFetch(`/api/v1/weights?date=${date}`, { method: "DELETE" });
    setBusy(null);
    router.refresh();
  }

  if (entries.length === 0) return null;

  return (
    <ul className="flex flex-col divide-y divide-line rounded-[24px] border border-line bg-card px-4">
      {entries.map((e) => (
        <li
          key={e.date}
          className="flex items-center justify-between py-2.5 text-sm"
        >
          <span className="text-muted">{formatShortDate(e.date)}</span>
          <span className="flex items-center gap-2">
            <b>
              {e.weightKg.toLocaleString("id-ID", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}{" "}
              kg
            </b>
            <button
              type="button"
              aria-label={`Hapus catatan ${formatShortDate(e.date)}`}
              disabled={busy === e.date}
              onClick={() => remove(e.date)}
              className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-tile-rose hover:text-fg disabled:opacity-50"
            >
              <Trash2 size={16} />
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
