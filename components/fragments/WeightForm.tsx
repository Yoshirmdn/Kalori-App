"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert } from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import Button from "@/components/elements/Button";
import NumberInput from "@/components/elements/NumberInput";
import Spinner from "@/components/elements/Spinner";
import { apiFetch } from "@/utils/api";

type Props = { today: string; initialKg: number };

export default function WeightForm({ today, initialKg }: Props) {
  const router = useRouter();
  const [kg, setKg] = useState(initialKg);
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    if (!(kg >= 30 && kg <= 250)) {
      setError("Berat badan harus 30-250 kg");
      return;
    }

    setSaving(true);
    const res = await apiFetch("/api/v1/weights", {
      method: "PUT",
      body: JSON.stringify({ date, weightKg: kg }),
    });
    setSaving(false);

    if (!res.success) {
      setError(res.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <NumberInput
          label="Berat badan"
          suffix="kg"
          value={kg}
          onCommit={setKg}
        />
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Tanggal
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value || today)}
            className="h-[46px] rounded-2xl border border-line bg-page px-3 text-base text-fg outline-none focus:border-fg"
          />
        </label>
      </div>

      {error && (
        <BentoTile tone="rose" className="flex items-start gap-3 text-sm">
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {error}
        </BentoTile>
      )}

      <Button onClick={submit} disabled={saving}>
        {saving ? (
          <>
            <Spinner size={18} /> Menyimpan...
          </>
        ) : (
          <>
            <Check size={18} /> Simpan
          </>
        )}
      </Button>
    </div>
  );
}
