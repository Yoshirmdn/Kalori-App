import prisma from "@/lib/prisma";
import { todayWIB } from "@/utils/date";
import { isPro } from "@/lib/plans";

const int = (v: string | undefined, fallback: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export const userLimit = () => int(process.env.SCAN_DAILY_LIMIT, 10);
export const globalLimit = () => int(process.env.SCAN_GLOBAL_DAILY_LIMIT, 0); // 0 = tanpa batas global

export const proLimit = () => int(process.env.SCAN_PRO_DAILY_LIMIT, 0);

const GLOBAL_KEY = "global";
const userKey = (userId: string) => `user:${userId}`;

async function take(key: string, date: string, limit: number) {
  await prisma.scanUsage.upsert({
    where: { key_date: { key, date } },
    update: {},
    create: { key, date, count: 0 },
  });

  const res = await prisma.scanUsage.updateMany({
    where: { key, date, count: { lt: limit } },
    data: { count: { increment: 1 } },
  });
  return res.count === 1;
}

async function give(key: string, date: string) {
  await prisma.scanUsage.updateMany({
    where: { key, date, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}

export type ConsumeResult =
  | { ok: true; date: string | null }
  | { ok: false; reason: "USER" | "GLOBAL"; limit: number };

export async function consumeScan(userId: string): Promise<ConsumeResult> {
  const date = todayWIB();
  const gLimit = globalLimit();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { proUntil: true },
  });
  const pro = isPro(user?.proUntil);

  if (pro) {
    const pLimit = proLimit();
    if (pLimit === 0) return { ok: true, date: null };
    if (!(await take(userKey(userId), date, pLimit))) {
      return { ok: false, reason: "USER", limit: pLimit };
    }
    return { ok: true, date };
  }

  const uLimit = userLimit();

  if (gLimit > 0 && !(await take(GLOBAL_KEY, date, gLimit))) {
    return { ok: false, reason: "GLOBAL", limit: gLimit };
  }

  if (!(await take(userKey(userId), date, uLimit))) {
    if (gLimit > 0) await give(GLOBAL_KEY, date);
    return { ok: false, reason: "USER", limit: uLimit };
  }

  return { ok: true, date };
}

export async function refundScan(userId: string, date: string) {
  await give(userKey(userId), date);
  if (globalLimit() > 0) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { proUntil: true },
    });
    if (!isPro(user?.proUntil)) await give(GLOBAL_KEY, date);
  }
}

export async function getScanUsage(userId: string) {
  const date = todayWIB();
  const row = await prisma.scanUsage.findUnique({
    where: { key_date: { key: userKey(userId), date } },
  });
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { proUntil: true },
  });
  const pro = isPro(user?.proUntil);
  const used = row?.count ?? 0;

  if (pro && proLimit() === 0) {
    return {
      used,
      limit: null,
      remaining: null,
      isPro: true,
      proUntil: user!.proUntil,
    };
  }

  const limit = pro ? proLimit() : userLimit();
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    isPro: pro,
    proUntil: user?.proUntil ?? null,
  };
}
