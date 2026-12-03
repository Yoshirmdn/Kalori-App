import type { Activity, ProfileInput, TargetResult } from "@/types/profile";

export const ACTIVITY_FACTOR: Record<Activity, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

const KCAL_PER_KG = 7700;
const MIN_CALORIES = { MALE: 1500, FEMALE: 1200 } as const;

export function calcBmr(p: Pick<ProfileInput, "sex" | "age" | "heightCm" | "weightKg">) {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === "MALE" ? base + 5 : base - 161;
}

export const calcBmi = (weightKg: number, heightCm: number) =>
  weightKg / (heightCm / 100) ** 2;

export function validateProfile(p: ProfileInput): string | null {
  if (!Number.isFinite(p.age) || p.age < 18) return "Aplikasi ini hanya untuk pengguna 18 tahun ke atas";
  if (p.age > 80) return "Usia maksimal 80 tahun";
  if (!(p.heightCm >= 120 && p.heightCm <= 230)) return "Tinggi badan harus 120-230 cm";
  if (!(p.weightKg >= 30 && p.weightKg <= 250)) return "Berat badan harus 30-250 kg";

  if (p.goal === "CUT" && calcBmi(p.weightKg, p.heightCm) < 18.5) {
    return "Berat badanmu sudah di bawah rentang sehat, jadi target defisit tidak tersedia. Pilih Maintenance atau Bulking, atau konsultasikan dengan dokter atau ahli gizi.";
  }
  return null;
}

export function calculateTargets(p: ProfileInput): TargetResult {
  const tdee = calcBmr(p) * ACTIVITY_FACTOR[p.activity];
  const dailyDelta = p.goal === "MAINTAIN" ? 0 : (p.rateKgPerWeek * KCAL_PER_KG) / 7;

  const raw =
    p.goal === "CUT" ? tdee - dailyDelta : p.goal === "BULK" ? tdee + dailyDelta : tdee;
  const min = MIN_CALORIES[p.sex];
  const calories = Math.round(Math.max(raw, min) / 10) * 10;

  const proteinPerKg = p.goal === "CUT" ? 2.0 : p.goal === "BULK" ? 1.8 : 1.6;
  const protein_g = Math.round(proteinPerKg * p.weightKg);
  const fat_g = Math.round((calories * 0.25) / 9);
  const carbs_g = Math.max(0, Math.round((calories - protein_g * 4 - fat_g * 9) / 4));

  return {
    targets: { calories, protein_g, fat_g, carbs_g },
    maintenance: Math.round(tdee / 10) * 10,
    floored: raw < min,
  };
}