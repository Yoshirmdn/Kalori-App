export type Nutrition = {
  calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
};

export type FoodItem = Nutrition & {
  name: string;
  grams: number;
  confidence?: number;
};

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";