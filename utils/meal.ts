import type { MealType } from "@/types/food";

export const MEAL_TYPES: { value: MealType; label: string; short: string }[] = [
  { value: "BREAKFAST", label: "Sarapan", short: "Sarapan" },
  { value: "LUNCH", label: "Makan siang", short: "Siang" },
  { value: "DINNER", label: "Makan malam", short: "Malam" },
  { value: "SNACK", label: "Camilan", short: "Camilan" },
];

export const isMealType = (v: unknown): v is MealType =>
  MEAL_TYPES.some((t) => t.value === v);

export const mealTypeLabel = (t: MealType) =>
  MEAL_TYPES.find((m) => m.value === t)?.label ?? "Camilan";

export function defaultMealType(now = new Date()): MealType {
  const hour = (now.getUTCHours() + 7) % 24;
  if (hour >= 4 && hour < 10) return "BREAKFAST";
  if (hour >= 10 && hour < 15) return "LUNCH";
  if (hour >= 17 && hour < 22) return "DINNER";
  return "SNACK";
}
