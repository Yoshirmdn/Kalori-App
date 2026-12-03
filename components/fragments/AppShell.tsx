import { Suspense } from "react";
import Link from "next/link";
import BottomNav from "./BottomNav";
import { NAV_TABS } from "./nav-tabs";

function NavFallback() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex gap-1 rounded-full border border-line bg-card/90 p-1.5 shadow-lg backdrop-blur">
        {NAV_TABS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-label={label}
            className="flex h-11 items-center rounded-full px-5 text-muted"
          >
            <Icon size={20} />
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-md pb-28">
      {children}
      <Suspense fallback={<NavFallback />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
