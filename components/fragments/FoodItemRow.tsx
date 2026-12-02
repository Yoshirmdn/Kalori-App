"use client";

import { Trash2, TriangleAlert } from "lucide-react";
import NumberInput from "../elements/NumberInput";
import { scaleItem } from "@/utils/nutrition";
import type { FoodItem } from "@/types/food";

type Props = {
  item: FoodItem;
  onChange: (item: FoodItem) => void;
  onRemove: () => void;
};

export default function FoodItemRow({ item, onChange, onRemove }: Props) {
  const set = (patch: Partial<FoodItem>) => onChange({ ...item, ...patch });
  const unsure = item.confidence !== undefined && item.confidence < 0.6;

  return (
    <div className="rounded-[24px] border border-line bg-card p-4">
      <div className="flex items-center gap-2">
        <input
          value={item.name}
          onChange={(e) => set({ name: e.target.value })}
          placeholder="Nama makanan"
          className="h-11 min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none placeholder:text-muted"
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label="Hapus makanan"
          className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-tile-rose hover:text-fg"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {unsure && (
        <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
          <TriangleAlert size={14} /> AI kurang yakin dengan item ini, cek ulang
          ya.
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="col-span-2">
          <NumberInput
            label="Porsi (makro ikut menyesuaikan)"
            suffix="g"
            value={item.grams}
            onCommit={(g) => onChange(scaleItem(item, g))}
          />
        </div>
        <NumberInput
          label="Kalori"
          suffix="kkal"
          value={item.calories}
          onCommit={(v) => set({ calories: v })}
        />
        <NumberInput
          label="Protein"
          suffix="g"
          value={item.protein_g}
          onCommit={(v) => set({ protein_g: v })}
        />
        <NumberInput
          label="Lemak"
          suffix="g"
          value={item.fat_g}
          onCommit={(v) => set({ fat_g: v })}
        />
        <NumberInput
          label="Karbo"
          suffix="g"
          value={item.carbs_g}
          onCommit={(v) => set({ carbs_g: v })}
        />
      </div>
    </div>
  );
}
