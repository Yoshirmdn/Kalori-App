import type { ApiResponse } from "@/types/api";

export async function apiFetch<T = unknown>(
  url: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });

  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login";
  }

  const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  return (
    json ?? {
      success: false,
      status: res.status,
      message: "Respons tidak valid",
    }
  );
}
