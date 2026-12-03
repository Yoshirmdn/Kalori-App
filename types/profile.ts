export type Sex = "MALE" | "FEMALE";
export type Goal = "CUT" | "MAINTAIN" | "BULK";
export type Activity = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "VERY_ACTIVE";

export type ProfileInput = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  rateKgPerWeek: number;
};

export type Targets = {
  calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
};

export type TargetResult = {
  targets: Targets;
  maintenance: number;
  floored: boolean;
};