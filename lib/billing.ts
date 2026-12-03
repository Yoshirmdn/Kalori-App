import prisma from "@/lib/prisma";
import { extendProUntil } from "@/lib/plans";
import {
  fetchTransactionStatus,
  mapStatus,
  type MidtransNotification,
} from "@/lib/midtrans";

export async function applyPayment(n: MidtransNotification) {
  const status = mapStatus(n);

  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { orderId: n.order_id },
    });
    if (!payment) return { ok: false as const, reason: "NOT_FOUND" };

    if (Number.parseInt(n.gross_amount, 10) !== payment.amount) {
      return { ok: false as const, reason: "AMOUNT_MISMATCH" };
    }

    if (status === "PAID") {
      const claimed = await tx.payment.updateMany({
        where: { id: payment.id, status: { not: "PAID" } },
        data: {
          status: "PAID",
          paidAt: new Date(),
          method: n.payment_type ?? payment.method,
        },
      });
      if (claimed.count === 1) {
        const user = await tx.user.findUnique({
          where: { id: payment.userId },
          select: { proUntil: true },
        });
        await tx.user.update({
          where: { id: payment.userId },
          data: { proUntil: extendProUntil(user?.proUntil, payment.months) },
        });
      }
    } else if (payment.status === "PENDING") {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status, method: n.payment_type ?? payment.method },
      });
    }

    return { ok: true as const, status };
  });
}

export async function syncPayment(orderId: string, userId: string) {
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment || payment.userId !== userId) return null;
  if (payment.status === "PAID") return payment.status;

  const remote = await fetchTransactionStatus(orderId);
  if (!remote) return payment.status;

  const res = await applyPayment(remote);
  return res.ok ? res.status : payment.status;
}
