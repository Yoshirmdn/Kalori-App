import Link from "next/link";
import { ChevronRight } from "lucide-react";
import IconChip from "../elements/IconChip";
import MealTypeIcon from "../elements/MealTypeIcon";
import { formatTimeWIB } from "@/utils/date";
import { mealTypeLabel } from "@/utils/meal";
import type { MealType } from "@/types/food";

type Props = {
  id: string;
  type: MealType;
  eatenAt: Date;
  items: { id: string; name: string; grams: number; calories: number }[];
};

export default function MealCard({ id, type, eatenAt, items }: Props) {
  const kcal = items.reduce((s, i) => s + i.calories, 0);

  return (
    <Link
      href={`/meals/${id}`}
      className="block rounded-[24px] border border-line bg-card p-4 transition active:scale-[0.99]"
    >
      <div className="flex items-center gap-3">
        <IconChip>
          <MealTypeIcon type={type} size={18} />
        </IconChip>
        <div className="flex-1">
          <p className="font-semibold">
            {mealTypeLabel(type)} · {Math.round(kcal)} kkal
          </p>
          <p className="text-xs text-muted">{formatTimeWIB(eatenAt)} WIB</p>
        </div>
        <ChevronRight size={18} className="text-muted" />
      </div>

      <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3">
            <span className="truncate text-fg">{i.name}</span>
            <span className="shrink-0">{Math.round(i.grams)} g</span>
          </li>
        ))}
      </ul>
    </Link>
  );
}
