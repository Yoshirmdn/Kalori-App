import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { isPro } from "@/lib/plans";
import { syncPayment } from "@/lib/billing";

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const orderId = req.nextUrl.searchParams.get("order_id");
    const payment = orderId ? await syncPayment(orderId, userId) : null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { proUntil: true },
    });

    return NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Success",
        data: {
          isPro: isPro(user?.proUntil),
          proUntil: user?.proUntil ?? null,
          payment,
        },
      },
      { status: 200 },
    );
  } catch (e) {
    console.error("[billing-status]", e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
