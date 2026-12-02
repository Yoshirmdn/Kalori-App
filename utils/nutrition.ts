import type { FoodItem, Nutrition } from "@/types/food";

export function sumNutrition(items: Nutrition[]): Nutrition {
  return items.reduce<Nutrition>(
    (t, i) => ({
      calories: t.calories + (i.calories || 0),
      protein_g: t.protein_g + (i.protein_g || 0),
      fat_g: t.fat_g + (i.fat_g || 0),
      carbs_g: t.carbs_g + (i.carbs_g || 0),
    }),
    { calories: 0, protein_g: 0, fat_g: 0, carbs_g: 0 },
  );
}

export function scaleItem(item: FoodItem, grams: number): FoodItem {
  if (item.grams <= 0) return { ...item, grams };
  const f = grams / item.grams;
  const r = (n: number) => Math.round(n * f * 10) / 10;
  return {
    ...item,
    grams,
    calories: r(item.calories),
    protein_g: r(item.protein_g),
    fat_g: r(item.fat_g),
    carbs_g: r(item.carbs_g),
  };
}
