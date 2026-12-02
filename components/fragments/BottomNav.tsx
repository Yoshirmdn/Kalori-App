"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, ScanLine } from "lucide-react";

const tabs = [
  { href: "/dashboard", label: "Hari ini", icon: House },
  { href: "/scan", label: "Scan", icon: ScanLine },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex gap-1 rounded-full border border-line bg-card/90 p-1.5 shadow-lg backdrop-blur">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition ${
                active ? "bg-inverse text-inverse-fg" : "text-muted"
              }`}
            >
              <Icon size={20} />
              {active && label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
