"use client";

import { useCallback, useState } from "react";
import { apiFetch } from "@/utils/api";
import type { FoodItem, MealType } from "@/types/food";

export function useSaveMeal() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async (items: FoodItem[], type: MealType) => {
    const valid = items.filter((i) => i.name.trim());
    if (valid.length === 0) {
      setError("Isi minimal satu makanan");
      return false;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch("/api/v1/meals", {
        method: "POST",
        body: JSON.stringify({ items: valid, type }),
      });
      if (!res.success) {
        setError(res.message);
        return false;
      }
      return true;
    } catch {
      setError("Gagal menyimpan");
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return { saving, error, save };
}
