import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera, UtensilsCrossed } from "lucide-react";
import prisma from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { sumNutrition } from "@/utils/nutrition";
import { greetingWIB, startOfTodayWIB } from "@/utils/date";
import AppShell from "@/components/fragments/AppShell";
import MacroSummary from "@/components/fragments/MacroSummary";
import MealCard from "@/components/fragments/MealCard";
import LogoutButton from "@/components/fragments/LogoutButton";
import ThemeToggle from "@/components/fragments/ThemeToggle";

export default function DashboardPage() {
  return (
    <AppShell>
      <Suspense fallback={<DashboardSkeleton />}>
        <TodayContent />
      </Suspense>
    </AppShell>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-3 p-4">
      <div className="mb-2 h-12 w-48 rounded-full bg-line" />
      <div className="h-36 rounded-[28px] bg-line" />
      <div className="grid grid-cols-2 gap-3">
        <div className="row-span-2 h-44 rounded-[28px] bg-line" />
        <div className="h-20 rounded-[28px] bg-line" />
        <div className="h-20 rounded-[28px] bg-line" />
      </div>
    </div>
  );
}

async function TodayContent() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const [user, meals] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    prisma.meal.findMany({
      where: { userId, eatenAt: { gte: startOfTodayWIB() } },
      include: { items: true },
      orderBy: { eatenAt: "desc" },
    }),
  ]);

  const total = sumNutrition(
    meals.flatMap((m) =>
      m.items.map((i) => ({
        calories: i.calories,
        protein_g: i.proteinG,
        fat_g: i.fatG,
        carbs_g: i.carbsG,
      })),
    ),
  );

  const firstName = user?.name?.split(" ")[0] ?? "kamu";

  return (
    <main className="flex flex-col gap-3 p-4">
      <header className="mb-2 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-tile-lilac text-lg font-semibold">
          {firstName.charAt(0).toUpperCase()}
        </span>
        <div className="flex-1">
          <p className="text-sm text-muted">{greetingWIB()},</p>
          <h1 className="text-xl font-semibold leading-tight">{firstName}</h1>
        </div>
        <ThemeToggle />
        <LogoutButton />
      </header>

      <MacroSummary total={total} title="Total hari ini" />

      <Link
        href="/scan"
        className="flex items-center justify-between rounded-[28px] bg-inverse p-4 text-inverse-fg transition active:scale-[0.99]"
      >
        <div>
          <p className="text-sm opacity-70">Habis makan?</p>
          <p className="text-lg font-semibold">Scan makanan</p>
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-inverse-fg text-inverse">
          <Camera size={22} />
        </span>
      </Link>

      <h2 className="mt-2 px-1 font-semibold">Riwayat hari ini</h2>

      {meals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[24px] border border-dashed border-line p-8 text-center text-sm text-muted">
          <UtensilsCrossed size={24} />
          Belum ada makanan hari ini.
        </div>
      ) : (
        meals.map((m) => (
          <MealCard key={m.id} eatenAt={m.eatenAt} items={m.items} />
        ))
      )}
    </main>
  );
}
