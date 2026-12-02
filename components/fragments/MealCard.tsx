import { UtensilsCrossed } from "lucide-react";
import IconChip from "../elements/IconChip";
import { formatTimeWIB } from "@/utils/date";

type Props = {
  eatenAt: Date;
  items: { id: string; name: string; grams: number; calories: number }[];
};

export default function MealCard({ eatenAt, items }: Props) {
  const kcal = items.reduce((s, i) => s + i.calories, 0);

  return (
    <article className="rounded-[24px] border border-line bg-card p-4">
      <div className="flex items-center gap-3">
        <span className="text-muted">
          <IconChip>
            <UtensilsCrossed size={18} />
          </IconChip>
        </span>
        <div className="flex-1">
          <p className="font-semibold">{Math.round(kcal)} kkal</p>
          <p className="text-xs text-muted">{formatTimeWIB(eatenAt)} WIB</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3">
            <span className="truncate text-fg">{i.name}</span>
            <span className="shrink-0">{Math.round(i.grams)} g</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
