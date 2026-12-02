import type { ReactNode } from "react";

export default function IconChip({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-current/10">
      {children}
    </span>
  );
}
