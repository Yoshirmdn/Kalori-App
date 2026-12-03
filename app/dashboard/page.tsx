import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera, Target, UtensilsCrossed } from "lucide-react";
import prisma from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { sumNutrition } from "@/utils/nutrition";
import {
  dayRangeWIB,
  formatDateLabel,
  greetingWIB,
  parseDateParam,
  todayWIB,
} from "@/utils/date";
import AppShell from "@/components/fragments/AppShell";
import DateNav from "@/components/fragments/DateNav";
import MacroSummary from "@/components/fragments/MacroSummary";
import MealCard from "@/components/fragments/MealCard";
import LogoutButton from "@/components/fragments/LogoutButton";
import ThemeToggle from "@/components/fragments/ThemeToggle";

type SearchParams = Promise<{ date?: string }>;

export default function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <AppShell>
      <Suspense fallback={<DashboardSkeleton />}>
        <DayContent searchParams={searchParams} />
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

async function DayContent({ searchParams }: { searchParams: SearchParams }) {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const { date: dateParam } = await searchParams;
  const today = todayWIB();
  const date = parseDateParam(dateParam, today);
  const isToday = date === today;
  const { start, end } = dayRangeWIB(date);

  const [user, profile, meals] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.meal.findMany({
      where: { userId, eatenAt: { gte: start, lt: end } },
      include: { items: true },
      orderBy: { eatenAt: "asc" },
    }),
  ]);

  // belum punya target → isi dulu
  if (!profile) redirect("/onboarding");

  const targets = {
    calories: profile.targetCalories,
    protein_g: profile.targetProteinG,
    fat_g: profile.targetFatG,
    carbs_g: profile.targetCarbsG,
  };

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
        <Link
          href="/onboarding"
          aria-label="Ubah target"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card text-fg transition active:scale-95"
        >
          <Target size={20} />
        </Link>
        <ThemeToggle />
        <LogoutButton />
      </header>

      <DateNav date={date} today={today} />

      <MacroSummary
        total={total}
        targets={targets}
        title={isToday ? "Hari ini" : formatDateLabel(date, today)}
      />

      {isToday && (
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
      )}

      <h2 className="mt-2 px-1 font-semibold">
        {isToday ? "Riwayat hari ini" : "Catatan makan"}
      </h2>

      {meals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[24px] border border-dashed border-line p-8 text-center text-sm text-muted">
          <UtensilsCrossed size={24} />
          {isToday
            ? "Belum ada makanan hari ini."
            : "Tidak ada catatan di tanggal ini."}
        </div>
      ) : (
        meals.map((m) => (
          <MealCard
            key={m.id}
            id={m.id}
            type={m.type}
            eatenAt={m.eatenAt}
            items={m.items}
          />
        ))
      )}
    </main>
  );
}
