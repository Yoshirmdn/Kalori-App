import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import Mark from "@/lib/pwa-mark";

const SIZES = new Set([180, 192, 512]);

export function GET(req: NextRequest) {
  const requested = Number(req.nextUrl.searchParams.get("size"));
  const size = SIZES.has(requested) ? requested : 512;

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <Mark size={size} />
    </div>,
    { width: size, height: size },
  );
}
