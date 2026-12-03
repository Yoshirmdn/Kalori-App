"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";

type Props = {
  selected: boolean;
  onClick: () => void;
  title: string;
  desc?: string;
  icon?: ReactNode;
};

export default function ChoiceTile({
  selected,
  onClick,
  title,
  desc,
  icon,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-[24px] border p-4 text-left transition active:scale-[0.99] ${
        selected ? "border-fg bg-tile-lilac" : "border-line bg-card"
      }`}
    >
      {icon && (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-current/10">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {desc && <span className="block text-sm opacity-70">{desc}</span>}
      </span>
      <span
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
          selected ? "border-fg bg-inverse text-inverse-fg" : "border-line"
        }`}
      >
        {selected && <Check size={14} />}
      </span>
    </button>
  );
}
