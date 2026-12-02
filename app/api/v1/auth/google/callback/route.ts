import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import prisma from "@/lib/prisma";
import { signToken, setAuthCookie } from "@/lib/auth";

const STATE_COOKIE = "g_state";
const STATE_PATH = "/";

export async function GET(req: NextRequest) {
  const origin = process.env.APP_URL ?? req.nextUrl.origin;

  const clearState = (res: NextResponse) => {
    res.cookies.set(STATE_COOKIE, "", { path: STATE_PATH, maxAge: 0 });
    return res;
  };
  const fail = (code: string) =>
    clearState(NextResponse.redirect(`${origin}/login?error=${code}`));

  const params = req.nextUrl.searchParams;
  const code = params.get("code");
  const state = params.get("state");
  const savedState = req.cookies.get(STATE_COOKIE)?.value;
  console.log("[google callback]", {
    host: req.headers.get("host"),
    origin,
    hasCookie: Boolean(savedState),
    hasCode: Boolean(code),
    stateMatch: state === savedState,
  });

  if (params.get("error")) return fail("google_denied");
  if (!code || !state || !savedState || state !== savedState)
    return fail("google_state");

  try {
    const client = new OAuth2Client(
      process.env.AUTH_GOOGLE_ID,
      process.env.AUTH_GOOGLE_SECRET,
      `${origin}/api/v1/auth/google/callback`,
    );

    const { tokens } = await client.getToken(code);
    if (!tokens.id_token) return fail("google_failed");

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.AUTH_GOOGLE_ID,
    });
    const payload = ticket.getPayload();

    if (!payload?.email || !payload.email_verified) return fail("google_email");

    const user = await prisma.user.upsert({
      where: { email: payload.email },
      update: {
        googleId: payload.sub,
        name: payload.name,
        image: payload.picture,
      },
      create: {
        email: payload.email,
        googleId: payload.sub,
        name: payload.name,
        image: payload.picture,
      },
    });

    const token = await signToken(user.id);
    const res = NextResponse.redirect(`${origin}/dashboard`);
    setAuthCookie(res, token);
    return clearState(res);
  } catch (e) {
    console.error(e);
    return fail("google_failed");
  }
}
