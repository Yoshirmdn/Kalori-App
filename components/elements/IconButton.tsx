import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

export default function IconButton({ label, className = "", ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={`grid h-11 w-11 place-items-center rounded-full border border-line bg-card text-fg transition active:scale-95 ${className}`}
    />
  );
}
