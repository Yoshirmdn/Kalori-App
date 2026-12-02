import type { ReactNode } from "react";

const TONES = {
  lilac: "bg-tile-lilac",
  orange: "bg-tile-orange",
  blue: "bg-tile-blue",
  mint: "bg-tile-mint",
  rose: "bg-tile-rose",
  sand: "bg-tile-sand",
  card: "bg-card border border-line",
  inverse: "bg-inverse text-inverse-fg",
} as const;

export type Tone = keyof typeof TONES;

type Props = { tone?: Tone; className?: string; children: ReactNode };

export default function BentoTile({
  tone = "card",
  className = "",
  children,
}: Props) {
  return (
    <div className={`rounded-[28px] p-4 ${TONES[tone]} ${className}`}>
      {children}
    </div>
  );
}
