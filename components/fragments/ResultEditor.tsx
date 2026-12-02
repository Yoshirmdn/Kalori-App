"use client";

import { Check, Plus } from "lucide-react";
import Button from "../elements/Button";
import Spinner from "../elements/Spinner";
import FoodItemRow from "./FoodItemRow";
import MacroSummary from "./MacroSummary";
import { sumNutrition } from "@/utils/nutrition";
import type { FoodItem } from "@/types/food";

const blank = (): FoodItem => ({
  name: "",
  grams: 100,
  calories: 0,
  protein_g: 0,
  fat_g: 0,
  carbs_g: 0,
});

type Props = {
  items: FoodItem[];
  onChange: (items: FoodItem[]) => void;
  onSave: () => void;
  saving?: boolean;
};

export default function ResultEditor({
  items,
  onChange,
  onSave,
  saving,
}: Props) {
  const update = (i: number, item: FoodItem) =>
    onChange(items.map((x, idx) => (idx === i ? item : x)));
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const canSave = items.some((i) => i.name.trim());

  return (
    <div className="flex flex-col gap-4">
      <MacroSummary total={sumNutrition(items)} title="Total estimasi" />

      <div className="flex items-center justify-between px-1">
        <h2 className="font-semibold">Makanan terdeteksi</h2>
        <span className="text-sm text-muted">{items.length} item</span>
      </div>

      {items.length === 0 && (
        <p className="rounded-[24px] border border-dashed border-line p-6 text-center text-sm text-muted">
          Tidak ada makanan terdeteksi. Tambahkan manual.
        </p>
      )}

      {items.map((item, i) => (
        <FoodItemRow
          key={i}
          item={item}
          onChange={(v) => update(i, v)}
          onRemove={() => remove(i)}
        />
      ))}

      <Button variant="secondary" onClick={() => onChange([...items, blank()])}>
        <Plus size={18} /> Tambah makanan
      </Button>
      <Button onClick={onSave} disabled={!canSave || saving}>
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
