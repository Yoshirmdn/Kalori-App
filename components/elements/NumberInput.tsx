"use client";

import { useEffect, useState } from "react";

type Props = {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  suffix?: string;
};

export default function NumberInput({ label, value, onCommit, suffix }: Props) {
  const [text, setText] = useState(value ? String(value) : "");

  useEffect(() => {
    setText(value ? String(value) : "");
  }, [value]);

  function commit() {
    const n = parseFloat(text.replace(",", "."));
    onCommit(Number.isFinite(n) && n >= 0 ? n : 0);
  }

  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted">
      {label}
      <div className="flex items-center rounded-2xl border border-line bg-page px-3 focus-within:border-fg">
        {/* text-base (16px) mencegah iOS zoom otomatis saat fokus */}
        <input
          inputMode="decimal"
          placeholder="0"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          className="h-11 w-full bg-transparent text-base text-fg outline-none"
        />
        {suffix && <span className="ml-2 text-sm text-muted">{suffix}</span>}
      </div>
    </label>
  );
}
