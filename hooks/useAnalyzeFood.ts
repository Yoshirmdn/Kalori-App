"use client";

import { useCallback, useState } from "react";
import { apiFetch } from "@/utils/api";
import { compressImage } from "@/utils/image";
import type { FoodItem } from "@/types/food";

export function useAnalyzeFood() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [items, setItems] = useState<FoodItem[] | null>(null);

  const analyze = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    setItems(null);
    try {
      const img = await compressImage(file);
      setPreview(img.dataUrl);

      const res = await apiFetch<{ items: FoodItem[] }>("/api/v1/analyze", {
        method: "POST",
        body: JSON.stringify({
          imageBase64: img.base64,
          mimeType: img.mimeType,
        }),
      });

      if (!res.success) {
        setError(res.message);
        return;
      }
      setItems(res.data?.items ?? []);
    } catch {
      setError("Gagal menganalisis foto");
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setPreview(null);
    setItems(null);
    setError(null);
  }, []);

  return { loading, error, preview, items, setItems, analyze, reset };
}
