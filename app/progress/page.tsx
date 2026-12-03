import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarCheck,
  Drumstick,
  Flame,
  RefreshCw,
  Scale,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import {
  dayRangeWIB,
  formatShortDate,
  formatWeekday,
  lastNDates,
  shiftDate,
  toDateWIB,
  todayWIB,
} from "@/utils/date";
import { calcStreak, mean } from "@/utils/progress";
import AppShell from "@/components/fragments/AppShell";
import ThemeToggle from "@/components/fragments/ThemeToggle";
import WeekChart from "@/components/fragments/WeekChart";
import WeightChart from "@/components/fragments/WeightChart";
import WeightForm from "@/components/fragments/WeightForm";
import WeightList from "@/components/fragments/WeightList";
import BentoTile from "@/components/elements/BentoTile";
import IconChip from "@/components/elements/IconChip";

const num = (n: number) => Math.round(n).toLocaleString("id-ID");
const kg = (n: number) =>
  n.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export default function ProgressPage() {
  return (
    <AppShell>
      <Suspense fallback={<ProgressSkeleton />}>
        <ProgressContent />
      </Suspense>
    </AppShell>
  );
}

function ProgressSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-3 p-4">
      <div className="mb-2 h-10 w-40 rounded-full bg-line" />
      <div className="h-64 rounded-[28px] bg-line" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-28 rounded-[28px] bg-line" />
        <div className="h-28 rounded-[28px] bg-line" />
      </div>
    </div>
  );
}

async function ProgressContent() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const today = todayWIB();
  const { start } = dayRangeWIB(shiftDate(today, -59));
  const { end } = dayRangeWIB(today);

  const [profile, meals, weights] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.meal.findMany({
      where: { userId, eatenAt: { gte: start, lt: end } },
      select: {
        eatenAt: true,
        items: { select: { calories: true, proteinG: true } },
      },
    }),
    prisma.weightLog.findMany({
      where: { userId, date: { gte: shiftDate(today, -89) } },
      orderBy: { date: "asc" },
      select: { date: true, weightKg: true },
    }),
  ]);

  if (!profile) redirect("/onboarding");

  // ---- kalori & protein per hari (60 hari, untuk grafik 7 hari dan streak)
  const byDate = new Map<string, { calories: number; protein: number }>();
  for (const m of meals) {
    const d = toDateWIB(m.eatenAt);
    const cur = byDate.get(d) ?? { calories: 0, protein: 0 };
    for (const i of m.items) {
      cur.calories += i.calories;
      cur.protein += i.proteinG;
    }
    byDate.set(d, cur);
  }

  const days = lastNDates(today, 7).map((date) => {
    const d = byDate.get(date);
    return {
      date,
      label: formatWeekday(date),
      calories: d?.calories ?? 0,
      protein: d?.protein ?? 0,
      logged: Boolean(d),
      isToday: date === today,
    };
  });
  const loggedDays = days.filter((d) => d.logged);
  const avgCalories = mean(loggedDays.map((d) => d.calories));
  const avgProtein = mean(loggedDays.map((d) => d.protein));
  const streak = calcStreak(new Set(byDate.keys()), today);

  // ---- berat badan
  const latest = weights[weights.length - 1];
  const last7 = weights.filter((w) => w.date > shiftDate(today, -7));
  const prev7 = weights.filter(
    (w) => w.date <= shiftDate(today, -7) && w.date > shiftDate(today, -14),
  );
  const avg7 = last7.length ? mean(last7.map((w) => w.weightKg)) : null;
  const avgPrev = prev7.length ? mean(prev7.map((w) => w.weightKg)) : null;
  const delta = avg7 !== null && avgPrev !== null ? avg7 - avgPrev : null;

  let deltaText = "Belum ada catatan berat badan";
  if (delta !== null) {
    deltaText =
      Math.abs(delta) < 0.05
        ? "Tetap sama dibanding minggu lalu"
        : `${delta > 0 ? "Naik" : "Turun"} ${kg(Math.abs(delta))} kg dibanding minggu lalu`;
  } else if (avg7 !== null) {
    deltaText = "Belum cukup data untuk dibandingkan dengan minggu lalu";
  } else if (latest) {
    deltaText = `Terakhir dicatat ${formatShortDate(latest.date)}`;
  }

  const weightDiff = latest ? Math.abs(latest.weightKg - profile.weightKg) : 0;
  const showRetarget = latest && weightDiff >= 2;

  return (
    <main className="flex flex-col gap-3 p-4">
      <header className="mb-2 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Progres</h1>
          <p className="text-sm text-muted">7 hari terakhir dan berat badan</p>
        </div>
        <ThemeToggle />
      </header>

      {/* ---- kalori mingguan ---- */}
      <BentoTile tone="lilac">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium opacity-70">Rata-rata kalori</p>
            <p className="text-4xl font-semibold tracking-tight">
              {loggedDays.length ? num(avgCalories) : "–"}
              <span className="ml-1.5 text-base font-medium opacity-70">
                kkal/hari
              </span>
            </p>
            <p className="mt-1 text-xs opacity-70">
              dari {loggedDays.length} hari tercatat
            </p>
          </div>
          <IconChip>
            <Flame size={20} />
          </IconChip>
        </div>

        <div className="mt-4">
          <WeekChart days={days} target={profile.targetCalories} />
        </div>
        <p className="mt-3 text-xs opacity-70">
          Garis putus-putus: target {num(profile.targetCalories)} kkal
        </p>
      </BentoTile>

      <div className="grid grid-cols-2 gap-3">
        <BentoTile tone="orange" className="flex flex-col gap-3">
          <IconChip>
            <Drumstick size={20} />
          </IconChip>
          <div>
            <p className="text-sm font-medium opacity-70">Rata-rata protein</p>
            <p className="text-3xl font-semibold tracking-tight">
              {loggedDays.length ? num(avgProtein) : "–"}
              <span className="ml-1 text-sm font-medium opacity-70">g</span>
            </p>
            <p className="text-xs opacity-70">
              dari target {profile.targetProteinG} g
            </p>
          </div>
        </BentoTile>

        <BentoTile tone="mint" className="flex flex-col gap-3">
          <IconChip>
            <CalendarCheck size={20} />
          </IconChip>
          <div>
            <p className="text-sm font-medium opacity-70">Rutin mencatat</p>
            <p className="text-3xl font-semibold tracking-tight">
              {streak}
              <span className="ml-1 text-sm font-medium opacity-70">hari</span>
            </p>
            <p className="text-xs opacity-70">berturut-turut</p>
          </div>
        </BentoTile>
      </div>

      {/* ---- berat badan ---- */}
      <h2 className="mt-3 px-1 font-semibold">Berat badan</h2>

      <BentoTile tone="blue">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium opacity-70">
              {avg7 !== null ? "Rata-rata 7 hari" : "Berat terakhir"}
            </p>
            <p className="text-4xl font-semibold tracking-tight">
              {avg7 !== null ? kg(avg7) : latest ? kg(latest.weightKg) : "–"}
              <span className="ml-1.5 text-base font-medium opacity-70">
                kg
              </span>
            </p>
            <p className="mt-1 text-xs opacity-70">{deltaText}</p>
          </div>
          <IconChip>
            <Scale size={20} />
          </IconChip>
        </div>
      </BentoTile>

      <BentoTile tone="card">
        <p className="mb-2 text-sm font-medium text-muted">30 hari terakhir</p>
        <WeightChart entries={weights} windowStart={shiftDate(today, -29)} />
        <p className="mt-2 text-xs text-muted">
          Titik pudar: berat harian. Garis: rata-rata 7 hari. Berat harian wajar
          naik-turun karena air dan isi perut, jadi lihat rata-ratanya.
        </p>
      </BentoTile>

      {showRetarget && latest && (
        <BentoTile tone="sand" className="flex items-center gap-3">
          <div className="flex-1 text-sm">
            <p className="font-semibold">Berat badanmu sudah berubah</p>
            <p className="opacity-70">
              Selisih {kg(weightDiff)} kg dari saat target dihitung. Targetmu
              bisa dihitung ulang.
            </p>
          </div>
          <Link
            href={`/onboarding?weight=${latest.weightKg}`}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-inverse px-4 text-sm font-semibold text-inverse-fg"
          >
            <RefreshCw size={16} /> Hitung ulang
          </Link>
        </BentoTile>
      )}

      <BentoTile tone="card">
        <p className="mb-3 font-semibold">Catat berat badan</p>
        <WeightForm
          today={today}
          initialKg={latest?.weightKg ?? profile.weightKg}
        />
      </BentoTile>

      <WeightList entries={weights.slice(-7).reverse()} />
    </main>
  );
}
