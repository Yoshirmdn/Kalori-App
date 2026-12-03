import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { getPlan } from "@/lib/plans";
import { createSnapTransaction } from "@/lib/midtrans";

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { plan: planId } = await req.json().catch(() => ({}));
    const plan = getPlan(planId);
    if (!plan) {
      return NextResponse.json(
        { success: false, status: 400, message: "Paket tidak valid" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    // harga selalu diambil dari server, bukan dari client
    const orderId = `KAL-${Date.now()}-${randomBytes(3).toString("hex")}`;
    const origin = process.env.APP_URL ?? req.nextUrl.origin;

    const snap = await createSnapTransaction({
      orderId,
      amount: plan.price,
      itemName: `Kalori Pro ${plan.name}`,
      customer: user,
      finishUrl: `${origin}/pricing?order_id=${orderId}`,
    });

    await prisma.payment.create({
      data: {
        orderId,
        userId,
        plan: plan.id,
        months: plan.months,
        amount: plan.price,
        snapToken: snap.token,
      },
    });

    return NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Success",
        data: { token: snap.token, orderId, redirectUrl: snap.redirectUrl },
      },
      { status: 200 },
    );
  } catch (e) {
    console.error("[checkout]", e);
    return NextResponse.json(
      { success: false, status: 500, message: "Gagal membuat pembayaran" },
      { status: 500 },
    );
  }
}
