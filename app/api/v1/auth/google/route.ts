import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { OAuth2Client } from "google-auth-library";

export async function GET(req: NextRequest) {
  const origin = process.env.APP_URL ?? req.nextUrl.origin;

  if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) {
    return NextResponse.redirect(`${origin}/login?error=google_config`);
  }

  const client = new OAuth2Client(
    process.env.AUTH_GOOGLE_ID,
    process.env.AUTH_GOOGLE_SECRET,
    `${origin}/api/v1/auth/google/callback`,
  );

  const state = randomBytes(16).toString("hex");

  const url = client.generateAuthUrl({
    scope: ["openid", "email", "profile"],
    state,
    prompt: "select_account",
  });

  const res = NextResponse.redirect(url);
  res.cookies.set("g_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
