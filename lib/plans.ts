export type PlanId = "monthly" | "quarterly" | "yearly";

export type Plan = {
  id: PlanId;
  name: string;
  months: number;
  price: number;
  badge?: string;
};

export const PLANS: Plan[] = [
  { id: "monthly", name: "1 Bulan", months: 1, price: 5000 },
  {
    id: "quarterly",
    name: "3 Bulan",
    months: 3,
    price: 13500,
    badge: "Hemat 21%",
  },
  {
    id: "yearly",
    name: "12 Bulan",
    months: 12,
    price: 50000,
    badge: "Hemat 43%",
  },
];

export const getPlan = (id: unknown) => PLANS.find((p) => p.id === id);

export const isPro = (proUntil: Date | null | undefined) =>
  !!proUntil && proUntil.getTime() > Date.now();

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

export function extendProUntil(
  current: Date | null | undefined,
  months: number,
) {
  const base = isPro(current) ? current!.getTime() : Date.now();
  return new Date(base + months * MONTH_MS);
}
