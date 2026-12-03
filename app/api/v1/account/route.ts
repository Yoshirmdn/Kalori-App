import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { COOKIE_NAME, getUserId } from "@/lib/auth";

export async function DELETE(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { confirm } = await req.json().catch(() => ({}));
    if (confirm !== "HAPUS") {
      return NextResponse.json(
        {
          success: false,
          status: 400,
          message: "Ketik HAPUS untuk mengonfirmasi",
        },
        { status: 400 },
      );
    }

    await prisma.$transaction([
      prisma.scanUsage.deleteMany({ where: { key: `user:${userId}` } }),
      prisma.user.deleteMany({ where: { id: userId } }),
    ]);

    const res = NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Akun dan semua datamu sudah dihapus",
      },
      { status: 200 },
    );
    res.cookies.delete(COOKIE_NAME);
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
