import { Droplet, Drumstick, Flame, Wheat } from "lucide-react";
import type { ReactNode } from "react";
import BentoTile, { type Tone } from "../elements/BentoTile";
import IconChip from "../elements/IconChip";
import type { Nutrition } from "@/types/food";

type Props = { total: Nutrition; title?: string };

function MiniTile({
  tone,
  icon,
  label,
  value,
}: {
  tone: Tone;
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <BentoTile tone={tone} className="flex items-center justify-between gap-2">
      <div>
        <p className="text-sm font-medium opacity-70">{label}</p>
        <p className="text-3xl font-semibold tracking-tight">
          {Math.round(value)}
          <span className="ml-1 text-sm font-medium opacity-70">g</span>
        </p>
      </div>
      <IconChip>{icon}</IconChip>
    </BentoTile>
  );
}

export default function MacroSummary({ total, title = "Total" }: Props) {
  return (
    <section className="grid grid-cols-2 gap-3">
      <BentoTile tone="lilac" className="col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium opacity-70">{title}</span>
          <IconChip>
            <Flame size={20} />
          </IconChip>
        </div>
        <p className="mt-3 text-5xl font-semibold tracking-tight">
          {Math.round(total.calories)}
          <span className="ml-1.5 text-base font-medium opacity-70">kkal</span>
        </p>
      </BentoTile>

      <BentoTile
        tone="orange"
        className="row-span-2 flex flex-col justify-between"
      >
        <IconChip>
          <Drumstick size={20} />
        </IconChip>
        <div>
          <p className="text-sm font-medium opacity-70">Protein</p>
          <p className="text-4xl font-semibold tracking-tight">
            {Math.round(total.protein_g)}
            <span className="ml-1 text-sm font-medium opacity-70">g</span>
          </p>
        </div>
      </BentoTile>

      <MiniTile
        tone="blue"
        icon={<Droplet size={20} />}
        label="Lemak"
        value={total.fat_g}
      />
      <MiniTile
        tone="mint"
        icon={<Wheat size={20} />}
        label="Karbo"
        value={total.carbs_g}
      />
    </section>
  );
}
