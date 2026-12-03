import { createHash, timingSafeEqual } from "crypto";

// key sandbox Midtrans selalu berawalan "SB-"; selain itu dianggap production
const isProd =
  !!process.env.MIDTRANS_SERVER_KEY &&
  !process.env.MIDTRANS_SERVER_KEY.startsWith("SB-");

const SNAP_URL = isProd
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

const API_URL = isProd
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

function serverKey() {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY belum diisi");
  return key;
}

const authHeader = () =>
  "Basic " + Buffer.from(`${serverKey()}:`).toString("base64");

type SnapInput = {
  orderId: string;
  amount: number;
  itemName: string;
  customer: { name?: string | null; email: string };
  finishUrl: string;
};

export async function createSnapTransaction(input: SnapInput) {
  const res = await fetch(SNAP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.amount,
      },
      item_details: [
        {
          id: input.orderId,
          price: input.amount,
          quantity: 1,
          name: input.itemName.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: input.customer.name ?? "Pengguna",
        email: input.customer.email,
      },
      callbacks: { finish: input.finishUrl },
    }),
  });

  const json = (await res.json().catch(() => null)) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  } | null;

  if (!res.ok || !json?.token) {
    throw new Error(
      `Midtrans snap gagal (${res.status}): ${json?.error_messages?.join(", ") ?? "tanpa pesan"}`,
    );
  }
  return { token: json.token, redirectUrl: json.redirect_url ?? null };
}

export type MidtransNotification = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
};

export function verifySignature(n: MidtransNotification) {
  if (!n?.order_id || !n.status_code || !n.gross_amount || !n.signature_key) {
    return false;
  }
  const expected = createHash("sha512")
    .update(n.order_id + n.status_code + n.gross_amount + serverKey())
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(n.signature_key));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function fetchTransactionStatus(orderId: string) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: "application/json", Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json().catch(() => null)) as MidtransNotification | null;
}

export type MappedStatus = "PAID" | "PENDING" | "FAILED" | "EXPIRED";

export function mapStatus(n: {
  transaction_status: string;
  fraud_status?: string;
}): MappedStatus {
  const { transaction_status: t, fraud_status: f } = n;
  if (t === "settlement") return "PAID";
  if (t === "capture") return f === "accept" || !f ? "PAID" : "PENDING";
  if (t === "expire") return "EXPIRED";
  if (t === "deny" || t === "cancel" || t === "failure") return "FAILED";
  return "PENDING";
}
