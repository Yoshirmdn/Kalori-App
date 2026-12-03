import { NextRequest, NextResponse } from "next/server";
import { applyPayment } from "@/lib/billing";
import { verifySignature, type MidtransNotification } from "@/lib/midtrans";

export async function POST(req: NextRequest) {
  try {
    const body = (await req
      .json()
      .catch(() => null)) as MidtransNotification | null;
    if (!body || !verifySignature(body)) {
      return NextResponse.json(
        { success: false, status: 403, message: "Signature tidak valid" },
        { status: 403 },
      );
    }

    const res = await applyPayment(body);
    if (!res.ok) {
      console.warn("[midtrans-notif]", body.order_id, res.reason);
    }

    return NextResponse.json(
      { success: true, status: 200, message: "OK" },
      { status: 200 },
    );
  } catch (e) {
    console.error("[midtrans-notif]", e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
