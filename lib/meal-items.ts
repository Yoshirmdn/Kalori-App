export type CleanItem = {
  name: string;
  grams: number;
  calories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  confidence: number | null;
};

const num = (v: unknown, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};

export function cleanItems(raw: unknown): CleanItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) return null;

  const out: CleanItem[] = [];
  for (const i of raw as any[]) {
    const name = typeof i?.name === "string" ? i.name.trim().slice(0, 80) : "";
    const grams = num(i?.grams, 5000);
    const calories = num(i?.calories, 5000);
    const proteinG = num(i?.protein_g, 500);
    const fatG = num(i?.fat_g, 500);
    const carbsG = num(i?.carbs_g ?? 0, 1000);

    if (
      !name ||
      grams === null ||
      calories === null ||
      proteinG === null ||
      fatG === null ||
      carbsG === null
    ) {
      return null;
    }

    const conf = Number(i?.confidence);
    out.push({
      name,
      grams,
      calories,
      proteinG,
      fatG,
      carbsG,
      confidence: Number.isFinite(conf) ? Math.min(1, Math.max(0, conf)) : null,
    });
  }
  return out;
}
