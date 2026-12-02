import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import prisma from "@/lib/prisma";
import { signToken, setAuthCookie } from "@/lib/auth";

const safeEqual = (a: string, b: string) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json().catch(() => ({}));

    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          status: 400,
          message: "username dan password wajib diisi",
        },
        { status: 400 },
      );
    }

    const okUser = safeEqual(String(username), process.env.AUTH_USERNAME ?? "");
    const okPass = safeEqual(String(password), process.env.AUTH_PASSWORD ?? "");
    if (!okUser || !okPass) {
      return NextResponse.json(
        {
          success: false,
          status: 401,
          message: "Username atau password salah",
        },
        { status: 401 },
      );
    }

    const user = await prisma.user.upsert({
      where: { email: "admin@local" },
      update: {},
      create: { email: "admin@local", name: String(username) },
    });

    const token = await signToken(user.id);
    const res = NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Login berhasil",
        data: { token, user: { id: user.id, name: user.name } },
      },
      { status: 200 },
    );
    setAuthCookie(res, token);
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
