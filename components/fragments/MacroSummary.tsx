import { Droplet, Drumstick, Flame, Wheat } from "lucide-react";
import type { ReactNode } from "react";
import BentoTile, { type Tone } from "../elements/BentoTile";
import IconChip from "../elements/IconChip";
import ProgressRing from "./ProgressRing";
import type { Nutrition } from "@/types/food";

type Props = { total: Nutrition; targets?: Nutrition; title?: string };

function Bar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-current/15">
      <div
        className="h-full rounded-full bg-current"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function MiniTile({
  tone,
  icon,
  label,
  value,
  target,
}: {
  tone: Tone;
  icon: ReactNode;
  label: string;
  value: number;
  target?: number;
}) {
  return (
    <BentoTile tone={tone}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium opacity-70">{label}</p>
          <p className="text-3xl font-semibold tracking-tight">
            {Math.round(value)}
            <span className="ml-1 text-sm font-medium opacity-70">g</span>
          </p>
        </div>
        <IconChip>{icon}</IconChip>
      </div>
      {target !== undefined && (
        <>
          <p className="mt-1 text-xs opacity-70">dari {target} g</p>
          <Bar value={value} max={target} />
        </>
      )}
    </BentoTile>
  );
}

export default function MacroSummary({
  total,
  targets,
  title = "Total",
}: Props) {
  const left = targets ? targets.calories - total.calories : 0;
  const pct =
    targets && targets.calories > 0
      ? Math.round((total.calories / targets.calories) * 100)
      : 0;

  return (
    <section className="grid grid-cols-2 gap-3">
      <BentoTile tone="lilac" className="col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium opacity-70">{title}</span>
          {!targets && (
            <IconChip>
              <Flame size={20} />
            </IconChip>
          )}
        </div>

        {targets ? (
          <div className="mt-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-5xl font-semibold tracking-tight">
                {Math.round(total.calories)}
                <span className="ml-1.5 text-base font-medium opacity-70">
                  kkal
                </span>
              </p>
              <p className="mt-1 text-sm opacity-70">
                dari target {targets.calories}
              </p>
              <p className="mt-0.5 text-sm font-medium">
                {left >= 0
                  ? `Sisa ${Math.round(left)} kkal`
                  : `Lebih ${Math.round(-left)} kkal`}
              </p>
            </div>
            <ProgressRing value={total.calories} max={targets.calories}>
              <span className="text-lg font-semibold">{pct}%</span>
            </ProgressRing>
          </div>
        ) : (
          <p className="mt-3 text-5xl font-semibold tracking-tight">
            {Math.round(total.calories)}
            <span className="ml-1.5 text-base font-medium opacity-70">
              kkal
            </span>
          </p>
        )}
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
          {targets && (
            <>
              <p className="mt-1 text-xs opacity-70">
                dari {targets.protein_g} g
              </p>
              <Bar value={total.protein_g} max={targets.protein_g} />
            </>
          )}
        </div>
      </BentoTile>

      <MiniTile
        tone="blue"
        icon={<Droplet size={20} />}
        label="Lemak"
        value={total.fat_g}
        target={targets?.fat_g}
      />
      <MiniTile
        tone="mint"
        icon={<Wheat size={20} />}
        label="Karbo"
        value={total.carbs_g}
        target={targets?.carbs_g}
      />
    </section>
  );
}
