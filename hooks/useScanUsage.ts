"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/utils/api";
export type ScanUsage = {
  used: number;
  limit: number | null;
  remaining: number | null;
  isPro: boolean;
  proUntil: string | null;
};

export function useScanUsage() {
  const [usage, setUsage] = useState<ScanUsage | null>(null);

  const refresh = useCallback(async () => {
    const res = await apiFetch<ScanUsage>("/api/v1/scan/usage");
    if (res.success && res.data) setUsage(res.data);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { usage, refresh };
}
