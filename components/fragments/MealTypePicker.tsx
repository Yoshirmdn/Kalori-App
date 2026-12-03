"use client";

import MealTypeIcon from "../elements/MealTypeIcon";
import { MEAL_TYPES } from "@/utils/meal";
import type { MealType } from "@/types/food";

type Props = { value: MealType; onChange: (t: MealType) => void };

export default function MealTypePicker({ value, onChange }: Props) {
  return (
    <div
      className="grid grid-cols-4 gap-2"
      role="radiogroup"
      aria-label="Waktu makan"
    >
      {MEAL_TYPES.map((t) => {
        const active = value === t.value;
        return (
          <button
            key={t.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(t.value)}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-xs font-semibold transition active:scale-95 ${
              active
                ? "border-transparent bg-inverse text-inverse-fg"
                : "border-line bg-card text-muted"
            }`}
          >
            <MealTypeIcon type={t.value} />
            {t.short}
          </button>
        );
      })}
    </div>
  );
}
