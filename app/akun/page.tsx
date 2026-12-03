import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, ShieldCheck, Sparkles, Target } from "lucide-react";
import prisma from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { isPro } from "@/lib/plans";
import AppShell from "@/components/fragments/AppShell";
import BentoTile from "@/components/elements/BentoTile";
import IconChip from "@/components/elements/IconChip";
import DeleteAccount from "@/components/fragments/DeleteAccount";
import LogoutButton from "@/components/fragments/LogoutButton";
import ThemeToggle from "@/components/fragments/ThemeToggle";

export default function AccountPage() {
  return (
    <AppShell>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountContent />
      </Suspense>
    </AppShell>
  );
}

function AccountSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-3 p-4">
      <div className="mb-2 h-10 w-32 rounded-full bg-line" />
      <div className="h-28 rounded-[28px] bg-line" />
      <div className="h-16 rounded-[24px] bg-line" />
      <div className="h-16 rounded-[24px] bg-line" />
    </div>
  );
}

const row =
  "flex items-center gap-3 rounded-[24px] border border-line bg-card p-4 transition active:scale-[0.99]";

async function AccountContent() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, proUntil: true },
  });
  if (!user) redirect("/login");

  const initial = (user.name ?? user.email).charAt(0).toUpperCase();

  return (
    <main className="flex flex-col gap-3 p-4">
      <header className="mb-2 flex items-center gap-3">
        <h1 className="flex-1 text-xl font-semibold">Akun</h1>
        <ThemeToggle />
        <LogoutButton />
      </header>

      <BentoTile tone="lilac" className="flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-card text-xl font-semibold">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name ?? "Pengguna"}</p>
          <p className="truncate text-sm opacity-70">{user.email}</p>
        </div>
      </BentoTile>

      <Link href="/pricing" className={row}>
        <IconChip>
          <Sparkles size={20} />
        </IconChip>
        <span className="flex-1 font-medium">
          {isPro(user.proUntil) ? "Kalori Pro aktif" : "Upgrade ke Pro"}
          <span className="block text-sm font-normal text-muted">
            {isPro(user.proUntil)
              ? "Scan tanpa batas · perpanjang"
              : "Scan makanan tanpa batas"}
          </span>
        </span>
        <ChevronRight size={18} className="text-muted" />
      </Link>

      <Link href="/onboarding" className={row}>
        <IconChip>
          <Target size={20} />
        </IconChip>
        <span className="flex-1 font-medium">Ubah target harian</span>
        <ChevronRight size={18} className="text-muted" />
      </Link>

      <Link href="/privasi" className={row}>
        <IconChip>
          <ShieldCheck size={20} />
        </IconChip>
        <span className="flex-1 font-medium">Kebijakan privasi</span>
        <ChevronRight size={18} className="text-muted" />
      </Link>

      <h2 className="mt-3 px-1 font-semibold">Data dan privasi</h2>
      <DeleteAccount />
    </main>
  );
}
