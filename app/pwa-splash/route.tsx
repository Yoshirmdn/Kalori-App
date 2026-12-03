import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import Mark from "@/lib/pwa-mark";
import { SPLASH } from "@/lib/pwa-splash";

export function GET(req: NextRequest) {
  const w = Number(req.nextUrl.searchParams.get("w"));
  const h = Number(req.nextUrl.searchParams.get("h"));
  const known = SPLASH.some((s) => s.w === w && s.h === h);

  const width = known ? w : 1170;
  const height = known ? h : 2532;
  const icon = Math.round(Math.min(width, height) * 0.28);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#f2f3f8",
      }}
    >
      <Mark size={icon} rounded />
      <div
        style={{
          marginTop: Math.round(icon * 0.22),
          fontSize: Math.round(icon * 0.2),
          fontWeight: 700,
          color: "#14141a",
        }}
      >
        Kalori
      </div>
    </div>,
    { width, height },
  );
}
